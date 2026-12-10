// 3.5 · Cambios de una tarea desde Hoy (prompt maestro §8.1, guía 4.0 §2.5 y §7.2–7.12).
// Núcleo puro: la pantalla aplica el cambio al instante con estas funciones y el servidor
// (public.cambiar_tarea, 0015) hace lo mismo de forma atómica. Sin red, sin reloj y sin alias.
import type {EstadoTarea,TareaAvance} from "./avance";
import {sumarDias} from "./recurrencia";

export type TareaHoy=TareaAvance&{titulo:string;plazo_hora:string|null;revision:number};
export type CambioTarea=
 |{accion:"hecha"}
 |{accion:"posponer";fecha:string;hora:string|null}
 |{accion:"cambiar_plazo";fecha:string|null;hora:string|null}
 |{accion:"editar";titulo:string}
 |{accion:"descartar"}
 |{accion:"restaurar";estado:"pendiente"|"pospuesta";fecha:string|null;hora:string|null};
export type AccionTarea=CambioTarea["accion"];
/** Acciones que dejan «Deshacer» durante 5 s (§8.1, guía §7.12). */
export const CON_DESHACER:ReadonlySet<AccionTarea>=new Set(["hecha","posponer","descartar"]);
export const DURACION_DESHACER_MS=5000;
export const LARGO_TITULO=200;

const FECHA=/^\d{4}-\d{2}-\d{2}$/;
const HORA=/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
export function fechaValida(f:unknown):f is string{
 if(typeof f!=="string"||!FECHA.test(f))return false;
 const d=new Date(f+"T00:00:00Z");
 return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===f;
}
export const horaValida=(h:unknown):h is string=>typeof h==="string"&&HORA.test(h);
export const abierta=(t:Pick<TareaHoy,"estado">)=>t.estado==="pendiente"||t.estado==="pospuesta";

/** Posponer, por defecto, es a mañana y conserva la hora (guía §2.5 principio 4). */
export function posponerAManana(t:Pick<TareaHoy,"plazo_fecha"|"plazo_hora">,hoy:string):Extract<CambioTarea,{accion:"posponer"}>{
 const base=t.plazo_fecha&&t.plazo_fecha>hoy?t.plazo_fecha:hoy;
 return {accion:"posponer",fecha:sumarDias(base,1),hora:t.plazo_hora};
}

/** Mismo criterio que la base de datos; null si el cambio es válido. */
export function motivoInvalido(t:Pick<TareaHoy,"estado"|"por_revisar">,c:CambioTarea):string|null{
 if(t.por_revisar)return "TAREA_POR_REVISAR";
 if(c.accion!=="restaurar"&&!abierta(t))return "TAREA_CERRADA";
 if("hora" in c&&c.hora!==null&&(!horaValida(c.hora)||!("fecha" in c)||c.fecha===null))return "DATOS_INVALIDOS";
 if("fecha" in c&&c.fecha!==null&&!fechaValida(c.fecha))return "DATOS_INVALIDOS";
 if(c.accion==="posponer"&&c.fecha===null)return "DATOS_INVALIDOS";
 if(c.accion==="editar"){const s=c.titulo.trim();if(!s||[...s].length>LARGO_TITULO)return "DATOS_INVALIDOS";}
 if(c.accion==="restaurar"&&c.estado!=="pendiente"&&c.estado!=="pospuesta")return "DATOS_INVALIDOS";
 return null;
}

/** Lo que la pantalla muestra en el mismo instante del toque. La revisión no cambia: la confirma el servidor. */
export function aplicarCambio<T extends TareaHoy>(t:T,c:CambioTarea):T{
 const motivo=motivoInvalido(t,c);
 if(motivo)throw new Error(motivo);
 switch(c.accion){
  case "hecha":return {...t,estado:"hecha" as EstadoTarea};
  case "posponer":return {...t,estado:"pospuesta" as EstadoTarea,plazo_fecha:c.fecha,plazo_hora:c.hora};
  case "cambiar_plazo":return {...t,plazo_fecha:c.fecha,plazo_hora:c.hora};
  case "editar":return {...t,titulo:c.titulo.trim()};
  case "descartar":return {...t,estado:"descartada" as EstadoTarea};
  case "restaurar":return {...t,estado:c.estado,plazo_fecha:c.fecha,plazo_hora:c.hora};
 }
}

/** «Deshacer»: vuelve al estado y plazo exactos de antes (guía §2.5 principio 5). */
export function cambioInverso(antes:Pick<TareaHoy,"estado"|"plazo_fecha"|"plazo_hora"|"titulo">,c:CambioTarea):CambioTarea{
 if(c.accion==="editar")return {accion:"editar",titulo:antes.titulo};
 if(c.accion==="cambiar_plazo")return {accion:"cambiar_plazo",fecha:antes.plazo_fecha,hora:antes.plazo_hora};
 if(antes.estado!=="pendiente"&&antes.estado!=="pospuesta")throw new Error("TAREA_CERRADA");
 return {accion:"restaurar",estado:antes.estado,fecha:antes.plazo_fecha,hora:antes.plazo_hora};
}
