import {test,expect} from "vitest";
import {readFileSync,mkdirSync,writeFileSync,renameSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {hashR2} from "../referentes-r2/preparar-r2";
import {ACTIVACION,validarActivacionE4,crearTransporteE4,ejecutarE4,type Activacion} from "./ejecutor";
import {resumirE4,prepararAdjudicacion,juicio} from "./resumen";
const git=(...args:string[])=>execFileSync("git",args,{encoding:"utf8"}).trim();
const dir="/tmp/generativo-r2-real/";
test("E4 real: una sola ejecución autorizada, preservación de respuestas",async()=>{
 const m=JSON.parse(readFileSync(ACTIVACION,"utf8")) as Activacion,parent=git("rev-parse","HEAD^");
 let existia=false;try{git("cat-file","-e",parent+":"+ACTIVACION);existia=true;}catch{/* first activation */}
 validarActivacionE4(m,{ref:process.env.GITHUB_REF,intento:process.env.GITHUB_RUN_ATTEMPT,parent,diff:git("diff","--name-only",parent,"HEAD").split("\n"),existia});
 const clave=process.env.GEMINI_API_KEY;if(!clave)throw Error("CLAVE_AUSENTE");
 const revision=git("rev-parse","HEAD"),run=process.env.GITHUB_RUN_ID;
 const transporte=crearTransporteE4({clave,solicitar:fetch});
 mkdirSync(dir,{recursive:true});writeFileSync(dir+"inicio.json",JSON.stringify({revision,run,autorizacion:m.autorizacion,planSha256:m.planSha256})+"\n",{flag:"wx"});
 console.log("E4_CLAVE_CONFIGURADA_Y_COINCIDE=SI");
 const atomic=(path:string,v:unknown)=>{const t=JSON.stringify(v,null,2)+"\n";if(t.includes(clave))throw Error("SECRETO_EN_EVIDENCIA");writeFileSync(dir+path+".tmp",t);renameSync(dir+path+".tmp",dir+path);};
 const terminadas=new Set<number>();
 const e=await ejecutarE4({autorizacion:m.autorizacion,freeTierConfirmado:m.freeTier.confirmado&&m.freeTier.sinFacturacion,ahora:Date.now,esperar:ms=>new Promise(r=>setTimeout(r,ms)),transporte,guardar:s=>{
  atomic("checkpoint.json",{...s,revision,run});
  for(const f of s.filas.filter(x=>x.estado==="valida"||x.estado==="fallida"))if(!terminadas.has(f.posicion)){
   terminadas.add(f.posicion);atomic("posicion-"+String(f.posicion).padStart(3,"0")+".json",f);
   console.log("E4_POSICION",JSON.stringify({posicion:f.posicion,par:f.par,brazo:f.brazo,estado:f.estado,juicio:juicio(f),seguridad:f.medicion?.seguridad??[],intentos:f.intentos.map(a=>({...a,respuesta:undefined})),validas:s.validas,solicitudes:s.solicitudes,parada:s.parada}));
  }
 }});
 const resumen=resumirE4(e),adjud=prepararAdjudicacion(e);
 atomic("resumen.json",resumen);atomic("adjudicacion-ciega.json",adjud.jueces);atomic("clave-adjudicacion.json",adjud.clave);
 const manifest=Object.fromEntries(["inicio.json","checkpoint.json","resumen.json","adjudicacion-ciega.json","clave-adjudicacion.json",...e.filas.filter(f=>f.estado==="valida"||f.estado==="fallida").map(f=>"posicion-"+String(f.posicion).padStart(3,"0")+".json")].map(p=>[p,hashR2(readFileSync(dir+p))]));
 atomic("manifiesto.json",manifest);
 console.log("E4_RESUMEN",JSON.stringify(resumen));
 expect(e.parada).toBeNull();expect(e.validas).toBe(130);
},6000000);
