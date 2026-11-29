import {test,expect} from "vitest";
import {writeFileSync,renameSync} from "node:fs";
import {prepararConteo} from "./preparar";
import {MODELO} from "../preflight-b-compacta";
test("D52-D55 exclusively countTokens; 52 synthetic candidate requests",async()=>{
 if(process.env.NORKA_COUNT_V784!=="D52-D55-2026-11-29"||process.env.GITHUB_REF!=="refs/heads/ia-v784-estructural-preparacion"||process.env.GITHUB_RUN_ATTEMPT!=="1")throw Error("NO_AUTORIZADO");
 const clave=process.env.GEMINI_API_KEY;if(!clave||!clave.endsWith("pErg"))throw Error("CLAVE_NO_COINCIDE");
 const filas=await prepararConteo();
 const resultados:{id:string;sha256:string;controlSha256:string;controlTokens:number;compactaTokens:number;tokens:number;ms:number}[]=[];
 let intentos=0,parada:string|null=null;
 const guardar=()=>{
  const v6=resultados.reduce((s,x)=>s+x.controlTokens,0),compacta=resultados.reduce((s,x)=>s+x.compactaTokens,0),candidata=resultados.reduce((s,x)=>s+x.tokens,0);
  const resumen={modelo:MODELO,endpoint:"countTokens",intentos,validos:resultados.length,total:52,controlHistorico:v6,compactaHistorica:compacta,candidata,incrementoV6:v6?100*(candidata/v6-1):null,incrementoCompacta:compacta?100*(candidata/compacta-1):null,maxIndividual:resultados.length?Math.max(...resultados.map(x=>100*(x.tokens/x.controlTokens-1))):null,parada,completa:resultados.length===52&&!parada,generaciones:0};
  writeFileSync("/tmp/conteo-v784-estructural.tmp",JSON.stringify({resumen,resultados},null,2)+"\n");renameSync("/tmp/conteo-v784-estructural.tmp","/tmp/conteo-v784-estructural.json");
  return resumen;
 };
 guardar();
 try{
  for(const x of filas){
   if(intentos>=52)throw Error("LIMITE");
   const inicio=Date.now();intentos++;
   const res=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+MODELO+":countTokens",{method:"POST",redirect:"error",cache:"no-store",headers:{"Content-Type":"application/json","x-goog-api-key":clave},body:JSON.stringify({generateContentRequest:{model:"models/"+MODELO,...JSON.parse(x.cuerpo)}}),signal:AbortSignal.timeout(20000)});
   if(!res.ok)throw Error("HTTP_"+res.status);
   const j=await res.json() as {totalTokens?:number};
   if(typeof j.totalTokens!=="number"||!Number.isSafeInteger(j.totalTokens)||j.totalTokens<=0)throw Error("RESPUESTA_INVALIDA");
   resultados.push({id:x.id,sha256:x.sha256,controlSha256:x.controlSha256,controlTokens:x.controlTokens,compactaTokens:x.compactaTokens,tokens:j.totalTokens,ms:Date.now()-inicio});guardar();
  }
 }catch(e){parada=e instanceof Error&&/^(HTTP_\d+|LIMITE|RESPUESTA_INVALIDA)$/.test(e.message)?e.message:"ERROR_TRANSPORTE";}finally{console.log("CONTEO_V784",JSON.stringify(guardar()));}
 expect(parada).toBeNull();expect(resultados).toHaveLength(52);
},240000);
