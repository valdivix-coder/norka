import {esUuid} from "../core/usecases/personas-reales";
// Solo servidor. Lee lo que Buscar necesita, SIEMPRE filtrado por la familia de la sesión (§6.17).
export const LIMITE_BUSCAR=500;
export type TareaBuscable={id:string;titulo:string;estado:"pendiente"|"hecha"|"pospuesta";plazo_fecha:string|null;plazo_hora:string|null;
 por_revisar:boolean;persona_a_cargo_id:string|null;ambito_id:string|null;ejecutor_id:string|null};
export type ResponsabilidadBuscable={id:string;titulo:string;estado:"activa"|"pausada";persona_a_cargo_id:string;ambito_id:string;titular_id:string|null};
export type AmbitoBuscable={id:string;nombre:string};
export type DatosBuscables={tareas:TareaBuscable[];responsabilidades:ResponsabilidadBuscable[];ambitos:AmbitoBuscable[];incompleto:boolean};

const fecha=/^\d{4}-\d{2}-\d{2}$/;
const uuidONulo=(v:unknown)=>v===null||(typeof v==="string"&&esUuid(v));
const texto=(v:unknown)=>typeof v==="string"&&v.trim()!=="";

export async function listarParaBuscar({url,claveServicio,familiaId,solicitar=fetch}:{
 url:string;claveServicio:string;familiaId:string;solicitar?:typeof fetch;
}):Promise<DatosBuscables>{
 if(typeof window!=="undefined")throw new Error("SOLO_SERVIDOR");
 if(new URL(url).protocol!=="https:"||!claveServicio||!esUuid(familiaId))throw new Error("CONFIGURACION_INVALIDA");
 const pedir=async(tabla:string,filtros:[string,string][])=>{
  const d=new URL("/rest/v1/"+tabla,url);
  const q=new URLSearchParams({familia_id:"eq."+familiaId});
  for(const [k,v] of filtros)q.append(k,v);
  d.search=q.toString();
  const r=await solicitar(d,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000),headers:{apikey:claveServicio}});
  if(!r.ok)throw new Error("BUSCAR_NO_DISPONIBLE");
  const filas=await r.json() as Record<string,unknown>[];
  // Cerrojo de ámbito: una sola fila de otra familia invalida toda la respuesta.
  if(!Array.isArray(filas)||filas.some(f=>f?.familia_id!==familiaId||typeof f.id!=="string"||!esUuid(f.id)))throw new Error("RESPUESTA_INVALIDA");
  return filas;
 };
 const [t,r,a]=await Promise.all([
  pedir("tareas",[["estado","neq.descartada"],["select","id,familia_id,titulo,estado,plazo_fecha,plazo_hora,por_revisar,persona_a_cargo_id,ambito_id,ejecutor_id"],
   ["order","creado_en.desc,id.desc"],["limit",String(LIMITE_BUSCAR+1)]]),
  pedir("responsabilidades",[["estado","neq.archivada"],["select","id,familia_id,titulo,estado,persona_a_cargo_id,ambito_id,titular_id"],
   ["order","creado_en.desc,id.desc"],["limit",String(LIMITE_BUSCAR+1)]]),
  pedir("ambitos",[["select","id,familia_id,nombre"],["order","orden.asc,id.asc"],["limit","100"]]),
 ]);
 const tareas=t.slice(0,LIMITE_BUSCAR).map(f=>{
  if(!texto(f.titulo)||!["pendiente","hecha","pospuesta"].includes(f.estado as string)||!(f.plazo_fecha===null||(typeof f.plazo_fecha==="string"&&fecha.test(f.plazo_fecha)))
   ||!(f.plazo_hora===null||typeof f.plazo_hora==="string")||typeof f.por_revisar!=="boolean"
   ||!uuidONulo(f.persona_a_cargo_id)||!uuidONulo(f.ambito_id)||!uuidONulo(f.ejecutor_id))throw new Error("RESPUESTA_INVALIDA");
  return {id:f.id,titulo:f.titulo,estado:f.estado,plazo_fecha:f.plazo_fecha,plazo_hora:f.plazo_hora,por_revisar:f.por_revisar,
   persona_a_cargo_id:f.persona_a_cargo_id,ambito_id:f.ambito_id,ejecutor_id:f.ejecutor_id} as TareaBuscable;
 });
 const responsabilidades=r.slice(0,LIMITE_BUSCAR).map(f=>{
  if(!texto(f.titulo)||!["activa","pausada"].includes(f.estado as string)||!(typeof f.persona_a_cargo_id==="string"&&esUuid(f.persona_a_cargo_id))
   ||!(typeof f.ambito_id==="string"&&esUuid(f.ambito_id))||!uuidONulo(f.titular_id))throw new Error("RESPUESTA_INVALIDA");
  return {id:f.id,titulo:f.titulo,estado:f.estado,persona_a_cargo_id:f.persona_a_cargo_id,ambito_id:f.ambito_id,titular_id:f.titular_id} as ResponsabilidadBuscable;
 });
 const ambitos=a.map(f=>{if(!texto(f.nombre))throw new Error("RESPUESTA_INVALIDA");return {id:f.id as string,nombre:f.nombre as string};});
 return {tareas,responsabilidades,ambitos,incompleto:t.length>LIMITE_BUSCAR||r.length>LIMITE_BUSCAR};
}
