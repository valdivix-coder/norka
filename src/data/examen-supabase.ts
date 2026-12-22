// V8-8 · Modo examen: lee, guarda y borra frases con las funciones de la 0024. Solo en el servidor.
import type {ConteoExamen,FraseExamen,GrupoExamen} from "../core/usecases/examen";

export type Config={url:string;claveServicio:string;familiaId:string;cuentaId:string;solicitar?:typeof fetch};
export type MotivoExamen="no_disponible"|"datos"|"repetida"|"completo"|"conexion"|"sellado"|"incompleto"|"un_autor"|"participacion"|"confirmar"|"alterado";
export class ErrorExamen extends Error{constructor(public readonly motivo:MotivoExamen){super("EXAMEN_"+motivo);}}
const mensajes:Record<string,MotivoExamen>={NO_ES_INTEGRANTE:"no_disponible",DATOS:"datos",REPETIDA:"repetida",GRUPO_COMPLETO:"completo",EXAMEN_SELLADO:"sellado",YA_SELLADO:"sellado",EXAMEN_INCOMPLETO:"incompleto",UN_SOLO_AUTOR:"un_autor",PARTICIPACION_INSUFICIENTE:"participacion",SIN_CONFIRMAR:"confirmar",SELLO_ALTERADO:"alterado",SIN_SELLO:"no_disponible"};
export type PropiaExamen={id:string;grupo:GrupoExamen;texto:string;escrita_el:string};
export type EstadoExamen={conteo:ConteoExamen;propias:PropiaExamen[]};

async function rpc(c:Config,funcion:string,cuerpo:Record<string,unknown>):Promise<unknown>{
  try{if(typeof window!=="undefined"||new URL(c.url).protocol!=="https:"||!c.claveServicio)throw new Error();}catch{throw new ErrorExamen("conexion");}
  try{
    const r=await(c.solicitar??fetch)(new URL("/rest/v1/rpc/"+funcion,c.url),{method:"POST",cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000),
      headers:{apikey:c.claveServicio,"Content-Type":"application/json"},body:JSON.stringify({p_familia:c.familiaId,p_cuenta:c.cuentaId,...cuerpo})});
    if(!r.ok){
      let mensaje:unknown;try{mensaje=(await r.json() as {message?:unknown})?.message;}catch{/* no propagar cuerpos */}
      throw new ErrorExamen(typeof mensaje==="string"&&Object.hasOwn(mensajes,mensaje)?mensajes[mensaje]:"conexion");
    }
    return await r.json();
  }catch(e){throw e instanceof ErrorExamen?e:new ErrorExamen("conexion");}
}
const numero=(v:unknown)=>typeof v==="number"&&Number.isInteger(v)&&v>=0?v:null;
export async function leerExamen(c:Config):Promise<EstadoExamen>{
  const v=await rpc(c,"leer_examen",{}) as {conteo?:Record<string,unknown>;propias?:unknown};
  const conteo={diaria:numero(v?.conteo?.diaria),voz:numero(v?.conteo?.voz),coordinacion:numero(v?.conteo?.coordinacion)};
  if(Object.values(conteo).some(n=>n===null)||!Array.isArray(v.propias))throw new ErrorExamen("conexion");
  return {conteo:conteo as ConteoExamen,propias:(v.propias as PropiaExamen[]).filter(p=>p&&typeof p.id==="string"&&typeof p.texto==="string")};
}
export async function guardarFraseExamen(c:Config,f:FraseExamen):Promise<string>{
  const id=await rpc(c,"guardar_frase_examen",{p_grupo:f.grupo,p_intencion:f.intencion,p_texto:f.texto,p_elementos:f.elementos});
  if(typeof id!=="string")throw new ErrorExamen("conexion");
  return id;
}
export async function borrarFraseExamen(c:Config,id:string):Promise<boolean>{
  return await rpc(c,"borrar_frase_examen",{p_id:id})===true;
}


export type ConfirmacionesSello={acuerdo:true;sin_ia:true;voz_sin_corregir:true};
export type EstadoSello={huella:string;sellado_en:string;version_motor:string};
export type LecturaSello={huella:string;version_motor:string;instantanea:import("../core/usecases/medicion-examen").InstantaneaExamen};
const huellaValida=(v:unknown):v is string=>typeof v==="string"&&/^[a-f0-9]{64}$/.test(v);
const objeto=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==="object"&&!Array.isArray(v);
export async function sellarExamen(c:Config,version:string,confirmaciones:ConfirmacionesSello):Promise<void>{
 const v=await rpc(c,"sellar_examen",{p_version:version,p_confirmaciones:confirmaciones});
 if(!objeto(v)||!huellaValida(v.huella)||v.frases!==50||typeof v.autores!=="number"||v.autores<2||v.version_motor!==version)throw new ErrorExamen("conexion");
}
export async function estadoSelloExamen(c:Config):Promise<EstadoSello|null>{
 const v=await rpc(c,"estado_sello_examen",{});if(v===null)return null;
 if(!objeto(v)||!huellaValida(v.huella)||typeof v.sellado_en!=="string"||typeof v.version_motor!=="string")throw new ErrorExamen("conexion");
 return v as EstadoSello;
}
export async function leerSelloExamen(c:Config):Promise<LecturaSello>{
 const v=await rpc(c,"leer_sello_examen",{});
 if(!objeto(v)||!huellaValida(v.huella)||typeof v.version_motor!=="string"||!objeto(v.instantanea)||v.instantanea.formato!==1||
 !["frases","personas","integrantes","ambitos"].every(k=>Array.isArray((v.instantanea as Record<string,unknown>)[k])))throw new ErrorExamen("conexion");
 return v as LecturaSello;
}
export async function retirarExamen(c:Config):Promise<{frases:number;sellos:number}>{
 const v=await rpc(c,"retirar_examen",{});
 if(!objeto(v)||numero(v.frases)===null||numero(v.sellos)===null)throw new ErrorExamen("conexion");
 return {frases:v.frases as number,sellos:v.sellos as number};
}
