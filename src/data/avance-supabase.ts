import {esUuid} from "../core/usecases/personas-reales";
import type {EstadoTarea,Periodo,TareaAvance} from "../core/usecases/avance";
// Solo servidor. Lee las tareas con plazo dentro de un período (§6.8) para calcular el avance.
export type TareaDelPeriodo=TareaAvance&{titulo:string;plazo_fecha:string;plazo_hora:string|null};
export const LIMITE_TAREAS_PERIODO=1000;
const estados=new Set<EstadoTarea>(["pendiente","hecha","pospuesta","descartada"]);
const fecha=/^\d{4}-\d{2}-\d{2}$/;
const uuidONulo=(v:unknown)=>v===null||(typeof v==="string"&&esUuid(v));

export async function listarTareasDelPeriodo({url,claveServicio,familiaId,periodo,solicitar=fetch}:{
 url:string;claveServicio:string;familiaId:string;periodo:Periodo;solicitar?:typeof fetch;
}):Promise<TareaDelPeriodo[]>{
 if(typeof window!=="undefined")throw new Error("SOLO_SERVIDOR");
 if(new URL(url).protocol!=="https:"||!claveServicio||!esUuid(familiaId)||!fecha.test(periodo.desde)||!fecha.test(periodo.hasta))
  throw new Error("CONFIGURACION_INVALIDA");
 const d=new URL("/rest/v1/tareas",url);
 const q=new URLSearchParams({familia_id:"eq."+familiaId});
 q.append("plazo_fecha","gte."+periodo.desde);
 q.append("plazo_fecha","lte."+periodo.hasta);
 q.append("estado","neq.descartada");
 q.append("por_revisar","is.false");
 q.append("select","id,familia_id,titulo,estado,plazo_fecha,plazo_hora,por_revisar,persona_a_cargo_id,ambito_id,ejecutor_id");
 q.append("order","plazo_fecha.asc,plazo_hora.asc.nullslast,id.asc");
 // Uno más que el límite: si llega, no se muestra un total incompleto.
 q.append("limit",String(LIMITE_TAREAS_PERIODO+1));
 d.search=q.toString();
 const r=await solicitar(d,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000),headers:{apikey:claveServicio}});
 if(!r.ok)throw new Error("AVANCE_NO_DISPONIBLE");
 const filas=await r.json() as Record<string,unknown>[];
 if(!Array.isArray(filas))throw new Error("RESPUESTA_INVALIDA");
 if(filas.length>LIMITE_TAREAS_PERIODO)throw new Error("AVANCE_DEMASIADAS_TAREAS");
 return filas.map(f=>{
  if(f.familia_id!==familiaId||typeof f.id!=="string"||!esUuid(f.id)||typeof f.titulo!=="string"
   ||!estados.has(f.estado as EstadoTarea)||typeof f.plazo_fecha!=="string"||!fecha.test(f.plazo_fecha)
   ||f.plazo_fecha<periodo.desde||f.plazo_fecha>periodo.hasta||f.estado==="descartada"||f.por_revisar!==false
   ||!(f.plazo_hora===null||typeof f.plazo_hora==="string")
   ||!uuidONulo(f.persona_a_cargo_id)||!uuidONulo(f.ambito_id)||!uuidONulo(f.ejecutor_id))
   throw new Error("RESPUESTA_INVALIDA");
  return {id:f.id,titulo:f.titulo,estado:f.estado as EstadoTarea,plazo_fecha:f.plazo_fecha,plazo_hora:f.plazo_hora as string|null,
   por_revisar:false,persona_a_cargo_id:f.persona_a_cargo_id as string|null,ambito_id:f.ambito_id as string|null,ejecutor_id:f.ejecutor_id as string|null};
 });
}
