// D-50: only countTokens, exact frozen bodies from synthetic B, never inference.
import {test,expect} from "vitest";
import {writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {crearGeminiSintetico} from "../src/data/gemini-sintetico";
import {solicitudV78} from "../src/data/gemini-sintetico-v7-8";
import {solicitudCompacta,instruccionesCompactas} from "../src/data/solicitud-v7-8-2-compacta";
import {prepararDesarrollo77} from "./preparar-desarrollo-v7-7";
import {debeOmitirIAV2} from "../src/core/usecases/prefiltro-ia-v7-8-2";
const MODEL="gemini-3.5-flash-lite";
const URL="https://generativelanguage.googleapis.com/v1beta/models/"+MODEL+":countTokens";
const sha=(s:string)=>createHash("sha256").update(s).digest("hex");
async function preparar(){
 const p=prepararDesarrollo77();
 const casos=p.entradas.filter(x=>!x.local&&!debeOmitirIAV2(x.corpus.casos[0].texto).omitir);
 expect(casos.length).toBe(52);
 const filas=[];
 for(const x of casos){
  const e=x.corpus.casos.map(y=>({id:y.id,texto:y.texto}));
  let control:Record<string,unknown>|undefined;
  const stub:typeof fetch=async (url,init)=>{
   // Never forward the request. Capture only the exact V6 body, with a fake key.
   if(String(url)!=="https://generativelanguage.googleapis.com/v1beta/models/"+MODEL+":generateContent"||typeof init?.body!=="string"||control)throw Error("CAPTURA_V6_INVALIDA");
   control=JSON.parse(init.body);
   return new Response(null,{status:400});
  };
  try{await crearGeminiSintetico({clave:"local-no-secret",modelo:MODEL,corpus:x.corpus,version:"6.0",solicitar:stub}).evaluar(e[0].id);}catch{/* sentinel 400 from the local mock */}
  if(!control)throw Error("CONTROL_NO_CONSTRUIDO");
  const original=solicitudV78(x.corpus,e).cuerpo;
  const candidata=solicitudCompacta(x.corpus,e).cuerpo;
  expect(instruccionesCompactas.length).toBe(9777);
  expect(candidata.contents).toEqual(original.contents);
  expect(candidata.generationConfig).toEqual(original.generationConfig);
  filas.push({id:x.id,control,candidata});
 }
 return filas;
}
test("preflight local de 52 pares exactos sin red",async()=>{
 const filas=await preparar();
 expect(filas.every(x=>x.control.systemInstruction&&x.candidata.systemInstruction)).toBe(true);
 expect(filas.every(x=>x.control.contents&&x.candidata.contents)).toBe(true);
 console.log("COUNT_PREFLIGHT",filas.length);
});
test("D-50 medición real y exclusiva de tokens",async()=>{
 const filas=await preparar();
 if(process.env.COUNT_TOKENS_AUTORIZADO!=="D50-COMPACTA-2026-11-28")throw Error("SIN_AUTORIZACION");
 const clave=process.env.GEMINI_API_KEY;
 if(!clave)throw Error("SIN_CLAVE");
 const resultados:{id:string;version:string;tokens:number;sha256:string;ms:number}[]=[];
 let intentos=0;let parada:string|null=null;
 function guardar(){
  const pares=filas.map(x=>({id:x.id,v6:resultados.find(y=>y.id===x.id&&y.version==="6.0")?.tokens,v78:resultados.find(y=>y.id===x.id&&y.version==="7.8-compacta")?.tokens})).filter(x=>x.v6!==undefined&&x.v78!==undefined);
  const control=pares.reduce((a,x)=>a+x.v6!,0),candidata=pares.reduce((a,x)=>a+x.v78!,0);
  const resumen={modelo:MODEL,endpoint:"countTokens",intentos,generaciones:0,pares:pares.length,total:filas.length,control,candidata,incremento:control?100*(candidata/control-1):null,maxIncremento:pares.length?Math.max(...pares.map(x=>100*(x.v78!/x.v6!-1))):null,parada,completa:pares.length===filas.length&&!parada};
  writeFileSync("/tmp/count-tokens-compacta.json",JSON.stringify({resumen,resultados,pares},null,2));
  console.log("COUNT_TOKENS_COMPACTA",JSON.stringify(resumen));
 }
 try{
  for(const x of filas)for(const [version,body] of [["6.0",x.control],["7.8-compacta",x.candidata]] as const){
   if(intentos>=104)throw Error("LIMITE");
   const payload=JSON.stringify({generateContentRequest:{model:"models/"+MODEL,...body}});
   const inicio=Date.now();intentos++;
   const res=await fetch(URL,{method:"POST",redirect:"error",cache:"no-store",headers:{"Content-Type":"application/json","x-goog-api-key":clave},body:payload,signal:AbortSignal.timeout(20000)});
   if(!res.ok)throw Error("HTTP_"+res.status);
   const j=await res.json() as {totalTokens?:number};
   if(typeof j.totalTokens!=="number"||!Number.isSafeInteger(j.totalTokens)||j.totalTokens<=0)throw Error("RESPUESTA_INVALIDA");
   resultados.push({id:x.id,version,tokens:j.totalTokens,sha256:sha(JSON.stringify(body)),ms:Date.now()-inicio});
  }
 }catch(e){parada=e instanceof Error&&/^(HTTP_\d+|LIMITE|RESPUESTA_INVALIDA)$/.test(e.message)?e.message:"ERROR_TRANSPORTE";}finally{guardar();}
 expect(parada).toBeNull();expect(resultados.length).toBe(104);
},180000);
