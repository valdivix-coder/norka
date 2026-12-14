// V8-8 · Modo examen: lee, guarda y borra frases con las funciones de la 0024. Solo en el servidor.
import type {ConteoExamen,FraseExamen,GrupoExamen} from "../core/usecases/examen";

type Config={url:string;claveServicio:string;familiaId:string;cuentaId:string;solicitar?:typeof fetch};
export type MotivoExamen="no_disponible"|"datos"|"repetida"|"completo"|"conexion";
export class ErrorExamen extends Error{constructor(public readonly motivo:MotivoExamen){super("EXAMEN_"+motivo);}}
const mensajes:Record<string,MotivoExamen>={NO_ES_INTEGRANTE:"no_disponible",DATOS:"datos",REPETIDA:"repetida",GRUPO_COMPLETO:"completo"};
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
