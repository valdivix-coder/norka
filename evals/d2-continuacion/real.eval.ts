import {test,expect} from "vitest";
import {readFileSync,mkdirSync,writeFileSync,renameSync,readdirSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {hashR2} from "../referentes-r2/preparar-r2";
import {planReal} from "../d2-adaptador/transporte-real";
import {continuar} from "./continuar";
import {ACTIVACION,ORIGINAL,validarActivacion,transporte,unir,intentoSinClave,type Act} from "./runtime";
const git=(...args:string[])=>execFileSync("git",args,{encoding:"utf8",stdio:["ignore","pipe","ignore"]}).trim();
const root="docs/inteligencia/referentes-r2/d2/adaptador/",dir="/tmp/d2-continuacion/";
test("D2 continuación única autorizada",async()=>{
 const a=JSON.parse(readFileSync(ACTIVACION,"utf8")) as Act,parent=git("rev-parse","HEAD^"),revision=git("rev-parse","HEAD");
 let existia=false;try{git("cat-file","-e",parent+":"+ACTIVACION);existia=true;}catch{/* única activación */}
 validarActivacion(a,{ref:process.env.GITHUB_REF??"",attempt:process.env.GITHUB_RUN_ATTEMPT??"",parent,diff:git("diff","--name-only",parent,"HEAD").split("\n"),existia});
 const frozen=JSON.parse(readFileSync("docs/inteligencia/referentes-r2/diagnostico-real/e4/r3-3/CONGELACION-D2.json","utf8"));
 for(const [p,h] of Object.entries(frozen.blobs))if(git("hash-object",p)!==h)throw Error("R33_ALTERADO");
 const bytes=execFileSync("unzip",["-p",root+"originales/15446160773.zip","checkpoint.json"],{maxBuffer:4*1024*1024});
 if(hashR2(bytes)!==ORIGINAL)throw Error("ORIGINAL_ALTERADO");
 const original=JSON.parse(bytes.toString("utf8")).intentos,horas=JSON.parse(readFileSync(root+"HORAS-ORIGINAL-D2.json","utf8")).posiciones;
 const clave=process.env.GEMINI_API_KEY;if(!clave)throw Error("CLAVE_AUSENTE");
 const plan=planReal(readFileSync(process.env.D2_ADAPTADO_FILE??"")),t=transporte({clave,slots:plan.slots,solicitar:fetch});
 mkdirSync(dir,{recursive:true});
 writeFileSync(dir+"inicio.json",JSON.stringify({revision,run:process.env.GITHUB_RUN_ID,commitCongelacion:parent,planSha256:plan.planSha256,checkpointOriginalSha256:ORIGINAL,desde:31,hasta:160,modelo:a.modelo,maxSolicitudesAdicionales:138,maxSolicitudesAcumuladas:169,reintentosMax:8,countTokens:0,freeTier:true,saldo:"NO MEDIDO"})+"\n",{flag:"wx"});
 const atomic=(p:string,v:unknown)=>{const s=JSON.stringify(v,null,2)+"\n";if(s.includes(clave)||/AIza[0-9A-Za-z_-]{35}/.test(s))throw Error("SOSPECHA_EXPOSICION_CLAVE");writeFileSync(dir+p+".tmp",s);renameSync(dir+p+".tmp",dir+p);};
 const ya=new Set<string>();
 const e=await continuar({plan,horaUltimo503:Date.parse(horas[30].finLog),transporte:t,ahora:Date.now,esperar:ms=>new Promise(r=>setTimeout(r,ms)),guardar:s=>{
  atomic("checkpoint-continuacion.json",s);
  for(const f of s.intentos.filter(x=>x.fin!==null)){const key=f.posicion+"-"+f.numeroEnPosicion;if(!ya.has(key)){ya.add(key);atomic("intento-"+key+".json",f);console.log("D2_CONT_POSICION",JSON.stringify(intentoSinClave(f)));}}
 }});
 const combinado=unir(original,horas,e,plan.slots);
 atomic("checkpoint-combinado.json",combinado);atomic("resumen.json",combinado.resumen);
 atomic("manifiesto.json",Object.fromEntries(readdirSync(dir).filter(p=>p.endsWith(".json")).map(p=>[p,hashR2(readFileSync(dir+p))])));
 console.log("D2_CONT_FIN",JSON.stringify(combinado.resumen));
 expect(e.parada).toBeNull();expect(combinado.resumen.validas).toBe(160);
},6500000);
