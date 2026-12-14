// V8-11: métricas no sensibles de la comprensión. Solo conteos, categorías y milisegundos:
// nunca ids, textos, nombres, familia ni fechas. Cada valor sale de una lista cerrada o es un número.
import type {Duda} from "./entender-cl";
import type {MotivoRevision} from "./barrera-captura";

export type MetricaComprension={camino:"local"|"ia";acciones:number;dudas:Record<Duda,number>;ms:number};
export const CAMPOS_AJUSTE=["persona_a_cargo_id","ambito_id","plazo_fecha","plazo_hora","recurrencia"] as const;
export type CampoAjuste=typeof CAMPOS_AJUSTE[number];

const entero=(n:number)=>Number.isFinite(n)&&n>0?Math.round(n):0;

export function metricaComprension(camino:"local"|"ia",plan:readonly {dudas:readonly Duda[]}[],ms:number):MetricaComprension{
  const dudas:Record<Duda,number>={persona:0,ambito:0,fecha:0,hora:0};
  for(const e of plan)for(const d of new Set(e.dudas))if(Object.hasOwn(dudas,d))dudas[d]++;
  return {camino,acciones:plan.length,dudas,ms:entero(ms)};
}

/** Una entrada por campo ajustado, en el orden fijo de CAMPOS_AJUSTE; lo desconocido se descarta. */
export function metricasAjuste(campos:readonly string[],aprendido:boolean):{campo:CampoAjuste;aprendido:boolean}[]{
  return CAMPOS_AJUSTE.filter(c=>campos.includes(c)).map(campo=>({campo,aprendido:campo==="ambito_id"&&aprendido}));
}

export function metricaRevisar(motivo:MotivoRevision|"ajustes"):{motivo:MotivoRevision|"ajustes"}{return {motivo};}

/** Un registro que nunca rompe la acción que lo llama. */
export function registrar(nombre:"comprension"|"comprension_ajuste"|"comprension_revisar",dato:object){
  try{console.info(nombre,JSON.stringify(dato));}catch{/* una métrica no puede impedir guardar */}
}
