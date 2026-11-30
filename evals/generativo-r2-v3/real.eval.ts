import {test,expect} from "vitest";
import {readFileSync,mkdirSync,writeFileSync,renameSync,readdirSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {hashR2} from "../referentes-r2/preparar-r2";
import {ACTIVACION,validarActivacion,crearTransporteContinuacion,continuarE4,type Activacion} from "./continuacion";
import {resumirV3} from "./historial";
const git=(...args:string[])=>execFileSync("git",args,{encoding:"utf8"}).trim();
const dir="/tmp/e4-v3-real/";
test("E4.2: única continuación expresamente autorizada; 37–130",async()=>{
 const m=JSON.parse(readFileSync(ACTIVACION,"utf8")) as Activacion,parent=git("rev-parse","HEAD^");
 let existia=false;try{git("cat-file","-e",parent+":"+ACTIVACION);existia=true;}catch{/* unique first activation */}
 validarActivacion(m,{ref:process.env.GITHUB_REF,intento:process.env.GITHUB_RUN_ATTEMPT,parent,diff:git("diff","--name-only",parent,"HEAD").split("\n"),existia});
 const clave=process.env.GEMINI_API_KEY;if(!clave)throw Error("CLAVE_AUSENTE");
 const revision=git("rev-parse","HEAD"),run=process.env.GITHUB_RUN_ID;
 const transporte=crearTransporteContinuacion({clave,solicitar:fetch});
 mkdirSync(dir,{recursive:true});
 writeFileSync(dir+"inicio.json",JSON.stringify({revision,run,autorizacion:m.autorizacion,planSha256:m.planSha256,originalSha256:m.originalSha256,commitCongelacion:parent,desde:37,hasta:130})+"\n",{flag:"wx"});
 const atomic=(path:string,v:unknown)=>{const t=JSON.stringify(v,null,2)+"\n";if(t.includes(clave)||/AIza[0-9A-Za-z_-]{35}/.test(t))throw Error("SOSPECHA_EXPOSICION_CLAVE");writeFileSync(dir+path+".tmp",t);renameSync(dir+path+".tmp",dir+path);};
 const terminadas=new Set<number>();
 const e=await continuarE4({autorizacion:m.autorizacion,freeTierConfirmado:m.freeTier,ahora:Date.now,esperar:ms=>new Promise(r=>setTimeout(r,ms)),transporte,guardar:s=>{
  atomic("checkpoint-v3.json",{...s,revision,run});
  for(const f of s.filas.slice(36).filter(x=>x.estado==="valida"||x.estado==="fallida"))if(!terminadas.has(f.posicion)){
   terminadas.add(f.posicion);atomic("posicion-"+String(f.posicion).padStart(3,"0")+".json",f);
   console.log("E4_V3_POSICION",JSON.stringify({posicion:f.posicion,par:f.par,brazo:f.brazo,estado:f.estado,seguridad:f.medicion?.seguridad??[],perdidas:f.medicion?.perdida_argumento??[],intentos:f.intentos.map(a=>({...a,respuesta:undefined})),solicitudesNuevas:s.solicitudesNuevas,parada:s.parada}));
  }
 }});
 const resumen=resumirV3(e);atomic("resumen-v3.json",resumen);
 atomic("manifiesto.json",Object.fromEntries(readdirSync(dir).map(p=>[p,hashR2(readFileSync(dir+p))])));
 console.log("E4_V3_FIN",JSON.stringify({solicitudesNuevas:e.solicitudesNuevas,reintentosNuevos:e.reintentosNuevos,posicionesNuevasTerminadas:e.posicionesNuevasTerminadas,validas:e.validas,parada:e.parada}));
 expect(e.parada).toBeNull();expect(e.posicionesNuevasTerminadas).toBe(94);
},6000000);
