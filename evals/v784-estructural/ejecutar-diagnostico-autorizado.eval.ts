import {test,expect} from "vitest";
import {readFileSync,writeFileSync,renameSync} from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {cargarDiagnostico,ejecutarDiagnostico,resumirDiagnostico,verificarCuotaDiagnostico,type CuotaDiagnostico} from "./diagnostico";
import {crearTransporteDiagnostico,validarConteoDiagnostico,type ConteoDiagnostico} from "./transporte-diagnostico";
import {MODELO} from "../preflight-b-compacta";
const sha=(b:Buffer|string)=>createHash("sha256").update(b).digest("hex");
const git=(...args:string[])=>execFileSync("git",args,{encoding:"utf8"}).trim();
const esperar=(ms:number)=>new Promise<void>(r=>setTimeout(r,ms));
const guardar=(ruta:string,data:unknown)=>{writeFileSync(ruta+".tmp",JSON.stringify(data,null,2)+"\n");renameSync(ruta+".tmp",ruta);};
test("autorización única: 48 countTokens y diagnóstico condicionado a Free Tier y sellos",async()=>{
 const m=JSON.parse(readFileSync("evals/v784-estructural/autorizacion-diagnostico-20261129.json","utf8")) as {parent:string;blobs:Record<string,string>;autorizacion:string;cuota:Omit<CuotaDiagnostico,"maxEntradaVerificada">;maxConteos:number;maxGeneraciones:number};
 if(process.env.GITHUB_REF!=="refs/heads/ia-v784-diagnostico-pareado"||process.env.GITHUB_RUN_ATTEMPT!=="1"||process.env.NORKA_DIAG_AUTH!==m.autorizacion||git("rev-parse","HEAD^")!==m.parent||m.maxConteos!==48||m.maxGeneraciones!==100)throw Error("AUTORIZACION_NO_VALIDA");
 for(const [p,h] of Object.entries(m.blobs))if(git("hash-object",p)!==h)throw Error("HUELLA_ALTERADA:"+p);
 const clave=process.env.GEMINI_API_KEY;if(!clave||!clave.endsWith("pErg"))throw Error("CLAVE_NO_COINCIDE");
 const slots=cargarDiagnostico();
 const historial=readFileSync("/tmp/medicion-compacta/count-tokens-compacta.json"),estructural=readFileSync("/tmp/conteo-estructural/conteo-v784-estructural.json");
 if(sha(historial)!=="909711faffe6a0fef91b9733807a626b571c89447c2fcdf142cfe9d64be1d9a9"||sha(estructural)!=="41ab88cd5b9e2e0fd6fa9dea352e73d9c45ac290f5e92ee1dc8e119417fbcdff")throw Error("HISTORIAL_ALTERADO");
 const a=JSON.parse(historial.toString("utf8")) as {resultados:{id:string;sha256:string;tokens:number}[]};
 const b=JSON.parse(estructural.toString("utf8")) as {resultados:{id:string;sha256:string;tokens:number}[]};
 const conteo:ConteoDiagnostico={modelo:MODELO,endpoint:"countTokens",filas:[]};
 let intentos=0,parada:string|null=null;
 for(const s of slots.filter(x=>x.id==="F14")){
  const h=(s.brazo==="compacta"?a:b).resultados.find(x=>x.id==="F14"&&x.sha256===s.sha256);
  if(!h||h.tokens!==(s.brazo==="compacta"?3060:3018))throw Error("F14_NO_COINCIDE");
  conteo.filas.push({id:s.id,brazo:s.brazo,sha256:s.sha256,tokens:h.tokens});
 }
 const ruta="/tmp/conteo-diagnostico-real.json";
 const intentosDetalle:{id:string;brazo:string;http:number|null;resultado:string;ms:number|null}[]=[];
 const guardarConteo=()=>guardar(ruta,{...conteo,intentos,intentosDetalle,parada,reutilizados:2,revision:git("rev-parse","HEAD"),generaciones:0});
 guardarConteo();
 try{
  for(const s of slots.filter(x=>x.id!=="F14")){
   if(intentos>=48||sha(s.body)!==s.sha256)throw Error("LIMITE_O_HUELLA");
   const intento={id:s.id,brazo:s.brazo,http:null as number|null,resultado:"iniciado",ms:null as number|null};intentosDetalle.push(intento);
   intentos++;guardarConteo();const t=Date.now();
   try{
    const res=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+MODELO+":countTokens",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":clave},body:JSON.stringify({generateContentRequest:{model:"models/"+MODELO,...JSON.parse(s.body)}}),redirect:"error",cache:"no-store",signal:AbortSignal.timeout(20000)});
    intento.http=res.status;
    if(!res.ok)throw Error("HTTP_"+res.status);
    const j=await res.json() as {totalTokens?:number};
    if(typeof j.totalTokens!=="number"||!Number.isSafeInteger(j.totalTokens)||j.totalTokens<1)throw Error("CONTEO_INVALIDO");
    conteo.filas.push({id:s.id,brazo:s.brazo,sha256:s.sha256,tokens:j.totalTokens});intento.resultado="valido";
   }catch(e){intento.resultado=e instanceof Error&&/^(HTTP_\d+|CONTEO_INVALIDO)$/.test(e.message)?e.message:"ERROR_TRANSPORTE";throw Error(intento.resultado);}
   finally{intento.ms=Date.now()-t;guardarConteo();}
   await esperar(350);
  }
 }catch(e){parada=e instanceof Error&&/^(HTTP_\d+|CONTEO_INVALIDO|LIMITE_O_HUELLA|ERROR_TRANSPORTE)$/.test(e.message)?e.message:"ERROR_CONTEO";}
 guardarConteo();
 console.log("CONTEO_DIAGNOSTICO",JSON.stringify({intentos,validas:conteo.filas.length,reutilizados:2,parada}));
 expect(parada).toBeNull();expect(intentos).toBe(48);
 const max=validarConteoDiagnostico(conteo),cuota={...m.cuota,maxEntradaVerificada:max};
 const resumenConteo={max,compacta:conteo.filas.filter(x=>x.brazo==="compacta").reduce((s,x)=>s+x.tokens,0),candidata:conteo.filas.filter(x=>x.brazo==="candidata").reduce((s,x)=>s+x.tokens,0)};
 console.log("CONTEO_COMPLETO",JSON.stringify(resumenConteo));
 const destino="/tmp/diagnostico-generativo-real.json";
 try{verificarCuotaDiagnostico(cuota,Date.now());}catch(e){
  guardar(destino,{estado:"BLOQUEADO_CUOTA",motivo:e instanceof Error?e.message:"CUOTA_INVALIDA",solicitudes:0,resumenConteo});throw e;
 }
 const transporte=crearTransporteDiagnostico({clave,cuota,conteo,ahora:Date.now,solicitar:fetch});
 const estado=await ejecutarDiagnostico({cuota,ahora:Date.now,esperar,transporte,progreso:e=>{
  guardar(destino,{revision:git("rev-parse","HEAD"),cuota,resumenConteo,estado:e,resumen:resumirDiagnostico(e)});
  console.log("PROGRESO_DIAGNOSTICO",JSON.stringify({solicitudes:e.solicitudes,validas:e.validas,pares:e.paresCompletos,parada:e.parada}));
 }});
 console.log("DIAGNOSTICO_FINAL",JSON.stringify({solicitudes:estado.solicitudes,validas:estado.validas,pares:estado.paresCompletos,parada:estado.parada}));
 // A stop is evidence, never automatic approval or semantic retry.
 expect(estado.parada).toBeNull();expect(estado.validas).toBe(50);
},2700000);
