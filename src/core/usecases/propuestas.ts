// 4.1 · Responder propuestas y avisos (prompt maestro §6.6 y §6.14). Núcleo puro, sin red ni reloj.
// La base (0026) aplica las mismas reglas de forma atómica: aquí sirven para no pedir algo que se va a rechazar.
import {fechaValida} from "./cambiar-tarea";

export type TipoPropuesta="nueva_responsabilidad"|"cambio_titular"|"tarea";
export type EstadoPropuesta="enviada"|"aceptada"|"ajustada"|"declinada";
/** 4.8 · Lo único que se puede decir al tomar una responsabilidad. Sin texto libre entre personas; la base (0033) admite solo estas dos. */
export const FRASES_AJUSTE=["Me sirve tener los datos","Me sirve ver cómo se hace"] as const;
/** «Ajustar» es tomarlo con otra fecha (tarea) o con una frase fija (responsabilidad). Declinar no lleva motivo (§6.14). */
export type RespuestaPropuesta=
 |{respuesta:"aceptada"}
 |{respuesta:"ajustada";fecha:string|null;nota:string|null}
 |{respuesta:"declinada"};
export type PropuestaEnAviso={id:string;tipo:TipoPropuesta;estado:EstadoPropuesta;revision:number;titulo:string;
 plazoFecha:string|null;respuestaFecha:string|null;respuestaNota:string|null;tareaId:string|null;responsabilidadId:string|null};
/** Un recordatorio que ya llegó (0032). Solo existe mientras la tarea siga abierta y sea mía. */
export type TareaEnAviso={id:string;titulo:string;plazoFecha:string;plazoHora:string|null};
export type Aviso={id:string;tipo:string;deId:string|null;leido:boolean;creadoEn:string;propuesta:PropuestaEnAviso|null;tarea?:TareaEnAviso|null;persona?:{id:string;nombre:string}|null};
export type Bandeja={sinLeer:number;avisos:Aviso[]};
export type AccionAvisos={accion:"leer";ids:string[]|null}|{accion:"archivar"|"recuperar";ids:string[]};
export const MAXIMO_AVISOS=100;

export const notaLimpia=(n:string|null):string|null=>n?.trim()||null;

/** Solo quien recibió una propuesta todavía sin responder ve «Aceptar», «Ajustar» y «Declinar». */
export const puedeResponder=(a:Pick<Aviso,"tipo"|"propuesta">):boolean=>a.tipo==="propuesta"&&a.propuesta?.estado==="enviada";

/** Mismo criterio que la base de datos; null si la respuesta es válida. */
export function respuestaInvalida(tipo:TipoPropuesta,r:RespuestaPropuesta):string|null{
 if(r.respuesta!=="ajustada")return null;
 const nota=notaLimpia(r.nota);
 const vale=tipo==="tarea"?nota===null&&r.fecha!==null&&fechaValida(r.fecha):r.fecha===null&&FRASES_AJUSTE.some(f=>f===nota);
 return vale?null:"DATOS_INVALIDOS";
}

/** Cambia avisos en pantalla y ajusta el contador, que también cuenta los que no caben en la lista. */
export function cambiarAvisos(b:Bandeja,cambio:(a:Aviso)=>Aviso|null):Bandeja{
 const avisos=b.avisos.map(cambio).filter((a):a is Aviso=>a!==null);
 const nuevos=(l:readonly Aviso[])=>l.filter(a=>!a.leido).length;
 return {avisos,sinLeer:Math.max(0,b.sinLeer-nuevos(b.avisos)+nuevos(avisos))};
}
export const textoContador=(n:number):string=>n>9?"9+":String(n);
