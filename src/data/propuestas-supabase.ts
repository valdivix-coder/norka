import {esUuid} from "../core/usecases/personas-reales";
import {filaBandeja,filaRespuesta,type PedidoResponderPropuesta} from "../core/contracts/propuestas";
import type {AccionAvisos,Bandeja,EstadoPropuesta} from "../core/usecases/propuestas";
// Solo servidor. 4.1: responder_propuesta, leer_avisos y marcar_avisos (0026). Nunca registra títulos ni notas.

export type MotivoPropuesta="conflicto"|"ya_respondida"|"tomada"|"no_disponible"|"no_encontrada"|"datos"|"conexion"|"respuesta";
export class ErrorPropuesta extends Error{
 constructor(public readonly motivo:MotivoPropuesta){super("PROPUESTA_"+motivo);}
}
const MOTIVOS:Record<string,MotivoPropuesta>={
 CONFLICTO_REVISION:"conflicto",YA_RESPONDIDA:"ya_respondida",OBJETO_TOMADO:"tomada",OBJETO_NO_DISPONIBLE:"no_disponible",
 PROPUESTA_NO_ENCONTRADA:"no_encontrada",AVISO_NO_ENCONTRADO:"no_encontrada",FUERA_DE_FAMILIA:"no_encontrada",DATOS_INVALIDOS:"datos",
};
export type ConexionPropuestas={url:string;claveServicio:string;familiaId:string;cuentaId:string;solicitar?:typeof fetch};

async function llamar(c:ConexionPropuestas,funcion:string,cuerpo:Record<string,unknown>):Promise<unknown>{
 if(typeof window!=="undefined")throw new Error("SOLO_SERVIDOR");
 if(new URL(c.url).protocol!=="https:"||!c.claveServicio||!esUuid(c.familiaId)||!esUuid(c.cuentaId))throw new Error("CONFIGURACION_INVALIDA");
 const r=await (c.solicitar??fetch)(new URL("/rest/v1/rpc/"+funcion,c.url),{method:"POST",cache:"no-store",redirect:"error",
  signal:AbortSignal.timeout(10000),headers:{apikey:c.claveServicio,"Content-Type":"application/json"},
  body:JSON.stringify({p_familia:c.familiaId,p_cuenta:c.cuentaId,...cuerpo})});
 if(r.ok)return r.json();
 let mensaje:unknown;
 try{mensaje=(await r.json() as {message?:unknown}).message;}catch{/* no registrar contenido */}
 throw new ErrorPropuesta(typeof mensaje==="string"&&Object.hasOwn(MOTIVOS,mensaje)?MOTIVOS[mensaje]:"conexion");
}

export async function responderPropuesta(c:ConexionPropuestas,d:PedidoResponderPropuesta):Promise<{estado:EstadoPropuesta;revision:number}>{
 const a=d.respuesta.respuesta==="ajustada"?d.respuesta:null;
 const v=filaRespuesta.safeParse(await llamar(c,"responder_propuesta",{p_propuesta:d.propuestaId,p_revision:d.revision,
  p_respuesta:d.respuesta.respuesta,p_fecha:a?.fecha??null,p_nota:a?.nota??null}));
 if(!v.success||v.data.id!==d.propuestaId||v.data.estado!==d.respuesta.respuesta)throw new ErrorPropuesta("respuesta");
 return {estado:v.data.estado,revision:v.data.revision};
}

export async function leerAvisos(c:ConexionPropuestas):Promise<Bandeja>{
 const v=filaBandeja.safeParse(await llamar(c,"leer_avisos",{}));
 if(!v.success)throw new ErrorPropuesta("respuesta");
 return {sinLeer:v.data.sin_leer,avisos:v.data.avisos.map(a=>({id:a.id,tipo:a.tipo,deId:a.de_id,leido:a.leido_en!==null,creadoEn:a.creado_en,
  propuesta:a.propuesta&&{id:a.propuesta.id,tipo:a.propuesta.tipo,estado:a.propuesta.estado,revision:a.propuesta.revision,titulo:a.propuesta.titulo,
   plazoFecha:a.propuesta.plazo_fecha,respuestaFecha:a.propuesta.respuesta_fecha,respuestaNota:a.propuesta.respuesta_nota,
   tareaId:a.propuesta.tarea_id,responsabilidadId:a.propuesta.responsabilidad_id},
  tarea:a.tarea?{id:a.tarea.id,titulo:a.tarea.titulo,plazoFecha:a.tarea.plazo_fecha,plazoHora:a.tarea.plazo_hora}:null,persona:a.persona??null}))};
}

/** Cuántos avisos cambiaron. */
export async function marcarAvisos(c:ConexionPropuestas,d:AccionAvisos):Promise<number>{
 const n=await llamar(c,"marcar_avisos",{p_accion:d.accion,p_ids:d.ids});
 if(typeof n!=="number"||!Number.isSafeInteger(n)||n<0)throw new ErrorPropuesta("respuesta");
 return n;
}
