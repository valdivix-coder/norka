import type {z} from "zod";
import {filaAcuerdo,filaEstadoAcuerdo,type esquemaProponerAcuerdo,type esquemaResponderAcuerdo} from "../core/contracts/acuerdo";
import type {Acuerdo} from "../core/usecases/acuerdo";
import {fechaValida} from "../core/usecases/cambiar-tarea";
import {esUuid} from "../core/usecases/personas-reales";
// Solo servidor. 4.5: proponer_acuerdo, responder_acuerdo y leer_acuerdo (0029 y 0034).
export type MotivoAcuerdo="cambio"|"en_espera"|"en_pausa"|"datos"|"conexion";
/** `desde`: solo en pausa, el día en que se puede volver a proponer ese mismo reparto. */
export class ErrorAcuerdo extends Error{constructor(public readonly motivo:MotivoAcuerdo,public readonly desde?:string){super("ACUERDO_"+motivo);}}
const MOTIVOS:Record<string,MotivoAcuerdo>={ACUERDO_VENCIDO:"cambio",SIN_CAMBIOS:"cambio",ACUERDO_NO_ENCONTRADO:"cambio",YA_RESPONDIDO:"cambio",FUERA_DE_FAMILIA:"cambio",
 YA_HAY_UNO:"en_espera",DATOS_INVALIDOS:"datos",ID_EN_USO:"datos"};
type Conexion={url:string;claveServicio:string;familiaId:string;cuentaId:string;solicitar?:typeof fetch};
async function llamar(c:Conexion,funcion:string,cuerpo:Record<string,unknown>):Promise<unknown>{
 if(typeof window!=="undefined")throw new Error("SOLO_SERVIDOR");
 if(new URL(c.url).protocol!=="https:"||!c.claveServicio||!esUuid(c.familiaId)||!esUuid(c.cuentaId))throw new Error("CONFIGURACION_INVALIDA");
 const r=await (c.solicitar??fetch)(new URL("/rest/v1/rpc/"+funcion,c.url),{method:"POST",cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000),
  headers:{apikey:c.claveServicio,"Content-Type":"application/json"},body:JSON.stringify({p_familia:c.familiaId,p_cuenta:c.cuentaId,...cuerpo})});
 if(r.ok)return r.json();
 let mensaje:unknown,desde:unknown;
 try{({message:mensaje,details:desde}=await r.json() as {message?:unknown;details?:unknown});}catch{/* no registrar contenido */}
 if(mensaje==="ACUERDO_EN_PAUSA"&&typeof desde==="string"&&fechaValida(desde))throw new ErrorAcuerdo("en_pausa",desde);
 throw new ErrorAcuerdo(typeof mensaje==="string"&&Object.hasOwn(MOTIVOS,mensaje)?MOTIVOS[mensaje]:"conexion");
}
export async function leerAcuerdo(c:Conexion):Promise<Acuerdo|null>{
 const v=filaAcuerdo.parse(await llamar(c,"leer_acuerdo",{}));
 return v&&{id:v.id,deId:v.de_id,acepte:v.acepte,partes:Object.entries(v.partes).map(([id,proporcion])=>({id,proporcion}))};
}
async function estado(c:Conexion,id:string,funcion:string,cuerpo:Record<string,unknown>){
 const v=filaEstadoAcuerdo.parse(await llamar(c,funcion,{p_id:id,...cuerpo}));
 if(v.id!==id)throw new ErrorAcuerdo("conexion");
 return v.estado;
}
export const proponerAcuerdo=(c:Conexion,d:z.infer<typeof esquemaProponerAcuerdo>)=>
 estado(c,d.id,"proponer_acuerdo",{p_partes:Object.fromEntries(d.partes.map(p=>[p.id,p.proporcion]))});
export const responderAcuerdo=(c:Conexion,d:z.infer<typeof esquemaResponderAcuerdo>)=>estado(c,d.id,"responder_acuerdo",{p_respuesta:d.respuesta});
