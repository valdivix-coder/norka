// Laboratorio de Remo · L-4. Qué se corrigió y qué se guarda. Nada de esto crea tareas reales.
import type {FilaLaboratorio} from "./laboratorio-filas";
export {evaluacionLaboratorio,type EvaluacionLaboratorio} from "../contracts/laboratorio-evaluacion";

export const POR_DEFINIR="Por definir";
export const PENDIENTE="__pendiente__";
const CAMPOS=["titulo","persona","quien","ambito","cuando","monto","tipo","recurrencia","esPago"] as const;
type Campo=typeof CAMPOS[number];
type EstadoFinal="confirmada"|"descartada";

// Respuesta «no se sabe» a una pregunta de la hoja («Por definir», «Dejar pendiente») sobre un campo que
// la IA dejó vacío. Queda registrada en `cambios` (es una interacción), pero no altera el significado:
// vacío y «por definir» dicen lo mismo. Se informa aparte para no confundirla con un error de comprensión.
export function sinDatoRespondido(o:Pick<FilaLaboratorio,"quien"|"monto">,f:Pick<FilaLaboratorio,"quien"|"monto">):("quien"|"monto")[]{
 const r:("quien"|"monto")[]=[];
 if(o.quien===null&&f.quien===POR_DEFINIR)r.push("quien");
 if(o.monto===null&&f.monto===PENDIENTE)r.push("monto");
 return r;
}

export function resumirEvaluacion(propuesta:readonly FilaLaboratorio[],final:readonly FilaLaboratorio[],estados:Record<string,string>){
 const filas=final.map(f=>{
  const o=propuesta.find(x=>x.id===f.id);
  const cambios=o?CAMPOS.filter((c:Campo)=>o[c]!==f[c]):[...CAMPOS];
  return {...f,estado:(estados[f.id]==="descartada"?"descartada":"confirmada") as EstadoFinal,cambios,sinDato:o?sinDatoRespondido(o,f):[]};
 });
 return {
  final:filas,tareas:filas.length,
  tareas_corregidas:filas.filter(f=>f.cambios.length>0).length,
  campos_corregidos:filas.reduce((n,f)=>n+f.cambios.length,0),
  descartadas:filas.filter(f=>f.estado==="descartada").length,
 };
}

// Indicador visible: «fiel» = la persona dijo «sí, entendió bien» y no tuvo que corregir ni descartar nada.
export function indicadores(filas:readonly {veredicto:string;campos_corregidos:number;descartadas:number;falto?:string|null;final?:unknown}[]){
 const faltoExplicito=(f:{final?:unknown})=>{const m=Array.isArray(f.final)?(f.final[0] as {medicion?:{faltoAccion?:unknown}}|undefined)?.medicion:undefined;return m?.faltoAccion==="si"||m?.faltoAccion==="no"?m.faltoAccion:null;};
 const fieles=filas.filter(f=>{const x=faltoExplicito(f);return f.veredicto==="bien"&&f.campos_corregidos===0&&f.descartadas===0&&(x?x==="no":!f.falto?.trim());}).length;
 return {total:filas.length,fieles,porcentaje:filas.length?Math.round(fieles*100/filas.length):0};
}
