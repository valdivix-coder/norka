import {esUuid} from "../core/usecases/personas-reales";
import type {ReglaRecordatorio} from "../core/usecases/recordatorios";
// Solo servidor. Lista los recordatorios pendientes del integrante y programa los de una familia.
export type RecordatorioVisible={id:string;regla:ReglaRecordatorio;enviar_en:string;titulo:string;plazo_fecha:string;plazo_hora:string|null};
/** 5.6 · El mismo texto que usan Avisos y el teléfono (0040). */
const PEDIR_HORA="Pedir hora: ";
const reglas=new Set(["pagos_3_dias","pagos_dia","dia_plazo","hora_antes","pedir_hora"]);
function validar(url:string,claveServicio:string,familiaId:string){
 if(typeof window!=="undefined")throw new Error("SOLO_SERVIDOR");
 if(new URL(url).protocol!=="https:"||!claveServicio||!esUuid(familiaId))throw new Error("CONFIGURACION_INVALIDA");
}
const opciones=(claveServicio:string)=>({cache:"no-store" as const,redirect:"error" as const,signal:AbortSignal.timeout(10000),headers:{apikey:claveServicio}});

export async function listarRecordatorios({url,claveServicio,familiaId,integranteId,ahora,solicitar=fetch}:{
 url:string;claveServicio:string;familiaId:string;integranteId:string;ahora:string;solicitar?:typeof fetch;
}):Promise<RecordatorioVisible[]>{
 validar(url,claveServicio,familiaId);
 if(!esUuid(integranteId)||Number.isNaN(Date.parse(ahora)))throw new Error("CONFIGURACION_INVALIDA");
 const d=new URL("/rest/v1/recordatorios",url);
 d.search=new URLSearchParams({familia_id:"eq."+familiaId,destinatario_id:"eq."+integranteId,estado:"eq.pendiente",
  enviar_en:"gte."+ahora,select:"id,familia_id,tarea_id,regla,enviar_en",order:"enviar_en.asc,id.asc",limit:"30"}).toString();
 const r=await solicitar(d,opciones(claveServicio));
 if(!r.ok)throw new Error("RECORDATORIOS_NO_DISPONIBLES");
 const filas=await r.json() as {id:string;familia_id:string;tarea_id:string;regla:string;enviar_en:string}[];
 if(!Array.isArray(filas)||filas.some(f=>f.familia_id!==familiaId||!esUuid(f.tarea_id)||!reglas.has(f.regla)))throw new Error("RESPUESTA_INVALIDA");
 if(filas.length===0)return [];
 const t=new URL("/rest/v1/tareas",url);
 t.search=new URLSearchParams({familia_id:"eq."+familiaId,id:`in.(${[...new Set(filas.map(f=>f.tarea_id))].join(",")})`,
  select:"id,familia_id,titulo,plazo_fecha,plazo_hora"}).toString();
 const rt=await solicitar(t,opciones(claveServicio));
 if(!rt.ok)throw new Error("RECORDATORIOS_NO_DISPONIBLES");
 const tareas=await rt.json() as {id:string;familia_id:string;titulo:string;plazo_fecha:string|null;plazo_hora:string|null}[];
 if(!Array.isArray(tareas)||tareas.some(x=>x.familia_id!==familiaId))throw new Error("RESPUESTA_INVALIDA");
 const porId=new Map(tareas.map(x=>[x.id,x]));
 // Una tarea ajena, ausente o sin plazo nunca se muestra.
 return filas.flatMap(f=>{const x=porId.get(f.tarea_id);return x&&x.plazo_fecha?[{id:f.id,regla:f.regla as ReglaRecordatorio,enviar_en:f.enviar_en,titulo:f.regla==="pedir_hora"?PEDIR_HORA+x.titulo:x.titulo,plazo_fecha:x.plazo_fecha,plazo_hora:x.plazo_hora}]:[];});
}

export async function programarRecordatorios({url,claveServicio,familiaId,ahora,solicitar=fetch}:{
 url:string;claveServicio:string;familiaId:string;ahora:string;solicitar?:typeof fetch;
}):Promise<number>{
 validar(url,claveServicio,familiaId);
 if(Number.isNaN(Date.parse(ahora)))throw new Error("CONFIGURACION_INVALIDA");
 const r=await solicitar(new URL("/rest/v1/rpc/programar_recordatorios",url),{...opciones(claveServicio),method:"POST",
  headers:{apikey:claveServicio,"Content-Type":"application/json"},body:JSON.stringify({p_ahora:ahora,p_familia:familiaId})});
 if(!r.ok)throw new Error("PROGRAMACION_FALLIDA");
 const v=await r.json() as {creados?:unknown};
 if(typeof v?.creados!=="number"||!Number.isInteger(v.creados)||v.creados<0)throw new Error("RESPUESTA_INVALIDA");
 return v.creados;
}
