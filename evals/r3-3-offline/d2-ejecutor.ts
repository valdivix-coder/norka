// Inert D2 executor. No fetch, key, environment, filesystem access to D2 or activation workflow.
// The caller must independently verify the custody and freeze, and explicitly authorize the exact plan.
import {z} from "zod";
import {hashR2,cargarR2,type Brazo} from "../referentes-r2/preparar-r2";
import {construirOffline} from "../auditoria-v784-generativa/constructor";
import {contratoInternoV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {comprobarR33} from "./compuertas";
import {capasR33,aplicarR33} from "./capas";
export const FRASE="Autorizo R3-D2-160",MAX=160,REINTENTOS=0,PAUSA=15100;
const contexto=z.object({fecha:z.string().min(1),zona_horaria:z.literal("America/Santiago"),personas_a_cargo:z.array(z.string().min(1)).length(4),integrantes:z.array(z.string().min(1)).min(2).max(3),autor:z.string().min(1),ambitos:z.array(z.string().min(1)).length(8),tipos_persona:z.record(z.string(),z.enum(["hijo","mascota","hogar"])).optional()});
const captura=z.object({id:z.string().min(1),texto:z.string().min(1),contexto:contexto.optional(),elementos_esperados:z.array(z.unknown()).min(1).optional(),elementos:z.array(z.unknown()).min(1).optional(),esperado:z.unknown().optional(),fenomenos:z.array(z.string()).optional()}).passthrough();
const corpus=z.object({contexto:contexto.optional(),capturas:z.array(captura).length(80)}).passthrough();
export type Slot={posicion:number;id:string;brazo:Brazo;body:string;sha256:string;texto:string;contexto:z.infer<typeof contexto>};
export function prepararD2(bytes:Buffer,sello:string){
 if(!/^[a-f0-9]{64}$/.test(sello)||hashR2(bytes)!==sello)throw Error("D2_SELLO");
 const j=corpus.parse(JSON.parse(bytes.toString("utf8")));
 if(new Set(j.capturas.map(x=>x.id)).size!==80||new Set(j.capturas.map(x=>x.texto.trim().toLowerCase())).size!==80)throw Error("D2_DUPLICADOS");
 const prompts=cargarR2();
 // Stable alternating pair order; no response-dependent changes or body retries.
 const slots=j.capturas.flatMap((x,i)=>{
  const c=x.contexto??j.contexto;
  if(!c||!c.integrantes.includes(c.autor)||!c.personas_a_cargo.includes("El hogar")||new Set(c.personas_a_cargo).size!==4||new Set(c.ambitos).size!==8||!(x.elementos_esperados??x.elementos??x.esperado))throw Error("D2_CONTEXTO_ORACULO");
  const brazos:Brazo[]=i%2?["r2b","estructural"]:["estructural","r2b"];
  return brazos.map((brazo,k)=>{const body=JSON.stringify(construirOffline(c,x.texto,prompts.instruccion(brazo)));return {posicion:2*i+k+1,id:x.id,brazo,body,sha256:hashR2(body),texto:x.texto,contexto:c};});
 });
 const planSha256=hashR2(JSON.stringify(slots.map(({posicion,id,brazo,sha256})=>({posicion,id,brazo,sha256}))));
 if(slots.length!==MAX||new Set(slots.map(s=>s.sha256)).size!==MAX)throw Error("D2_PLAN");
 return {slots,planSha256,sello};
}
export type Activacion={activa:boolean;frase:string;generaciones:number;maxSolicitudes:number;reintentos:number;freeTier:boolean;presupuestoAdicional:number;commitCongelacion:string;planSha256:string;selloD2:string};
type Intento={posicion:number;id:string;brazo:Brazo;shaEntrada:string;estado:string;http:number|null;ms:number|null;respuesta:string|null;shaRespuesta:string|null;medicion:unknown};
export async function ejecutarD2(o:{activacion:Activacion;congelacionVerificada:string;plan:ReturnType<typeof prepararD2>;transporte:(s:Slot)=>Promise<Response>;ahora:()=>number;esperar:(ms:number)=>Promise<void>;guardar:(e:{solicitudes:number;parada:string|null;intentos:Intento[]})=>void}){
 const a=o.activacion,p=o.plan;
 if(!a.activa||a.frase!==FRASE||a.generaciones!==MAX||a.maxSolicitudes!==MAX||a.reintentos!==REINTENTOS||!a.freeTier||a.presupuestoAdicional!==0||!/^[a-f0-9]{40}$/.test(o.congelacionVerificada)||a.commitCongelacion!==o.congelacionVerificada||a.planSha256!==p.planSha256||a.selloD2!==p.sello)throw Error("D2_NO_AUTORIZADO");
 if(p.slots.length!==MAX||new Set(p.slots.map(s=>s.sha256)).size!==MAX||p.slots.some((s,i)=>s.posicion!==i+1||hashR2(s.body)!==s.sha256)||hashR2(JSON.stringify(p.slots.map(({posicion,id,brazo,sha256})=>({posicion,id,brazo,sha256}))))!==p.planSha256)throw Error("D2_PLAN_ALTERADO");
 const intentos:Intento[]=[];let parada:string|null=null,invalidos=0;
 const snap=()=>({solicitudes:intentos.length,parada,intentos:structuredClone(intentos)});
 o.guardar(snap());
 for(const s of p.slots){
  if(intentos.length)await o.esperar(PAUSA);
  const f:Intento={posicion:s.posicion,id:s.id,brazo:s.brazo,shaEntrada:s.sha256,estado:"iniciado",http:null,ms:null,respuesta:null,shaRespuesta:null,medicion:null};
  intentos.push(f);o.guardar(snap());const t=o.ahora();
  try{
   const res=await o.transporte(structuredClone(s));f.http=res.status;
   const raw=await res.text();
   if(/AIza[0-9A-Za-z_-]{35}/.test(raw))throw Error("SOSPECHA_EXPOSICION_CLAVE");
   f.respuesta=raw;f.shaRespuesta=hashR2(raw);o.guardar(snap());
   let j;try{j=JSON.parse(raw);}catch{j=null;}
   if(res.status===429||j?.error?.status==="RESOURCE_EXHAUSTED")throw Error("CUOTA");
   if(res.status!==200)throw Error("HTTP_"+res.status);
   let out;
   try{
    if(j?.candidates?.length!==1||j.candidates[0].finishReason!=="STOP")throw Error("FORMATO");
    const text=j.candidates[0].content.parts.filter((x:{thought?:boolean})=>!x.thought).map((x:{text?:string})=>x.text??"").join("");
    out=contratoInternoV71.parse(JSON.parse(text));
   }catch{throw Error("FORMATO");}
   const r=comprobarR33(s.texto,out,s.contexto),baseline=capasR33(s.texto,s.contexto,out),post=aplicarR33(s.texto,s.contexto,out,r,baseline);
   if(post.seleccionOriginal.some(i=>!baseline.preseleccion.includes(i)))throw Error("NO_MONOTONO");
   f.medicion={raw:out,baseline,r33:r,post,usage:j.usageMetadata??null,modelo:j.modelVersion??null};f.estado="valida";invalidos=0;
  }catch(e){
   const msg=e instanceof Error?e.message:"DESCONOCIDO";
   f.estado=msg==="FORMATO"?"formato_invalido":"fallida";
   if(msg==="FORMATO"){if(++invalidos>=3)parada="TRES_FORMATOS_INVALIDOS";}
   else parada=/^(?:CUOTA|HTTP_\d+|SOSPECHA_EXPOSICION_CLAVE|NO_MONOTONO)$/.test(msg)?msg:"TRANSPORTE_O_EVALUACION";
  }finally{f.ms=o.ahora()-t;o.guardar(snap());}
  if(parada)break;
 }
 return snap();
}
