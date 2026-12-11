import {esUuid} from "../core/usecases/personas-reales";
import type {EstadoTarea,Periodo} from "../core/usecases/avance";
import type {TareaHoy} from "../core/usecases/cambiar-tarea";
// Solo servidor. Lee las tareas con plazo dentro de un período (§6.8) para calcular el avance.
export type TareaDelPeriodo=Omit<TareaHoy,"revision">&{plazo_fecha:string};
/** 3.5: la misma tarea con su revisión, para poder cambiarla desde Hoy sin pisar a otra persona. */
export type TareaConRevision=TareaHoy&{plazo_fecha:string};
export const LIMITE_TAREAS_PERIODO=1000;
/** 3.5: «Te toca hoy» también muestra mis tareas vencidas de semanas anteriores. */
export const LIMITE_VENCIDAS=100;
const COLUMNAS="id,familia_id,titulo,estado,plazo_fecha,plazo_hora,por_revisar,persona_a_cargo_id,ambito_id,ejecutor_id,revision";
const estados=new Set<EstadoTarea>(["pendiente","hecha","pospuesta","descartada"]);
const fecha=/^\d{4}-\d{2}-\d{2}$/;
const uuidONulo=(v:unknown)=>v===null||(typeof v==="string"&&esUuid(v));

type Lectura={url:string;claveServicio:string;familiaId:string;periodo:Periodo;solicitar?:typeof fetch};
export async function listarTareasDelPeriodo(l:Lectura):Promise<TareaDelPeriodo[]>{
 return (await leerPeriodo(l)).map(f=>{const t:Partial<TareaConRevision>=leerFila(f,l.familiaId,l.periodo,false);delete t.revision;return t as TareaDelPeriodo;});
}
/** 3.5: igual que listarTareasDelPeriodo, pero exige la revisión de cada tarea. */
export async function listarTareasConRevision(l:Lectura):Promise<TareaConRevision[]>{
 return (await leerPeriodo(l)).map(f=>leerFila(f,l.familiaId,l.periodo,true));
}
async function leerPeriodo({url,claveServicio,familiaId,periodo,solicitar=fetch}:Lectura):Promise<Record<string,unknown>[]>{
 if(typeof window!=="undefined")throw new Error("SOLO_SERVIDOR");
 if(new URL(url).protocol!=="https:"||!claveServicio||!esUuid(familiaId)||!fecha.test(periodo.desde)||!fecha.test(periodo.hasta))
  throw new Error("CONFIGURACION_INVALIDA");
 const d=new URL("/rest/v1/tareas",url);
 const q=new URLSearchParams({familia_id:"eq."+familiaId});
 q.append("plazo_fecha","gte."+periodo.desde);
 q.append("plazo_fecha","lte."+periodo.hasta);
 q.append("estado","neq.descartada");
 q.append("por_revisar","is.false");
 q.append("select",COLUMNAS);
 q.append("order","plazo_fecha.asc,plazo_hora.asc.nullslast,id.asc");
 // Uno más que el límite: si llega, no se muestra un total incompleto.
 q.append("limit",String(LIMITE_TAREAS_PERIODO+1));
 d.search=q.toString();
 const r=await solicitar(d,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000),headers:{apikey:claveServicio}});
 if(!r.ok)throw new Error("AVANCE_NO_DISPONIBLE");
 const filas=await r.json() as Record<string,unknown>[];
 if(!Array.isArray(filas))throw new Error("RESPUESTA_INVALIDA");
 if(filas.length>LIMITE_TAREAS_PERIODO)throw new Error("AVANCE_DEMASIADAS_TAREAS");
 return filas;
}

/** Revisión de una tarea: PostgREST puede entregar bigint como texto. */
export function revisionTarea(valor:unknown):number{
 const n=typeof valor==="string"&&/^\d+$/.test(valor)?Number(valor):valor;
 if(typeof n!=="number"||!Number.isSafeInteger(n)||n<0)throw new Error("RESPUESTA_INVALIDA");
 return n;
}
function leerFila(f:Record<string,unknown>,familiaId:string,periodo:Periodo,conRevision:boolean):TareaConRevision{
 if(f.familia_id!==familiaId||typeof f.id!=="string"||!esUuid(f.id)||typeof f.titulo!=="string"
  ||!estados.has(f.estado as EstadoTarea)||typeof f.plazo_fecha!=="string"||!fecha.test(f.plazo_fecha)
  ||f.plazo_fecha<periodo.desde||f.plazo_fecha>periodo.hasta||f.estado==="descartada"||f.por_revisar!==false
  ||!(f.plazo_hora===null||typeof f.plazo_hora==="string")
  ||!uuidONulo(f.persona_a_cargo_id)||!uuidONulo(f.ambito_id)||!uuidONulo(f.ejecutor_id))
  throw new Error("RESPUESTA_INVALIDA");
 return {id:f.id,titulo:f.titulo,estado:f.estado as EstadoTarea,plazo_fecha:f.plazo_fecha,plazo_hora:f.plazo_hora as string|null,
  por_revisar:false,persona_a_cargo_id:f.persona_a_cargo_id as string|null,ambito_id:f.ambito_id as string|null,
  ejecutor_id:f.ejecutor_id as string|null,revision:conRevision?revisionTarea(f.revision):0};
}

/** Mis tareas abiertas con plazo anterior a `antesDe` (las vencidas de semanas pasadas), más antiguas primero. */
export async function listarVencidasDe({url,claveServicio,familiaId,integranteId,antesDe,solicitar=fetch}:{
 url:string;claveServicio:string;familiaId:string;integranteId:string;antesDe:string;solicitar?:typeof fetch;
}):Promise<{tareas:TareaConRevision[];incompleto:boolean}>{
 if(typeof window!=="undefined")throw new Error("SOLO_SERVIDOR");
 if(new URL(url).protocol!=="https:"||!claveServicio||!esUuid(familiaId)||!esUuid(integranteId)||!fecha.test(antesDe))
  throw new Error("CONFIGURACION_INVALIDA");
 const d=new URL("/rest/v1/tareas",url);
 const q=new URLSearchParams({familia_id:"eq."+familiaId,ejecutor_id:"eq."+integranteId});
 q.append("estado","in.(pendiente,pospuesta)");
 q.append("por_revisar","is.false");
 q.append("plazo_fecha","lt."+antesDe);
 q.append("select",COLUMNAS);
 q.append("order","plazo_fecha.asc,plazo_hora.asc.nullslast,id.asc");
 q.append("limit",String(LIMITE_VENCIDAS+1));
 d.search=q.toString();
 const r=await solicitar(d,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000),headers:{apikey:claveServicio}});
 if(!r.ok)throw new Error("TAREAS_NO_DISPONIBLES");
 const filas=await r.json() as Record<string,unknown>[];
 if(!Array.isArray(filas))throw new Error("RESPUESTA_INVALIDA");
 const tareas=filas.slice(0,LIMITE_VENCIDAS).map(f=>{
  const t=leerFila(f,familiaId,{desde:"0001-01-01",hasta:antesDe},true);
  if(t.plazo_fecha>=antesDe||t.ejecutor_id!==integranteId||t.estado==="hecha")throw new Error("RESPUESTA_INVALIDA");
  return t;
 });
 return {tareas,incompleto:filas.length>LIMITE_VENCIDAS};
}
