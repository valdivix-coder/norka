// V8-8 · Modo examen de comprensión. Las respuestas las eligen personas desde cero: aquí no hay ninguna IA
// ni motor que proponga nada. Solo valida que lo elegido sea coherente y de la familia.
import type {OpcionAmbito,OpcionIntegrante,OpcionPersona} from "./comprension";

export const CUPOS_EXAMEN = {diaria:20,voz:15,coordinacion:15} as const;
export type GrupoExamen = keyof typeof CUPOS_EXAMEN;
export const GRUPOS_EXAMEN = Object.keys(CUPOS_EXAMEN) as GrupoExamen[];
export const TOTAL_EXAMEN = 50;
/** Más de 40 propias dejarían a la otra persona con menos de 10, el mínimo que la 0025 exige para sellar. */
export const TOPE_PROPIO_EXAMEN = 40;
export const INTENCIONES_EXAMEN = ["crear","proponer","consultar","hecho","cambiar","nota","indeterminada"] as const;
export type IntencionExamen = typeof INTENCIONES_EXAMEN[number];
export const TIPOS_EXAMEN = ["tarea","responsabilidad","propuesta","nota"] as const;
export type TipoExamen = typeof TIPOS_EXAMEN[number];
export const LARGO_MAXIMO_EXAMEN = 600;
export const MAX_ACCIONES_EXAMEN = 3;

export type AccionExamen = {tipo:TipoExamen;persona_a_cargo_id:string|null;ejecutor_id:string|null;ambito_id:string|null;plazo_fecha:string|null;plazo_hora:string|null};
export type FraseExamen = {grupo:GrupoExamen;intencion:IntencionExamen;texto:string;elementos:AccionExamen[]};
export type ConteoExamen = Record<GrupoExamen,number>;
export type CatalogoExamen = {autorId:string;personas:Pick<OpcionPersona,"id">[];integrantes:Pick<OpcionIntegrante,"id">[];ambitos:Pick<OpcionAmbito,"id"|"nombre_base">[]};
export type ErrorFrase = "texto"|"grupo"|"intencion"|"acciones"|"tipo"|"persona"|"quien"|"ambito"|"fecha"|"hora"|"nota"|"propuesta";

const objeto=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==="object"&&!Array.isArray(v);
const CLAVES=["tipo","persona_a_cargo_id","ejecutor_id","ambito_id","plazo_fecha","plazo_hora"];
const idONulo=(v:unknown,ids:Set<string>)=>v===null||typeof v==="string"&&ids.has(v);
export const fechaValida=(v:string)=>{
  if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;
  const d=new Date(v+"T12:00:00Z");return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===v;
};
export const horaValida=(v:string)=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v);

/** Valida lo que llega del navegador contra el catálogo de la familia. Devuelve la frase limpia o el primer problema. */
export function validarFraseExamen(dato:unknown,cat:CatalogoExamen):{ok:true;frase:FraseExamen}|{ok:false;error:ErrorFrase}{
  if(!objeto(dato))return {ok:false,error:"texto"};
  const texto=typeof dato.texto==="string"?dato.texto.trim().replace(/\s+/g," "):"";
  if(!texto||texto.length>LARGO_MAXIMO_EXAMEN)return {ok:false,error:"texto"};
  if(typeof dato.grupo!=="string"||!(GRUPOS_EXAMEN as string[]).includes(dato.grupo))return {ok:false,error:"grupo"};
  if(typeof dato.intencion!=="string"||!(INTENCIONES_EXAMEN as readonly string[]).includes(dato.intencion))return {ok:false,error:"intencion"};
  if(!Array.isArray(dato.elementos)||dato.elementos.length<1||dato.elementos.length>MAX_ACCIONES_EXAMEN)return {ok:false,error:"acciones"};
  const personas=new Set(cat.personas.map(p=>p.id)),integrantes=new Set(cat.integrantes.map(i=>i.id));
  const ambitos=new Set(cat.ambitos.filter(a=>a.nombre_base!==null).map(a=>a.id));
  const elementos:AccionExamen[]=[];
  for(const e of dato.elementos){
    if(!objeto(e)||Object.keys(e).some(k=>!CLAVES.includes(k)))return {ok:false,error:"acciones"};
    const v=(k:string)=>e[k]===undefined||e[k]===""?null:e[k];
    const tipo=v("tipo"),persona=v("persona_a_cargo_id"),quien=v("ejecutor_id"),ambito=v("ambito_id"),fecha=v("plazo_fecha"),hora=v("plazo_hora");
    if(typeof tipo!=="string"||!(TIPOS_EXAMEN as readonly string[]).includes(tipo))return {ok:false,error:"tipo"};
    if(!idONulo(persona,personas))return {ok:false,error:"persona"};
    if(!idONulo(quien,integrantes))return {ok:false,error:"quien"};
    if(!idONulo(ambito,ambitos))return {ok:false,error:"ambito"};
    if(fecha!==null&&(typeof fecha!=="string"||!fechaValida(fecha)))return {ok:false,error:"fecha"};
    if(hora!==null&&(typeof hora!=="string"||!horaValida(hora)))return {ok:false,error:"hora"};
    if(tipo==="nota"&&(persona!==null||quien!==null||ambito!==null))return {ok:false,error:"nota"};
    if(tipo==="propuesta"&&quien===cat.autorId)return {ok:false,error:"propuesta"};
    elementos.push({tipo:tipo as TipoExamen,persona_a_cargo_id:persona as string|null,ejecutor_id:quien as string|null,ambito_id:ambito as string|null,plazo_fecha:fecha as string|null,plazo_hora:hora as string|null});
  }
  return {ok:true,frase:{grupo:dato.grupo as GrupoExamen,intencion:dato.intencion as IntencionExamen,texto,elementos}};
}

export const totalExamen=(c:ConteoExamen)=>GRUPOS_EXAMEN.reduce((n,g)=>n+Math.min(c[g],CUPOS_EXAMEN[g]),0);
export const grupoCompleto=(c:ConteoExamen,g:GrupoExamen)=>c[g]>=CUPOS_EXAMEN[g];
/** El primer grupo que todavía tiene espacio, para dejarlo elegido; null si el examen está completo. */
export const grupoSugerido=(c:ConteoExamen):GrupoExamen|null=>GRUPOS_EXAMEN.find(g=>!grupoCompleto(c,g))??null;

// Reparto entre las dos personas adultas: 25 y 25. Es una guía de la pantalla; la base solo exige 10 por persona al sellar.
export const conteoPropio=(propias:readonly {grupo:GrupoExamen}[]):ConteoExamen=>
  propias.reduce<ConteoExamen>((c,p)=>({...c,[p.grupo]:c[p.grupo]+1}),{diaria:0,voz:0,coordinacion:0});
/**
 * Cuánto le toca a quien mira, de un cupo de los dos: la mitad. Si la otra persona ya escribió más que su mitad, lo que queda;
 * si quien mira ya escribió más, lo que lleva. Con cupo impar y todo abierto puede ser una u otra mitad: [7,8].
 */
export function parteExamen(mias:number,otras:number,cupo:number):readonly [number,number]{
  const mayor=Math.ceil(cupo/2),menor=Math.floor(cupo/2);
  if(otras>=mayor)return [cupo-otras,cupo-otras];
  if(mias>=mayor)return [mias,mias];
  return [menor,mayor];
}
export type RepartoExamen={mias:number;otras:number;miParte:number;suParte:number;listo:boolean};
export function repartoExamen(c:ConteoExamen,propio:ConteoExamen):RepartoExamen{
  const mias=totalExamen(propio),otras=Math.max(0,totalExamen(c)-mias);
  const miParte=parteExamen(mias,otras,TOTAL_EXAMEN)[1];
  return {mias,otras,miParte,suParte:TOTAL_EXAMEN-miParte,listo:mias>=miParte};
}
/** Ya escribió su parte de ese grupo: conviene pasar a otro y dejar el espacio. */
export const miGrupoListo=(c:ConteoExamen,propio:ConteoExamen,g:GrupoExamen)=>propio[g]>=parteExamen(propio[g],c[g]-propio[g],CUPOS_EXAMEN[g])[1];
/** Primero un grupo donde falta su parte; si no hay, cualquiera con espacio. */
export const miGrupoSugerido=(c:ConteoExamen,propio:ConteoExamen):GrupoExamen|null=>
  GRUPOS_EXAMEN.find(g=>!grupoCompleto(c,g)&&!miGrupoListo(c,propio,g))??grupoSugerido(c);
