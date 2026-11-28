// Supplemental diagnostic; preserve legacy official metrics and denominators.
import {tituloCompatible,medirAcciones77} from "./metricas-acciones-v7-7";
import type {Interpretacion} from "../src/core/contracts/interpretacion";
import {canonSem78} from "../src/core/usecases/semantica-captura-v7-8";
import {hayCondicion782} from "../src/core/usecases/semantica-captura-v7-8-2";
const normal=(s:string)=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
export function invariantes782(titulo:string){
 const t=normal(titulo),montos:number[]=[],cantidades:string[]=[];
 const resto=t.replace(/(?:\$\s*(\d{1,3}(?:\.\d{3})+|\d+)|(\d+(?:[.,]\d+)?)\s*(lucas?|pesos?))/g,(_,a:string|undefined,b:string|undefined,u:string|undefined)=>{
  montos.push(a?Number(a.replace(/\./g,"")):Number((b??"").replace(",","."))*(u?.startsWith("luca")?1000:1));return " ";
 });
 for(const m of resto.matchAll(/\b\d+(?:[.,]\d+)?\b/g))cantidades.push(m[0].replace(",","."));
 const polaridad=/\b(?:no|ni|tampoco|nunca)\b/.test(t)&&!/\bno (?:olvidar|olvides|he|hemos)\b/.test(t)?"negada":"afirmativa";
 const condicion=hayCondicion782(titulo)?canonSem78(titulo).match(/\b(?:si|en caso de que|siempre que|a menos que|con tal de que)\b.*$/)?.[0]??"indeterminada":null;
 return {polaridad,montos:montos.sort((a,b)=>a-b),condicion,cantidad:cantidades.sort()};
}
export function compararTitulo782(a:string,b:string){
 const x=invariantes782(a),y=invariantes782(b);
 const diferencias=(Object.keys(x) as (keyof typeof x)[]).filter(k=>JSON.stringify(x[k])!==JSON.stringify(y[k]));
 return {compatible:tituloCompatible(a,b)&&diferencias.length===0,diferencias};
}
export function medirInvariantes782(a:Interpretacion,e:Interpretacion){
 const m=medirAcciones77(a,e),detalles=m.pares.map(p=>({indice:p.actual,esperado:p.esperado,...compararTitulo782(a.elementos[p.actual].titulo,e.elementos[p.esperado].titulo)}));
 const campos=["polaridad","montos","condicion","cantidad"] as const;
 return {pares:detalles.length,sinPar:m.sinPar,omitidas:m.omitidas,campos:Object.fromEntries(campos.map(k=>[k,{evaluados:detalles.length,discrepantes:detalles.filter(d=>d.diferencias.includes(k)).length}])),detalles};
}
