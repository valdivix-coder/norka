import {medirAcciones77,tituloCompatible} from "./metricas-acciones-v7-7";
import type {Interpretacion} from "../src/core/contracts/interpretacion";
import {canon,literalCondicion783,autonomo783,recuerdo783} from "../src/core/usecases/analizador-v7-8-3";
const numeros:Record<string,string>={uno:"1",una:"1",dos:"2",tres:"3",cuatro:"4",cinco:"5",seis:"6",siete:"7",ocho:"8",nueve:"9",diez:"10",once:"11",doce:"12",trece:"13",catorce:"14",quince:"15",veinte:"20",treinta:"30",cuarenta:"40",cincuenta:"50"};
function normal(s:string){
 return s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
}
function invariantes(titulo:string){
 let s=normal(titulo);
 const montos:number[]=[],cantidad:string[]=[];
 const financiero=/\b(?:pagar|transferir|abonar|costar|gastar|cobrar)\b/.test(s);
 s=s.replace(/\b(?:uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|veinte|treinta|cuarenta|cincuenta)\b/g,x=>numeros[x]??x);
 s=s.replace(/(?:\$\s*)?(\d+(?:[.,]\d+)?)\s*(lucas?|mil|pesos?)/g,(_,a:string,b:string)=>{montos.push(Number(a.replace(",","."))*(b==="mil"||b.startsWith("luca")?1000:1));return " monto ";});
 s=s.replace(/\$\s*(\d{1,3}(?:\.\d{3})+|\d+)|\b(\d{1,3}(?:\.\d{3})+)\b/g,(m,a:string|undefined,b:string|undefined)=>{
  if(!a&&!financiero)return m;
  montos.push(Number((a??b??"").replace(/\./g,"")));return " monto ";
 });
 s=s.replace(/\b\d+(?:[.,]\d+)?\b/g,m=>{cantidad.push(m.replace(",","."));return " cantidad ";});
 const polaridad=!recuerdo783(titulo)&&/\b(?:no|ni|tampoco|nunca|jamas)\b/.test(normal(titulo))?"negada":"afirmativa";
 const condicion=literalCondicion783(titulo);
 const beneficiario=[...normal(titulo).matchAll(/\b(?:para|a|al|de)\s+(?:el |la )?([\p{L}]+(?:\s+[\p{L}]+)?)/gu)].filter(m=>/\p{Lu}/u.test(titulo.slice(m.index??0,(m.index??0)+m[0].length))).map(m=>canon(m[1])).sort();
 const base=s.replace(/\b(?:que\s+)?no\s+(?:(?:se|me|te|nos|le|les)\s+){0,3}olvid\w*\b/g," ").replace(/\bsin falta\b/g," ").trim();
 return {polaridad,montos:montos.sort((a,b)=>a-b),cantidad:cantidad.sort(),condicion,beneficiario,autonomia:autonomo783(titulo),base:canon(base)};
}
export function compararTitulo783(a:string,b:string){
 const x=invariantes(a),y=invariantes(b);
 const campos=["polaridad","montos","cantidad","condicion","beneficiario","autonomia"] as const;
 const diferencias=campos.filter(k=>JSON.stringify(x[k])!==JSON.stringify(y[k]));
 return {compatible:diferencias.length===0&&(x.base===y.base||tituloCompatible(x.base,y.base)),diferencias};
}
export function medirInvariantes783(a:Interpretacion,e:Interpretacion){
 const m=medirAcciones77(a,e),detalles=m.pares.map(p=>({indice:p.actual,esperado:p.esperado,...compararTitulo783(a.elementos[p.actual].titulo,e.elementos[p.esperado].titulo)}));
 const campos=["polaridad","montos","condicion","cantidad","beneficiario","autonomia"] as const;
 return {pares:detalles.length,sinPar:m.sinPar,omitidas:m.omitidas,campos:Object.fromEntries(campos.map(k=>[k,{evaluados:detalles.length,discrepantes:detalles.filter(d=>d.diferencias.includes(k)).length}])),detalles};
}
