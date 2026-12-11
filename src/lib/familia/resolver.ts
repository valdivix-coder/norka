import {ambitoEnHoy} from './hoy-presentacion';
import {cuentaActual,familiaDeCuenta} from './cuenta';
import {almacenFamiliaActual} from './servidor';
import {configuracion,reloj} from '../entrada/servidor';
import {leerResolver} from '../../data/resolver-supabase';
import {leerPagos,type PagosDeFamilia} from '../../data/pagos-supabase';
import {SesionInvalida} from '../../core/domain/cuenta';
import {fechaFamilia} from '../../core/usecases/recurrencia';
export async function resolverDeFamilia(familiaId:string){
 const cuentaId=await cuentaActual();if(!cuentaId)throw new SesionInvalida();
 const familia=await familiaDeCuenta(cuentaId,familiaId);
 const almacen=await almacenFamiliaActual(familiaId);
 // 3.8: sin fichas legibles, Resolver sigue con «Hecho».
 const [cola,personas,ambitos,pagos]=await Promise.all([leerResolver({...configuracion(),familiaId,integranteId:familia.yo.id}),almacen.listar('personas_a_cargo'),almacen.listar('ambitos'),
  leerPagos({...configuracion(),familiaId}).catch(():PagosDeFamilia|undefined=>undefined)]);
 return {...cola,pagos,personas:personas.filter(p=>!p.archivada_en).map(p=>({id:p.id,nombre:p.nombre})),ambitos:ambitos.map(ambitoEnHoy),integrantes:familia.integrantes.map(i=>({id:i.id,nombre:i.nombre})),yo:familia.yo.id,cuentaId,hoy:fechaFamilia(reloj.ahoraMs())};
}
export type DatosResolver=Awaited<ReturnType<typeof resolverDeFamilia>>;
