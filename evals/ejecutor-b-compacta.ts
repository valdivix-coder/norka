// Isolated B executor. The only workflow presently installed uses simulated transport.
import {createHash} from "node:crypto";
import {prepararCompacta,verificarCuota,MODELO,type Cuota} from "./preflight-b-compacta";
import {replayCompacta} from "./replay-b-compacta";
import {contratoInternoV71} from "../src/core/contracts/interpretacion-interna-v7-1";
const URL="https://generativelanguage.googleapis.com/v1beta/models/"+MODELO+":generateContent";
type Intento={ms:number;http?:number;resultado:string;tokensEntrada?:number;tokensSalida?:number;tokensRazonamiento?:number;finishReason?:string;textoBruto?:string};
type Fila={id:string;grupo:string;decision:string|null;soloDiagnostico:boolean;estado:"local"|"no_ejecutada"|"valida"|"fallida";sha256:string|null;controlTokens:number|null;tokensCount:number|null;intentos:Intento[];causa?:string;datos?:ReturnType<typeof replayCompacta>};
type Estado={filas:Fila[];parada:string|null;solicitudes:number;validas:number;locales:number;fallidas:number;noEjecutadas:number};
export async function ejecutarBCompacta(o:{bytes:Buffer;cuota:Cuota|null;clave:string;transporte:typeof fetch;esperar:(ms:number)=>Promise<void>;ahora:()=>number;progreso:(estado:Estado)=>void}){
 const p=prepararCompacta(o.bytes),lim=verificarCuota(o.cuota,o.ahora(),p.maxTokens);
 if(!o.clave||typeof o.transporte!=="function")throw Error("TRANSPORTE_EXPLICITO_OBLIGATORIO");
 const filas:Fila[]=p.entradas.map(x=>({id:x.id,grupo:x.grupo,decision:x.decision,soloDiagnostico:x.soloDiagnostico,estado:x.local?"local":"no_ejecutada",sha256:x.sha256,controlTokens:x.controlTokens,tokensCount:x.tokens,intentos:[]}));
 let solicitudes=0,parada:string|null=null;
 const guardar=()=>{const estado={filas,parada,solicitudes,validas:filas.filter(x=>x.estado==="valida").length,locales:filas.filter(x=>x.estado==="local").length,fallidas:filas.filter(x=>x.estado==="fallida").length,noEjecutadas:filas.filter(x=>x.estado==="no_ejecutada").length};o.progreso(estado);return estado;};
 guardar();
 for(const [i,x] of p.entradas.entries()){
  if(x.local)continue;
  const f=filas[i];
  if(!x.cuerpo||createHash("sha256").update(x.cuerpo).digest("hex")!==x.sha256){parada=x.id+":huella";break;}
  for(let k=0;k<2;k++){
   if(solicitudes>=lim.maxSolicitudes){parada=x.id+":cuota_verificada_agotada";break;}
   if(solicitudes>0)await o.esperar(lim.pausaMs);
   const inicio=o.ahora(),intento:Intento={ms:0,resultado:"iniciada"};f.intentos.push(intento);solicitudes++;guardar();
   try{
    const res=await o.transporte(URL,{method:"POST",cache:"no-store",redirect:"error",headers:{"Content-Type":"application/json","x-goog-api-key":o.clave},body:x.cuerpo,signal:AbortSignal.timeout(20000)});
    intento.http=res.status;
    if(!res.ok)throw Error("HTTP "+res.status);
    // Keep exact raw provider body (synthetic only), even when JSON/schema/evaluation fails.
    intento.textoBruto=await res.text();
    const j=JSON.parse(intento.textoBruto) as {usageMetadata?:{promptTokenCount?:number;candidatesTokenCount?:number;thoughtsTokenCount?:number};candidates?:{finishReason?:string;content?:{parts?:{text?:string;thought?:boolean}[]}}[]};
    intento.finishReason=j.candidates?.[0]?.finishReason;
    const tk=(n:unknown)=>typeof n==="number"&&Number.isSafeInteger(n)&&n>=0?n:undefined;
    intento.tokensEntrada=tk(j.usageMetadata?.promptTokenCount);intento.tokensSalida=tk(j.usageMetadata?.candidatesTokenCount);intento.tokensRazonamiento=tk(j.usageMetadata?.thoughtsTokenCount);
    if(intento.finishReason!=="STOP")throw Error("finish_reason");
    const t=j.candidates?.[0]?.content?.parts?.filter(p=>!p.thought).map(p=>p.text??"").join("").trim();
    if(!t)throw Error("sin_texto");
    const interna=contratoInternoV71.parse(JSON.parse(t));
    f.datos=replayCompacta(x,interna);
    intento.resultado="valida";f.estado="valida";
    if(f.datos.alertas.length)parada=x.id+":alerta_candidata";
    else if(f.intentos.some(t=>t.tokensEntrada===undefined||t.tokensSalida===undefined))parada=x.id+":medicion_incompleta";
    break;
   }catch(e){
    const causa=e instanceof Error&&/^(HTTP \d+|finish_reason|sin_texto)$/.test(e.message)?e.message:e instanceof Error&&["AbortError","TimeoutError"].includes(e.name)?"timeout":"respuesta_o_evaluacion_invalida";
    intento.resultado=causa;
    if(k===0&&(causa==="HTTP 503"||causa==="timeout"))continue;
    f.estado="fallida";f.causa=causa;parada=x.id+":"+causa;break;
   }finally{intento.ms=o.ahora()-inicio;guardar();}
  }
  if(parada)break;
 }
 return guardar();
}
