// Preparación pura R2: cuerpos, huellas y orden. Sin transporte, endpoint, claves ni escritura de producto.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {construirOffline} from "../auditoria-v784-generativa/constructor";
import {prepararConteo} from "../v784-estructural/preparar";
import {prepararDesarrollo77} from "../preparar-desarrollo-v7-7";
import {cargarR1} from "../referentes-r1/preparar";
import {ordenesBalanceados} from "../comparacion-v7-2";

export const RUTA_R2="docs/inteligencia/referentes-r2/";
export const SEMILLA_R2=20261130;
export const hashR2=(s:string|Buffer)=>createHash("sha256").update(s).digest("hex");
export type Brazo="estructural"|"r2b";
export type Contexto=Parameters<typeof construirOffline>[0];
type Lado={texto:string;titulosAncla:string[];persona:string|null|(string|null)[];base:string|string[];[k:string]:unknown};
export type Familia={id:string;fenomeno:string;a:Lado;b:Lado;negativos:{lado:"a"|"b";titulo?:string;clase:string;indice?:number;persona?:unknown}[]};
export type ControlesR2={ciego:false;contexto:Contexto;familias:Familia[]};

export function cargarR2(){
 const m=JSON.parse(readFileSync(RUTA_R2+"MANIFIESTO-R2.json","utf8")) as {recomendada:{sha256:string};base:{sha256:string};llamadas:Record<string,number>};
 const base=readFileSync("docs/inteligencia/auditoria-v784-generativa/CANDIDATA-PROMPT.txt","utf8");
 const b=readFileSync(RUTA_R2+"CANDIDATA-R2-RECOMENDADA.txt","utf8");
 if(hashR2(base)!==m.base.sha256||hashR2(b)!==m.recomendada.sha256||b.length>9864)throw Error("CANDIDATA_R2_INVALIDA");
 if(Object.values(m.llamadas).some(x=>x!==0))throw Error("MANIFIESTO_CON_LLAMADAS");
 const controles=JSON.parse(readFileSync(RUTA_R2+"auditoria/CONTROLES-METAMORFICOS-R2.json","utf8")) as ControlesR2;
 if(controles.ciego!==false||controles.familias.length!==20)throw Error("CONTROLES_INVALIDOS");
 return {base,b,controles,instruccion:(x:Brazo)=>x==="estructural"?base:b};
}

/** 52 cuerpos históricos con R2-B para la puerta de coste frente a V6 (no se envían). */
export async function prepararCostoHistoricoR2(){
 const {b}=cargarR2(),previos=await prepararConteo();
 return previos.map(p=>{
  const cuerpo=JSON.parse(p.cuerpo) as ReturnType<typeof construirOffline>;
  cuerpo.systemInstruction.parts[0].text=b+"\nDevuelve {descartes,elementos}.";
  return {id:p.id,brazo:"r2b" as const,sha256:hashR2(JSON.stringify(cuerpo)),cuerpo,controlV6Sha256:p.controlSha256,controlV6Tokens:p.controlTokens};
 });
}

export type SlotR2={posicion:number;par:string;fuente:"R1"|"F14"|"MF";id:string;lado:"a"|"b"|null;brazo:Brazo;sha256:string;conocido:true;body:string};

/** Diagnóstico de desarrollo (conocido, no ciego): 24 focales R1 + F14 + 40 controles, base vs R2-B. */
export function prepararDiagnosticoDesarrollo(){
 const {controles,instruccion}=cargarR2(),r1=cargarR1();
 type Par={par:string;fuente:SlotR2["fuente"];id:string;lado:"a"|"b"|null;cuerpo:(x:Brazo)=>ReturnType<typeof construirOffline>};
 const pares:Par[]=[
  ...r1.casos.map(c=>({par:c.id,fuente:"R1" as const,id:c.id,lado:null,cuerpo:(x:Brazo)=>construirOffline(r1.contexto,c.texto,instruccion(x))})),
  ...(()=>{const f=prepararDesarrollo77().entradas.find(x=>x.id==="F14")!;return [{par:"F14",fuente:"F14" as const,id:"F14",lado:null,cuerpo:(x:Brazo)=>construirOffline(f.corpus,f.corpus.casos[0].texto,instruccion(x))}];})(),
  ...controles.familias.flatMap(f=>(["a","b"] as const).map(l=>({par:f.id+l.toUpperCase(),fuente:"MF" as const,id:f.id,lado:l,cuerpo:(x:Brazo)=>construirOffline(controles.contexto,f[l].texto,instruccion(x))}))),
 ];
 // Orden de pares mezclado con semilla publicada; brazo inicial balanceado por par.
 const primeroBase=ordenesBalanceados(pares.length,SEMILLA_R2);
 const idx=pares.map((_,i)=>i);let s=SEMILLA_R2>>>0;
 const r=()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 for(let i=idx.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]];}
 const slots:SlotR2[]=[];
 for(const i of idx){
  const p=pares[i],brazos:Brazo[]=primeroBase[i]?["estructural","r2b"]:["r2b","estructural"];
  for(const brazo of brazos){const body=JSON.stringify(p.cuerpo(brazo));slots.push({posicion:slots.length+1,par:p.par,fuente:p.fuente,id:p.id,lado:p.lado,brazo,sha256:hashR2(body),conocido:true,body});}
 }
 if(slots.length!==130||new Set(slots.map(x=>x.sha256)).size!==130)throw Error("PLAN_R2_INVALIDO");
 return slots;
}
