import {cuentaActual,familiaDeCuenta} from './cuenta';
import {configuracion} from '../entrada/servidor';
import {leerPagos,type PagosDeFamilia} from '../../data/pagos-supabase';
import {SesionInvalida} from '../../core/domain/cuenta';
export type {PagosDeFamilia};
/** 3.8 · Fichas de pago, vínculos y pagos recientes; nada se lee si la cuenta no integra la familia. */
export async function pagosDeFamilia(familiaId:string):Promise<PagosDeFamilia>{
 const cuentaId=await cuentaActual();if(!cuentaId)throw new SesionInvalida();
 await familiaDeCuenta(cuentaId,familiaId);
 return leerPagos({...configuracion(),familiaId});
}
