import {test,expect} from "vitest";
import {readFileSync,mkdirSync,writeFileSync,renameSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {ACTIVACION,validarActivacion,crearTransporteE3,ejecutarE3,type Activacion} from "./conteo";
const git=(...args:string[])=>execFileSync("git",args,{encoding:"utf8"}).trim();
const dir="/tmp/conteo-r2-real/";
test("E3 real: exclusivamente 52 conteos autorizados, intento único",async()=>{
 const m=JSON.parse(readFileSync(ACTIVACION,"utf8")) as Activacion,parent=git("rev-parse","HEAD^");
 let existia=false;try{git("cat-file","-e",parent+":"+ACTIVACION);existia=true;}catch{/* primera activación */}
 validarActivacion(m,{ref:process.env.GITHUB_REF,intento:process.env.GITHUB_RUN_ATTEMPT,parent,diff:git("diff","--name-only",parent,"HEAD").split("\n"),existia,ahora:Date.now()});
 const clave=process.env.GEMINI_API_KEY;if(!clave)throw Error("CLAVE_AUSENTE");
 const revision=git("rev-parse","HEAD"),run=process.env.GITHUB_RUN_ID;
 const transporte=await crearTransporteE3({clave,cuota:m.cuota,ahora:Date.now,solicitar:fetch});
 mkdirSync(dir,{recursive:true});writeFileSync(dir+"inicio.json",JSON.stringify({revision,run,autorizacion:m.autorizacion,generaciones:0})+"\n",{flag:"wx"});
 console.log("E3_CLAVE_CONFIGURADA_Y_COINCIDE=SI");
 let registrados=0;
 const e=await ejecutarE3({autorizacion:m.autorizacion,cuota:m.cuota,ahora:Date.now,esperar:ms=>new Promise(r=>setTimeout(r,ms)),transporte,guardar:s=>{
  const texto=JSON.stringify({...s,revision,run},null,2)+"\n";
  if(texto.includes(clave))throw Error("SECRETO_EN_EVIDENCIA");
  writeFileSync(dir+"resultado.json.tmp",texto);renameSync(dir+"resultado.json.tmp",dir+"resultado.json");
  const terminadas=s.filas.filter(f=>f.estado==="valida"||f.estado==="fallida");
  while(registrados<terminadas.length){const {respuesta,...f}=terminadas[registrados++];console.log("E3_FILA",JSON.stringify({...f,respuesta: f.estado==="valida"?JSON.parse(respuesta!).totalTokens:null}));}
 }});
 console.log("E3_RESUMEN",JSON.stringify({solicitudes:e.solicitudes,validas:e.validas,parada:e.parada,resumen:e.resumen,generaciones:e.generaciones,reintentos:e.reintentos}));
 expect(e.parada).toBeNull();expect(e.validas).toBe(52);expect(e.resumen?.puerta).toBe(true);expect(e.resumen?.consultaAuditor).toBe(false);
},180000);
