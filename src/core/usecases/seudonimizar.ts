// Laboratorio de Remo · L-1. Seudonimización en el servidor: ningún nombre del catálogo familiar sale hacia el
// proveedor. Cada nombre se cambia por un nombre inventado y neutro, que conserva la naturalidad de la frase
// («la madrina de Noa»), y se restaura en la respuesta. Solo protege nombres del catálogo: otros nombres reales
// escritos en la frase no se detectan (límite declarado en el tutorial del laboratorio).
const RESERVA=["Noa","Ariel","Dani","Sami","Cris","Pau","Fran","Robin","Andy","Alex","Gabi","Nico","Maxi","Ale","Lu","Jess","Mika","Uli","Tati","Coni"];
const canon=(s:string)=>s.normalize("NFD").replace(/\p{Mn}/gu,"").toLowerCase();
const esc=(s:string)=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
const VARIANTES:Record<string,string>={a:"aáàäâ",e:"eéèëê",i:"iíìïî",o:"oóòöô",u:"uúùüû",n:"nñ"};
function patron(nombre:string){
 const cuerpo=[...canon(nombre)].map(c=>VARIANTES[c]?"["+VARIANTES[c]+"]":c===" "?"\\s+":esc(c)).join("");
 return new RegExp("(?<![\\p{L}\\p{N}])"+cuerpo+"(?![\\p{L}\\p{N}])","giu");
}
export type Seudonimos={pares:readonly (readonly [real:string,clave:string])[]};
export const NO_PERSONAS=new Set(["el hogar"]);

export function crearSeudonimos(nombres:readonly string[],textos:readonly string[]):Seudonimos{
 const reales=[...new Set(nombres.map(n=>n.trim()).filter(n=>n&&!NO_PERSONAS.has(canon(n))))];
 const ocupadas=new Set([...reales.map(canon),...textos.flatMap(t=>canon(t).split(/[^\p{L}\p{N}]+/u))]);
 const libres=RESERVA.filter(c=>!ocupadas.has(canon(c)));
 const pares=reales.map((real,i)=>[real,libres[i]??("Persona "+(i+1))] as const);
 return {pares};
}
// Reemplaza los nombres reales por sus claves. Los nombres largos primero («María José» antes que «María»).
export function ocultar(texto:string,s:Seudonimos):string{
 return [...s.pares].sort((a,b)=>b[0].length-a[0].length).reduce((t,[real,clave])=>t.replace(patron(real),clave),texto);
}
// Restaura en profundidad: todas las cadenas de un objeto o arreglo.
export function restaurar<T>(valor:T,s:Seudonimos):T{
 const r=(v:unknown):unknown=>typeof v==="string"?s.pares.reduce((t,[real,clave])=>t.replace(new RegExp("(?<![\\p{L}\\p{N}])"+esc(clave)+"(?![\\p{L}\\p{N}])","gu"),real),v)
  :Array.isArray(v)?v.map(r):v&&typeof v==="object"?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,r(x)])):v;
 return r(valor) as T;
}
