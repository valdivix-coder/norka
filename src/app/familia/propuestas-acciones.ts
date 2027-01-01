'use server';
import { esquemaPropuestaObjeto } from '../../core/contracts/propuesta-objeto';
import { esUuid } from '../../core/usecases/personas-reales';
import { avisarAhora } from '../../lib/familia/avisar-ahora';
import { cuentaActual } from '../../lib/familia/cuenta';
import { almacenFamiliaActual } from '../../lib/familia/servidor';
import { configuracion } from '../../lib/entrada/servidor';
import { proponerObjeto, PropuestaEnPausa } from '../../data/propuestas-objetos-supabase';
export async function proponerObjetoAccion(familiaId: string, cuentaEsperada:string, pedido: unknown) {
    try {
        const cuentaId = await cuentaActual();
        if (!cuentaId||cuentaId!==cuentaEsperada)
            return { ok: false as const, motivo: 'SESION_INVALIDA' };
        const d = esquemaPropuestaObjeto.safeParse(pedido);
        if (!esUuid(familiaId) || !d.success)
            return { ok: false as const, motivo: 'DATOS_INVALIDOS' };
        await almacenFamiliaActual(familiaId);
        const r = await proponerObjeto({ ...configuracion(), familiaId, cuentaId }, d.data);
        avisarAhora(familiaId);
        return { ok: true as const, ...r };
    }
    catch (e) {
        if (e instanceof PropuestaEnPausa)
            return { ok: false as const, motivo: 'PROPUESTA_EN_PAUSA' as const, desde: e.desde };
        const m = e instanceof Error ? e.message : '';
        return { ok: false as const, motivo: ['PARA_INVALIDO', 'CONFLICTO_REVISION', 'OBJETO_NO_DISPONIBLE', 'ID_EN_USO', 'FUERA_DE_FAMILIA'].includes(m) ? m : 'CONEXION' };
    }
}
