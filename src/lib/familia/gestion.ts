import { cuentaActual, familiaDeCuenta } from './cuenta';
import { almacenFamiliaActual } from './servidor';
import { configuracion, reloj } from '../entrada/servidor';
import { leerGestion, leerPlantillasPropias } from '../../data/gestion-familia-supabase';
import { leerPagos, type PagosDeFamilia } from '../../data/pagos-supabase';
import { SesionInvalida } from '../../core/domain/cuenta';
import { fechaFamilia } from '../../core/usecases/recurrencia';
export async function gestionDeFamilia(familiaId: string) {
    const cuentaId = await cuentaActual();
    if (!cuentaId)
        throw new SesionInvalida();
    const familia = await familiaDeCuenta(cuentaId, familiaId);
    const almacen = await almacenFamiliaActual(familiaId);
    // 3.8: si las fichas de pago no se pueden leer, la gestión sigue sin esa sección.
    const [gestion, personas, ambitos, plantillas, pagos] = await Promise.all([leerGestion({ ...configuracion(), familiaId }), almacen.listar('personas_a_cargo'), almacen.listar('ambitos'), leerPlantillasPropias({ ...configuracion(), familiaId }),
        leerPagos({ ...configuracion(), familiaId }).catch((): PagosDeFamilia | undefined => undefined)]);
    return { ...gestion, plantillas, pagos, personasArchivadas:personas.filter(p=>!!p.archivada_en),ahoraMs:reloj.ahoraMs(),personas: personas.filter(p => !p.archivada_en), ambitos, integrantes: familia.integrantes.map(i => ({ id: i.id, nombre: i.nombre })), yo: familia.yo.id, cuentaId, hoy: fechaFamilia(reloj.ahoraMs()) };
}
export type GestionEnPantalla = Awaited<ReturnType<typeof gestionDeFamilia>>;
