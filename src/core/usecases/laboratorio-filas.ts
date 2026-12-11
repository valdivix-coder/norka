// Laboratorio de Remo · L-3. Convierte la respuesta de la IA en filas para revisar. No crea tareas reales.
import {contratoInterpretacion,type ElementoInterpretado} from "../contracts/interpretacion";

export const LARGO_MAXIMO_LABORATORIO=600;
export type FilaLaboratorio={
  id:string;tipo:ElementoInterpretado["tipo"];titulo:string;
  persona:string|null;quien:string|null;ambito:string|null;cuando:string|null;recurrencia:string|null;porRevisar:boolean;
  monto:string|null;esPago:boolean;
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
// L-3e: el contrato de la IA no trae monto. Se detecta en el título (o, si hay un solo pago y un solo monto en la
// frase, en la frase) sin pedírselo a la IA. Nunca se inventa: si es ambiguo queda vacío y se pregunta.
const MONTO=/\$\s?\d[\d.,]*|\b\d[\d.,]*\s?(?:pesos|lucas|luca|mil)\b/gi;
export function montoEn(texto:string):string|null{const m=texto.match(MONTO);return m?m[0].trim():null;}
const PAGO=/^(pagar|devolver|cancelar|abonar|transferir|depositar)\b/i;
export type Faltante="quien"|"cuando"|"monto";
export function faltantes(f:FilaLaboratorio):Faltante[]{
  const r:Faltante[]=[];
  if(f.tipo==="nota")return r;
  if(!f.quien)r.push("quien");
  if(!f.cuando&&!f.recurrencia)r.push("cuando");
  if(f.esPago&&!f.monto)r.push("monto");
  return r;
}
export function filasDeLaboratorio(respuesta:unknown,texto=""):FilaLaboratorio[]|null{
  const r=contratoInterpretacion.safeParse(respuesta);
  if(!r.success)return null;
  const filas=r.data.elementos.map((e,i)=>({
    id:String(i+1),tipo:e.tipo,titulo:e.titulo,persona:e.persona_a_cargo,quien:e.dirigida_a,ambito:e.ambito,
    cuando:e.plazo_fecha?(e.plazo_hora?e.plazo_fecha+" "+e.plazo_hora:e.plazo_fecha):null,
    recurrencia:recurrencia(e.recurrencia),porRevisar:e.confianza==="baja",
    esPago:PAGO.test(e.titulo.trim()),monto:montoEn(e.titulo),
  }));
  const pagos=filas.filter(f=>f.esPago),enTexto=texto.match(MONTO)??[];
  if(pagos.length===1&&!pagos[0].monto&&enTexto.length===1)pagos[0].monto=enTexto[0].trim();
  return filas;
}
