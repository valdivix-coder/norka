// Only run with the authorized activation commit and a fresh verified quota.
import {test,expect} from "vitest";
import {readFileSync,mkdirSync,writeFileSync,renameSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {ACTIVACION,validarActivacion,type ActivacionConteo} from "./activacion-conteo-a1";
import {crearTransporteConteo,ejecutarConteo,prepararPlanConteo} from "./conteo-a1";
import {hashR1} from "./preparar";
const git=(...args:string[])=>execFileSync("git",args,{encoding:"utf8"}).trim();
const path="/tmp/conteo-r1-a1-real/";
test("R1-A1: exclusivamente countTokens, activación de uso único",async()=>{
 const m=JSON.parse(readFileSync(ACTIVACION,"utf8")) as ActivacionConteo;
 const parent=git("rev-parse","HEAD^");
 let existia=false;try{git("cat-file","-e",parent+":"+ACTIVACION);existia=true;}catch{/* no activación previa */}
 const p=await prepararPlanConteo();
 validarActivacion(m,{ref:process.env.GITHUB_REF,intento:process.env.GITHUB_RUN_ATTEMPT,parent,diff:git("diff","--name-only",parent,"HEAD").split("\n"),existia,hashManifiesto:p.hashManifiesto,ahora:Date.now()});
 const clave=process.env.GEMINI_API_KEY;if(!clave)throw Error("CLAVE_AUSENTE");
 mkdirSync(path,{recursive:true});writeFileSync(path+"inicio.json",JSON.stringify({revision:git("rev-parse","HEAD"),run:process.env.GITHUB_RUN_ID,autorizacion:m.autorizacion,manifiesto:p.hashManifiesto,generaciones:0})+"\n",{flag:"wx"});
 const transporte=await crearTransporteConteo({clave,cuota:m.cuota,ahora:Date.now,solicitar:async(url,init)=>{
  const r=await fetch(url,init),text=await r.text();
  if(text.includes(clave))return new Response("RESPUESTA_REDACTADA_POR_SECRETO",{status:502});
  return new Response(text,{status:r.status});
 }});
 const e=await ejecutarConteo({autorizacion:m.autorizacion,cuota:m.cuota,ahora:Date.now,esperar:ms=>new Promise(r=>setTimeout(r,ms)),transporte,guardar:s=>{
  writeFileSync(path+"resultado.json.tmp",JSON.stringify({...s,revision:git("rev-parse","HEAD"),hashManifiesto:p.hashManifiesto,f14:p.f14,controlesV6:p.historicos,cuota:m.cuota},null,2)+"\n");
  renameSync(path+"resultado.json.tmp",path+"resultado.json");
 }});
 console.log("CONTEO_R1_A1",JSON.stringify({solicitudes:e.solicitudes,validas:e.validas,parada:e.parada,resumen:e.resumen,generaciones:e.generaciones}));
 expect(e.parada).toBeNull();expect(e.validas).toBe(100);expect(e.generaciones).toBe(0);expect(e.resumen?.puerta).toBe(true);
},2400000);
