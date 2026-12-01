import {test,expect} from "vitest";
import {readFileSync,mkdirSync,writeFileSync,renameSync,readdirSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {ejecutarD2} from "../r3-3-offline/d2-ejecutor";
import {hashR2} from "../referentes-r2/preparar-r2";
import {ACTIVACION,planReal,validarAct,transporteD2,type Act} from "./transporte-real";
const git=(...args:string[])=>execFileSync("git",args,{encoding:"utf8",stdio:["ignore","pipe","ignore"]}).trim();
const dir="/tmp/d2-real/";
test("R3-D2-160: único diagnóstico real, sin reintentos",async()=>{
 const a=JSON.parse(readFileSync(ACTIVACION,"utf8")) as Act,parent=git("rev-parse","HEAD^"),revision=git("rev-parse","HEAD");
 let existia=false;try{git("cat-file","-e",parent+":"+ACTIVACION);existia=true;}catch{/* first activation */}
 validarAct(a,{ref:process.env.GITHUB_REF??"",attempt:process.env.GITHUB_RUN_ATTEMPT??"",parent,diff:git("diff","--name-only",parent,"HEAD").split("\n"),existia});
 const frozen=JSON.parse(readFileSync("docs/inteligencia/referentes-r2/diagnostico-real/e4/r3-3/CONGELACION-D2.json","utf8"));
 for(const [p,h] of Object.entries(frozen.blobs))if(git("hash-object",p)!==h)throw Error("R33_ALTERADO");
 const clave=process.env.GEMINI_API_KEY;if(!clave)throw Error("CLAVE_AUSENTE");
 const bytes=readFileSync(process.env.D2_ADAPTADO_FILE??"");
 const plan=planReal(bytes),transporte=transporteD2({clave,slots:plan.slots,solicitar:fetch}),run=process.env.GITHUB_RUN_ID;
 mkdirSync(dir,{recursive:true});
 writeFileSync(dir+"inicio.json",JSON.stringify({revision,run,planSha256:plan.planSha256,commitCongelacion:parent,modelo:a.modelo,autorizacion:a.frase,solicitudesMax:160,reintentos:0,countTokens:0,presupuestoAdicional:0,politica:a.politica,saldo:"NO MEDIDO"})+"\n",{flag:"wx"});
 const atomic=(path:string,v:unknown)=>{const t=JSON.stringify(v,null,2)+"\n";if(t.includes(clave)||/AIza[0-9A-Za-z_-]{35}/.test(t))throw Error("SOSPECHA_EXPOSICION_CLAVE");writeFileSync(dir+path+".tmp",t);renameSync(dir+path+".tmp",dir+path);};
 const terminadas=new Set<number>();
 const res=await ejecutarD2({activacion:a,congelacionVerificada:parent,plan,transporte,ahora:Date.now,esperar:ms=>new Promise(r=>setTimeout(r,ms)),guardar:s=>{
  atomic("checkpoint.json",{...s,revision,run,planSha256:plan.planSha256});
  for(const f of s.intentos.filter(x=>x.estado!=="iniciado"))if(!terminadas.has(f.posicion)){
   terminadas.add(f.posicion);atomic("posicion-"+String(f.posicion).padStart(3,"0")+".json",f);
   console.log("D2_POSICION",JSON.stringify({posicion:f.posicion,estado:f.estado,http:f.http,ms:f.ms,solicitudes:s.solicitudes,parada:s.parada}));
  }
 }});
 const validas=res.intentos.filter(x=>x.estado==="valida").length;
 const resumen={solicitudes:res.solicitudes,validas,parada:res.parada,reintentos:0,countTokens:0,planSha256:plan.planSha256,revision,run,porBrazo:Object.fromEntries(["estructural","r2b"].map(b=>[b,res.intentos.filter(x=>x.brazo===b&&x.estado==="valida").length]))};
 atomic("resumen.json",resumen);atomic("manifiesto.json",Object.fromEntries(readdirSync(dir).filter(p=>p.endsWith(".json")).map(p=>[p,hashR2(readFileSync(dir+p))])));
 console.log("D2_FIN",JSON.stringify(resumen));expect(res.parada).toBeNull();expect(validas).toBe(160);
},6000000);
