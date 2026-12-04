// Laboratorio de Remo · L-4. Qué se corrigió y qué se guarda. Nada de esto crea tareas reales.
import type {FilaLaboratorio} from "./laboratorio-filas";
export {evaluacionLaboratorio,type EvaluacionLaboratorio} from "../contracts/laboratorio-evaluacion";

export const POR_DEFINIR="Por definir";
export const PENDIENTE="__pendiente__";
const CAMPOS=["titulo","persona","quien","ambito","cuando","monto","tipo","recurrencia","esPago"] as const;
type Campo=typeof CAMPOS[number];
type EstadoFinal="confirmada"|"descartada";

export function resumirEvaluacion(propuesta:readonly FilaLaboratorio[],final:readonly FilaLaboratorio[],estados:Record<string,string>){
 const filas=final.map(f=>{
  const o=propuesta.find(x=>x.id===f.id);
  const cambios=o?CAMPOS.filter((c:Campo)=>o[c]!==f[c]):[...CAMPOS];
  return {...f,estado:(estados[f.id]==="descartada"?"descartada":"confirmada") as EstadoFinal,cambios};
 });
 return {
  final:filas,tareas:filas.length,
  tareas_corregidas:filas.filter(f=>f.cambios.length>0).length,
  campos_corregidos:filas.reduce((n,f)=>n+f.cambios.length,0),
  descartadas:filas.filter(f=>f.estado==="descartada").length,
 };
}

// Indicador visible: «fiel» = la persona dijo «sí, entendió bien» y no tuvo que corregir ni descartar nada.
export function indicadores(filas:readonly {veredicto:string;campos_corregidos:number;descartadas:number;falto?:string|null}[]){
 const fieles=filas.filter(f=>f.veredicto==="bien"&&f.campos_corregidos===0&&f.descartadas===0&&!f.falto?.trim()).length;
 return {total:filas.length,fieles,porcentaje:filas.length?Math.round(fieles*100/filas.length):0};
}
