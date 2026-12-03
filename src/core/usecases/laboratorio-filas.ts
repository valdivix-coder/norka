// Laboratorio de Remo · L-3. Convierte la respuesta de la IA en filas para revisar. No crea tareas reales.
import {contratoInterpretacion,type ElementoInterpretado} from "../contracts/interpretacion";

export const LARGO_MAXIMO_LABORATORIO=600;
export type FilaLaboratorio={
  id:string;tipo:ElementoInterpretado["tipo"];titulo:string;
  persona:string|null;quien:string|null;ambito:string|null;cuando:string|null;recurrencia:string|null;porRevisar:boolean;
};

export function validarTextoLaboratorio(valor:unknown):string|null{
  if(typeof valor!=="string")return null;
  const t=valor.trim();
  return t&&t.length<=LARGO_MAXIMO_LABORATORIO?t:null;
}
// AAAA-MM-DD según el reloj de Chile, para que «mañana» y «el jueves» se entiendan igual que en la familia.
export function fechaHoyChile(ahora:Date=new Date()):string{
  return new Intl.DateTimeFormat("en-CA",{timeZone:"America/Santiago",year:"numeric",month:"2-digit",day:"2-digit"}).format(ahora);
}
const CADA:Record<string,string>={diaria:"Cada día",semanal:"Cada semana",mensual:"Cada mes",anual:"Cada año",cada_n:"Cada cierto número de días"};
function recurrencia(r:ElementoInterpretado["recurrencia"]):string|null{
  if(!r)return null;
  const base=CADA[r.tipo]??"Se repite";
  return r.dias.length?base+": "+r.dias.join(", "):base;
}
export function filasDeLaboratorio(respuesta:unknown):FilaLaboratorio[]|null{
  const r=contratoInterpretacion.safeParse(respuesta);
  if(!r.success)return null;
  return r.data.elementos.map((e,i)=>({
    id:String(i+1),tipo:e.tipo,titulo:e.titulo,persona:e.persona_a_cargo,quien:e.dirigida_a,ambito:e.ambito,
    cuando:e.plazo_fecha?(e.plazo_hora?e.plazo_fecha+" "+e.plazo_hora:e.plazo_fecha):null,
    recurrencia:recurrencia(e.recurrencia),porRevisar:e.confianza==="baja",
  }));
}
