import {cuentaActual,almacenFamilias} from "@/lib/familia/cuenta";
import {configuracion,reloj} from "@/lib/entrada/servidor";
import {verFamilia} from "@/core/usecases/familias";
import {listarRecordatorios} from "@/data/recordatorios-supabase";
import {SesionInvalida} from "@/core/domain/cuenta";
import {presentarRecordatorio,type RecordatorioEnPantalla} from "./recordatorios-presentacion";
export type {RecordatorioEnPantalla};
export async function recordatoriosDeFamilia(familiaId:string):Promise<RecordatorioEnPantalla[]>{
 const cuenta=await cuentaActual();
 if(!cuenta)throw new SesionInvalida();
 const {yo}=await verFamilia(cuenta,familiaId,almacenFamilias());
 const lista=await listarRecordatorios({...configuracion(),familiaId,integranteId:yo.id,ahora:new Date(reloj.ahoraMs()).toISOString()});
 return lista.map(presentarRecordatorio);
}
