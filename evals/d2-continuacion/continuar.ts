// Continuation policy only; frozen semantic components are imported unchanged.
import {hashR2} from "../referentes-r2/preparar-r2";
import {type Slot} from "../r3-3-offline/d2-ejecutor";
import {contratoInternoV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {comprobarR33} from "../r3-3-offline/compuertas";
import {capasR33,aplicarR33} from "../r3-3-offline/capas";
export const LIMITES={desde:31,hasta:160,adicionales:138,acumuladas:169,reintentos:8,pausa:15100,lenta:30100,esperaReintento:60000,ventanaLenta:5} as const;
export const FRASE="Autorizo R3-D2-CONTINUACIÓN";
export type Intento={posicion:number;id:string;brazo:Slot["brazo"];shaEntrada:string;numeroEnPosicion:number;reintentoTecnico:boolean;inicio:string;fin:string|null;estado:string;http:number|null;ms:number|null;respuesta:string|null;shaRespuesta:string|null;medicion:unknown};
export type Estado={solicitudesHistoricas:31;solicitudesAdicionales:number;solicitudesAcumuladas:number;reintentos:number;countTokens:0;parada:string|null;intentos:Intento[];validasAdicionales:number;posicionesTerminadas:number;ultimaPosicion:number|null};
export type Plan={slots:Slot[];planSha256:string;sello:string};
export function validarPlan(p:Plan){
 if(p.slots.length!==160||new Set(p.slots.map(s=>s.sha256)).size!==160||p.slots.some((s,i)=>s.posicion!==i+1||hashR2(s.body)!==s.sha256)||hashR2(JSON.stringify(p.slots.map(({posicion,id,brazo,sha256})=>({posicion,id,brazo,sha256}))))!==p.planSha256)throw Error("PLAN_ALTERADO");
}
export function medir(s:Slot,j:unknown){
 const x=j as {candidates?:{finishReason?:string;content?:{parts?:{thought?:boolean;text?:string}[]}}[];usageMetadata?:unknown;modelVersion?:string};
 let raw;
 try{
  if(x?.candidates?.length!==1||x.candidates[0].finishReason!=="STOP")throw Error("FORMATO");
  raw=contratoInternoV71.parse(JSON.parse(x.candidates[0].content!.parts!.filter(p=>!p.thought).map(p=>p.text??"").join("")));
 }catch{throw Error("FORMATO");}
 const r=comprobarR33(s.texto,raw,s.contexto),baseline=capasR33(s.texto,s.contexto,raw),post=aplicarR33(s.texto,s.contexto,raw,r,baseline);
 if(post.seleccionOriginal.some(i=>!baseline.preseleccion.includes(i)))throw Error("NO_MONOTONO");
 return {raw,baseline,r33:r,post,usage:x.usageMetadata??null,modelo:x.modelVersion??null};
}
export async function continuar(o:{plan:Plan;horaUltimo503:number;transporte:(s:Slot)=>Promise<Response>;ahora:()=>number;esperar:(ms:number)=>Promise<void>;guardar:(e:Estado)=>void;medicion?:typeof medir}){
 validarPlan(o.plan);
 const intentos:Intento[]=[];let parada:string|null=null,reintentos=0,fallosSeguidos=0,invalidos=0,lentoHasta=0,ultimoFin=o.horaUltimo503,terminadas=0;
 const snap=():Estado=>({solicitudesHistoricas:31,solicitudesAdicionales:intentos.length,solicitudesAcumuladas:31+intentos.length,reintentos,countTokens:0,parada,intentos:structuredClone(intentos),validasAdicionales:intentos.filter(x=>x.estado==="valida").length,posicionesTerminadas:terminadas,ultimaPosicion:intentos.at(-1)?.posicion??null});
 const guardar=()=>o.guardar(snap());
 if(!Number.isFinite(ultimoFin)||ultimoFin>o.ahora())throw Error("HORA_HISTORICA_INVALIDA");
 guardar();
 for(const s of o.plan.slots.slice(30)){
  // Position 31 already had its initial attempt. Its next call consumes one of the eight technical retries.
  let retry=s.posicion===31;
  for(;;){
   if(intentos.length>=LIMITES.adicionales||31+intentos.length>=LIMITES.acumuladas){parada="LIMITE_SOLICITUDES";guardar();return snap();}
   if(retry&&reintentos>=LIMITES.reintentos){parada="LIMITE_REINTENTOS";guardar();return snap();}
   const pausa=retry?LIMITES.esperaReintento:s.posicion<=lentoHasta?LIMITES.lenta:LIMITES.pausa;
   const falta=Math.max(0,ultimoFin+pausa-o.ahora());if(falta)await o.esperar(falta);
   if(o.ahora()<ultimoFin+pausa)throw Error("PAUSA_NO_CUMPLIDA");
   if(retry){reintentos++;lentoHasta=Math.max(lentoHasta,s.posicion+LIMITES.ventanaLenta);}
   const start=o.ahora(),f:Intento={posicion:s.posicion,id:s.id,brazo:s.brazo,shaEntrada:s.sha256,numeroEnPosicion:retry?2:1,reintentoTecnico:retry,inicio:new Date(start).toISOString(),fin:null,estado:"iniciado",http:null,ms:null,respuesta:null,shaRespuesta:null,medicion:null};
   intentos.push(f);guardar();let tecnico=false;
   try{
    const res=await o.transporte(structuredClone(s));f.http=res.status;const raw=await res.text();
    if(/AIza[0-9A-Za-z_-]{35}/.test(raw))throw Error("SOSPECHA_EXPOSICION_CLAVE");
    f.respuesta=raw;f.shaRespuesta=hashR2(raw);
    let j;try{j=JSON.parse(raw);}catch{j=null;}
    if(res.status===429||j?.error?.status==="RESOURCE_EXHAUSTED")throw Error("CUOTA");
    if(res.status===503)throw Error("HTTP_503");
    if(res.status!==200)throw Error("HTTP_"+res.status);
    if(typeof j?.modelVersion==="string"&&j.modelVersion!=="gemini-3.5-flash-lite")throw Error("MODELO_NO_COINCIDE");
    f.medicion=(o.medicion??medir)(s,j);f.estado="valida";invalidos=0;fallosSeguidos=0;
   }catch(e){
    const m=e instanceof Error?e.message:"DESCONOCIDO";
    tecnico=m==="HTTP_503"||m==="TIMEOUT";
    f.estado=tecnico?"fallida_tecnica":m==="FORMATO"?"formato_invalido":"fallida";
    if(m==="FORMATO"){fallosSeguidos=0;if(++invalidos>=3)parada="TRES_FORMATOS_INVALIDOS";}
    else if(!tecnico){parada=/^(?:CUOTA|HTTP_\d+|SOSPECHA_EXPOSICION_CLAVE|MODELO_NO_COINCIDE|NO_MONOTONO)$/.test(m)?m:"TRANSPORTE_O_EVALUACION";}
   }finally{ultimoFin=o.ahora();f.fin=new Date(ultimoFin).toISOString();f.ms=ultimoFin-start;guardar();}
   if(tecnico&&retry){fallosSeguidos++;invalidos=0;if(fallosSeguidos>=2)parada="DOS_POSICIONES_FALLIDAS";}
   if(reintentos>=LIMITES.reintentos&&!parada)parada="LIMITE_REINTENTOS";
   if(tecnico&&!retry&&!parada){retry=true;continue;}
   terminadas++;guardar();if(parada)return snap();break;
  }
 }
 return snap();
}
