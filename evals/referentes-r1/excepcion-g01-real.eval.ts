import {test,expect} from "vitest";
import {readFileSync,mkdirSync,writeFileSync,renameSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {prepararGenerativa,ejecutarPosicion,crearTransporteGen,AUTORIZACION_GEN} from "./generativo-a1";
import {PATH_EX,validarPermiso,verificarCheckpointEx,type Permiso} from "./excepcion-g01";
const git=(...args:string[])=>execFileSync("git",args,{encoding:"utf8"}).trim();
test("posición generativa real única, revisión obligatoria",async()=>{
 const parent=git("rev-parse","HEAD^"),diff=git("diff","--name-only",parent,"HEAD").split("\n");
 if(diff.length!==1||diff[0]!==PATH_EX)throw Error("COMMIT_NO_AUTORIZADO");
 const file=diff[0],m=JSON.parse(readFileSync(file,"utf8")) as Permiso,p=await prepararGenerativa(),slot=p.slots[3];
 let existia=false;try{git("cat-file","-e",parent+":"+file);existia=true;}catch{/* nuevo archivo */}
 validarPermiso(m,{ref:process.env.GITHUB_REF,intento:process.env.GITHUB_RUN_ATTEMPT,parent,diff,existia,hashPlan:p.hashPlan},slot);
 const previos=verificarCheckpointEx(p.slots);
 const clave=process.env.GEMINI_API_KEY;if(!clave)throw Error("CLAVE_AUSENTE");
 const dir="/tmp/r1-a1-excepcion/";mkdirSync(dir,{recursive:true});
 writeFileSync(dir+"inicio.json",JSON.stringify({revision:git("rev-parse","HEAD"),run:process.env.GITHUB_RUN_ID,posicion:slot.posicion,sha256:slot.sha256,previos})+"\n",{flag:"wx"});
 const transporte=crearTransporteGen({clave,slot,solicitar:async(url,init)=>{const r=await fetch(url,init),body=await r.text();if(body.includes(clave))return new Response("RESPUESTA_REDACTADA",{status:502});return new Response(body,{status:r.status});}});
 const r=await ejecutarPosicion({slot,previos,autorizacion:AUTORIZACION_GEN,esperar:ms=>new Promise(res=>setTimeout(res,ms)),ahora:Date.now,transporte,guardar:e=>{writeFileSync(dir+"resultado.json.tmp",JSON.stringify(e,null,2)+"\n");renameSync(dir+"resultado.json.tmp",dir+"resultado.json");}});
 console.log("R1_A1_GENERATIVO",JSON.stringify({posicion:r.posicion,id:r.id,brazo:r.brazo,solicitudes:r.solicitudesAcumuladas,valida:r.valida,parada:r.parada,intentos:r.intentos.map(a=>({numero:a.numero,http:a.http,ms:a.ms,resultado:a.resultado,shaRespuesta:a.shaRespuesta,tokensEntrada:a.tokensEntrada,tokensSalida:a.tokensSalida,tokensRazonamiento:a.tokensRazonamiento,tokensTotal:a.tokensTotal,modeloRespuesta:a.modeloRespuesta,finishReason:a.finishReason})),bruta:r.bruta,alertas:r.inspeccion?.alertas??null,focal:r.inspeccion&&"focal" in r.inspeccion?r.inspeccion.focal:null}));
 expect(r.posicion).toBe(4);expect(r.solicitudesAcumuladas).toBeLessThanOrEqual(5); // no semantic success is implied; no next slot
},180000);
