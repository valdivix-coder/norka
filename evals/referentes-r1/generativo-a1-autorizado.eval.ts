import {test,expect} from "vitest";
import {readFileSync,mkdirSync,writeFileSync,renameSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {prepararGenerativa,validarActivacionGen,validarHistorial,ejecutarPosicion,crearTransporteGen,ACTIVACIONES,type Activacion} from "./generativo-a1";
const git=(...args:string[])=>execFileSync("git",args,{encoding:"utf8"}).trim();
test("posición generativa real única, revisión obligatoria",async()=>{
 const parent=git("rev-parse","HEAD^"),diff=git("diff","--name-only",parent,"HEAD").split("\n");
 if(diff.length!==1||!/^evals\/referentes-r1\/activaciones-generativas\/\d{3}\.json$/.test(diff[0]))throw Error("COMMIT_NO_AUTORIZADO");
 const file=diff[0],m=JSON.parse(readFileSync(file,"utf8")) as Activacion,p=await prepararGenerativa(),slot=p.slots[m.posicion-1];
 if(!slot||!file.startsWith(ACTIVACIONES))throw Error("POSICION_INVALIDA");
 let existia=false;try{git("cat-file","-e",parent+":"+file);existia=true;}catch{/* nuevo archivo */}
 validarActivacionGen(m,{ref:process.env.GITHUB_REF,intento:process.env.GITHUB_RUN_ATTEMPT,parent,diff,existia,hashPlan:p.hashPlan},slot);
 const previos=validarHistorial(p.slots,m.posicion);
 const clave=process.env.GEMINI_API_KEY;if(!clave)throw Error("CLAVE_AUSENTE");
 const dir="/tmp/r1-a1-generativo/";mkdirSync(dir,{recursive:true});
 writeFileSync(dir+"inicio.json",JSON.stringify({revision:git("rev-parse","HEAD"),run:process.env.GITHUB_RUN_ID,posicion:slot.posicion,sha256:slot.sha256,previos})+"\n",{flag:"wx"});
 const transporte=crearTransporteGen({clave,slot,solicitar:async(url,init)=>{const r=await fetch(url,init),body=await r.text();if(body.includes(clave))return new Response("RESPUESTA_REDACTADA",{status:502});return new Response(body,{status:r.status});}});
 const r=await ejecutarPosicion({slot,previos,autorizacion:m.autorizacion,esperar:ms=>new Promise(res=>setTimeout(res,ms)),ahora:Date.now,transporte,guardar:e=>{writeFileSync(dir+"resultado.json.tmp",JSON.stringify(e,null,2)+"\n");renameSync(dir+"resultado.json.tmp",dir+"resultado.json");}});
 console.log("R1_A1_GENERATIVO",JSON.stringify({posicion:r.posicion,id:r.id,brazo:r.brazo,solicitudes:r.solicitudesAcumuladas,valida:r.valida,parada:r.parada,intentos:r.intentos.map(a=>({numero:a.numero,http:a.http,ms:a.ms,resultado:a.resultado,shaRespuesta:a.shaRespuesta,tokensEntrada:a.tokensEntrada,tokensSalida:a.tokensSalida,tokensRazonamiento:a.tokensRazonamiento,tokensTotal:a.tokensTotal,modeloRespuesta:a.modeloRespuesta,finishReason:a.finishReason})),bruta:r.bruta,alertas:r.inspeccion?.alertas??null,focal:r.inspeccion&&"focal" in r.inspeccion?r.inspeccion.focal:null}));
 expect(r.valida).toBe(true);expect(r.parada).toBe("REVISION_POR_POSICION");
},180000);
