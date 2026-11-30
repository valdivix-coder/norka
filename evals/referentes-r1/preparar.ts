// Preparación pura del experimento R1. No tiene transporte ni acceso a credenciales.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {construirOffline} from "../auditoria-v784-generativa/constructor";
import {prepararDesarrollo77} from "../preparar-desarrollo-v7-7";
import {prepararConteo} from "../v784-estructural/preparar";
export const rutaR1="docs/inteligencia/referentes-r1/";
export const hashR1=(s:string|Buffer)=>createHash("sha256").update(s).digest("hex");
export type CasoR1={id:string;par:string;tema:string;texto:string;personaEsperada:string|null;personaBaseEsperada:string;objetoDirecto:string;referenteNecesario:string;titulosFieles:string[];mutacionesAdjudicadas:{titulo:string;clase:string}[];alcanceEtiqueta:string};
type Contexto=Parameters<typeof construirOffline>[0];
export function cargarR1(){
 const bytes=readFileSync(rutaR1+"CONTRASTES.json"),sello=JSON.parse(readFileSync(rutaR1+"SELLO-CONTRASTES.json","utf8"));
 if(hashR1(bytes)!==sello.sha256)throw Error("CONTRASTES_R1_ALTERADOS");
 const corpus=JSON.parse(bytes.toString("utf8")) as {contexto:Contexto;casos:CasoR1[]};
 const revision=JSON.parse(readFileSync(rutaR1+"REVISION-ETIQUETAS.json","utf8")) as {sha256Fuente:string;ajustes:Record<string,{personaBaseEsperada:string}>};
 if(revision.sha256Fuente!==sello.sha256)throw Error("REVISION_R1_NO_COMPARABLE");
 const casos=corpus.casos.map(c=>({...c,...revision.ajustes[c.id]}));
 if(casos.length!==24||new Set(casos.map(c=>c.id)).size!==24)throw Error("CORPUS_R1_INVALIDO");
 const base=readFileSync("docs/inteligencia/auditoria-v784-generativa/CANDIDATA-PROMPT.txt","utf8"),candidata=readFileSync(rutaR1+"CANDIDATA-R1.txt","utf8");
 const m=JSON.parse(readFileSync(rutaR1+"MANIFIESTO-R1.json","utf8"));
 if(hashR1(base)!==m.baseSha256||hashR1(candidata)!==m.sha256||candidata.length!==m.caracteresR1JS||candidata.length>9864||m.activa!==false)throw Error("CANDIDATA_R1_INVALIDA");
 return {contexto:corpus.contexto,casos,base,candidata};
}
export function prepararCuerposR1(){
 const {contexto,casos,base,candidata}=cargarR1();
 return casos.flatMap(c=>["estructural","r1"].map(brazo=>{
  const cuerpo=construirOffline(contexto,c.texto,brazo==="estructural"?base:candidata),serializado=JSON.stringify(cuerpo);
  return {id:c.id,brazo,cuerpo,sha256:hashR1(serializado)};
 }));
}
export function prepararF14R1(){
 const {base,candidata}=cargarR1(),f=prepararDesarrollo77().entradas.find(x=>x.id==="F14")!;
 return ["estructural","r1"].map(brazo=>{
  const cuerpo=construirOffline(f.corpus,f.corpus.casos[0].texto,brazo==="estructural"?base:candidata);
  return {id:"F14",conocido:true,brazo,cuerpo,sha256:hashR1(JSON.stringify(cuerpo))};
 });
}
export async function prepararCostoHistoricoR1(){
 const {candidata}=cargarR1(),previos=await prepararConteo();
 return previos.map(p=>{
  const cuerpo=JSON.parse(p.cuerpo) as ReturnType<typeof construirOffline>;
  cuerpo.systemInstruction.parts[0].text=candidata+"\nDevuelve {descartes,elementos}.";
  return {id:p.id,brazo:"r1",cuerpo,sha256:hashR1(JSON.stringify(cuerpo)),controlV6Sha256:p.controlSha256,controlV6Tokens:p.controlTokens};
 });
}
