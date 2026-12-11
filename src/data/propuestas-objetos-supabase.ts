import type { PedidoPropuestaObjeto } from '../core/contracts/propuesta-objeto';
import { esUuid } from '../core/usecases/personas-reales';
export async function proponerObjeto(c: {
    url: string;
    claveServicio: string;
    familiaId: string;
    cuentaId: string;
    solicitar?: typeof fetch;
}, d: PedidoPropuestaObjeto) {
    if (typeof window !== 'undefined' || new URL(c.url).protocol !== 'https:' || !c.claveServicio || !esUuid(c.familiaId) || !esUuid(c.cuentaId))
        throw new Error('CONFIGURACION_INVALIDA');
    const r = await (c.solicitar ?? fetch)(new URL('/rest/v1/rpc/proponer_objeto', c.url), { method: 'POST', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10000), headers: { apikey: c.claveServicio, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_familia: c.familiaId, p_cuenta: c.cuentaId, p_objeto: d.objeto, p_objeto_id: d.objetoId, p_revision: d.revision, p_para: d.paraId, p_propuesta: d.propuestaId }) });
    if (!r.ok) {
        let m: unknown;
        try {
            m = (await r.json()).message;
        }
        catch { }
        throw new Error(['FUERA_DE_FAMILIA', 'PARA_INVALIDO', 'CONFLICTO_REVISION', 'OBJETO_NO_DISPONIBLE', 'ID_EN_USO', 'DATOS_INVALIDOS'].includes(String(m)) ? String(m) : 'CONEXION');
    }
    const v = await r.json();
    if (!v || v.estado !== 'enviada' || !esUuid(v.propuesta_id))
        throw new Error('RESPUESTA_INVALIDA');
    return { estado: 'enviada' as const, propuestaId: v.propuesta_id };
}
