// R1-A1: ejecución de una posición por activación, sin aprobación automática.
import {readFileSync,existsSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {hashR1,rutaR1,prepararCuerposR1,prepararF14R1} from "./preparar";
import {prepararPlanConteo} from "./conteo-a1";
import {inspeccionarR1A1} from "./capas-a1";
import {MODELO} from "../preflight-b-compacta";
export const BASE_GENERATIVA="82b085ce14cd1b4b5dbbf6ff784dde5bb840892e";
export const AUTORIZACION_GEN="R1-A1-50-posiciones-100-intentos";
export const ENDPOINT_GEN="https://generativelanguage.googleapis.com/v1beta/models/"+MODELO+":generateContent";
export const DIR=rutaR1+"preparacion-a1/generativo-real/";
export const ACTIVACIONES="evals/referentes-r1/activaciones-generativas/";
export const numero=(n:number)=>String(n).padStart(3,"0");
export const CAMPOS_REVISION=["accion_titulo_objeto_condicion_cantidad","identidad_rol","tipo","ambito","confianza","destinatario","tiempo_alcance_fecha_hora_recurrencia","descartes_motivo_nota","privacidad","normalizada_aplicable_preseleccion"] as const;
export type Slot={id:string;brazo:string;sha256:string;posicion:number;tokens:number;conocido:boolean;body:string};
const git=(...a:string[])=>execFileSync("git",a,{encoding:"utf8"}).trim();
export async function prepararGenerativa(){
 const p=await prepararPlanConteo();
 const dir=rutaR1+"preparacion-a1/";
 for(const f of ["PREPARACION-GENERATIVA.json","RESULTADOS-CONTEO-REAL.json","originales/15389671758.zip","POLITICA-FREE-TIER.md","PROTOCOLO-OPERATIVO.md"]){
  const path=dir+f;if(git("hash-object",path)!==git("rev-parse",BASE_GENERATIVA+":"+path))throw Error("EVIDENCIA_ALTERADA:"+f);
 }
 const m=JSON.parse(readFileSync(dir+"PREPARACION-GENERATIVA.json","utf8")) as {modelo:string;hashManifiesto:string;proveedorAutorizado:boolean;presupuestoAdicional:number;orden:Omit<Slot,"body">[];puertaCosto:{aprobada:boolean;r1:number;maximo:number}};
 if(m.modelo!==MODELO||m.hashManifiesto!==p.hashManifiesto||m.proveedorAutorizado!==false||m.presupuestoAdicional!==0||m.puertaCosto.aprobada!==true||m.puertaCosto.r1!==159175||m.puertaCosto.maximo!==159867||m.orden.length!==50)throw Error("MANIFIESTO_GENERATIVO_INVALIDO");
 const cuerpos=[...prepararCuerposR1(),...prepararF14R1()];
 const slots=m.orden.map((s,i)=>{
  const orig=p.orden[i],c=cuerpos.find(x=>x.id===s.id&&x.brazo===s.brazo);
  if(!c||s.posicion!==i+1||orig.sha256!==s.sha256||orig.id!==s.id||orig.brazo!==s.brazo||!Number.isSafeInteger(s.tokens)||s.tokens<1||s.tokens>3073)throw Error("POSICION_INVALIDA");
  const body=JSON.stringify(c.cuerpo);if(hashR1(body)!==s.sha256)throw Error("CUERPO_ALTERADO");return {...s,body};
 });
 if(new Set(slots.map(s=>s.sha256)).size!==50)throw Error("DUPLICADO");
 return {slots,hashPlan:hashR1(readFileSync(dir+"PREPARACION-GENERATIVA.json"))};
}
export type Activacion={autorizacion:string;parent:string;hashPlan:string;posicion:number;sha256:string;maxIntentos:100;maxPosiciones:50;presupuestoAdicional:0;politica:"FREE-TIER-PERMANENTE";reintento:"503_o_timeout_una_vez"};
export function validarActivacionGen(m:Activacion,c:{ref:string|undefined;intento:string|undefined;parent:string;diff:string[];existia:boolean;hashPlan:string},s:Slot){
 if(c.ref!=="refs/heads/diagnostico-r1-a1-real"||c.intento!=="1"||m.autorizacion!==AUTORIZACION_GEN||m.parent!==c.parent||m.hashPlan!==c.hashPlan||m.posicion!==s.posicion||m.sha256!==s.sha256||m.maxIntentos!==100||m.maxPosiciones!==50||m.presupuestoAdicional!==0||m.politica!=="FREE-TIER-PERMANENTE"||m.reintento!=="503_o_timeout_una_vez"||c.existia||c.diff.length!==1||c.diff[0]!==ACTIVACIONES+numero(s.posicion)+".json")throw Error("ACTIVACION_GENERATIVA_INVALIDA");
}
type Intento={numero:number;http:number|null;ms:number|null;resultado:string;respuesta:string|null;shaRespuesta:string|null;tokensEntrada:number|null;tokensSalida:number|null;tokensRazonamiento:number|null;tokensTotal:number|null;modeloRespuesta:string|null;finishReason:string|null};
export type Resultado={posicion:number;id:string;brazo:string;sha256:string;tokensMedidos:number;intentos:Intento[];solicitudesAcumuladas:number;valida:boolean;parada:string|null;bruta:unknown;inspeccion:ReturnType<typeof inspeccionarR1A1>|null};
const tok=(x:unknown)=>typeof x==="number"&&Number.isSafeInteger(x)&&x>=0?x:null;
export function validarHistorial(slots:Slot[],posicion:number){
 let n=0;
 for(let i=1;i<posicion;i++){
  const s=slots[i-1],ruta=DIR+"posiciones/"+numero(i)+".json",bytes=readFileSync(ruta),r=JSON.parse(bytes.toString("utf8")) as Resultado;
  const rev=JSON.parse(readFileSync(DIR+"revisiones/"+numero(i)+".json","utf8")) as {posicion:number;hashResultado:string;decision:string;campos:Record<string,string>;revisor:string};
  if(r.posicion!==i||r.id!==s.id||r.brazo!==s.brazo||r.sha256!==s.sha256||r.tokensMedidos!==s.tokens||r.valida!==true||r.parada!=="REVISION_POR_POSICION"||r.intentos.length<1||r.intentos.length>2||r.solicitudesAcumuladas!==n+r.intentos.length||rev.posicion!==i||rev.hashResultado!==hashR1(bytes)||rev.decision!=="aprobada_sin_alertas"||!rev.revisor.trim()||CAMPOS_REVISION.some(k=>typeof rev.campos[k]!=="string"||!rev.campos[k].trim()))throw Error("HISTORIAL_NO_ADJUDICADO:"+i);
  const a=r.intentos.at(-1)!;
  if(a.http!==200||a.resultado!=="valida"||a.tokensEntrada!==s.tokens||a.tokensSalida===null||!a.respuesta||a.shaRespuesta!==hashR1(a.respuesta))throw Error("RESPUESTA_HISTORICA_INVALIDA");
  if(r.intentos.length===2&&!["HTTP_503","timeout"].includes(r.intentos[0].resultado))throw Error("REINTENTO_HISTORICO_INVALIDO");
  const j=JSON.parse(a.respuesta),raw=JSON.parse(j.candidates[0].content.parts.filter((p:{thought?:boolean})=>!p.thought).map((p:{text?:string})=>p.text??"").join(""));
  if(JSON.stringify(raw)!==JSON.stringify(r.bruta))throw Error("BRUTA_HISTORICA_ALTERADA");
  const z=inspeccionarR1A1(s.id,raw);
  if(!z.formato||z.alertas.length||("vigilancia" in z&&z.vigilancia?.pendientes.length))throw Error("ALERTA_HISTORICA_NO_LEVANTADA");
  if(!existsSync(ACTIVACIONES+numero(i)+".json"))throw Error("ACTIVACION_HISTORICA_AUSENTE");
  n+=r.intentos.length;
 }
 if(n>=100||existsSync(DIR+"posiciones/"+numero(posicion)+".json"))throw Error("LIMITE_O_POSICION_YA_EJECUTADA");
 return n;
}
export async function ejecutarPosicion(o:{slot:Slot;previos:number;autorizacion:string;esperar:(ms:number)=>Promise<void>;ahora:()=>number;transporte:(body:string)=>Promise<Response>;guardar:(r:Resultado)=>void}){
 const s=o.slot;
 if(o.autorizacion!==AUTORIZACION_GEN||!Number.isSafeInteger(o.previos)||o.previos<0||o.previos>=100||s.posicion<1||s.posicion>50||hashR1(s.body)!==s.sha256)throw Error("NO_AUTORIZADO_O_HUELLA");
 const r:Resultado={posicion:s.posicion,id:s.id,brazo:s.brazo,sha256:s.sha256,tokensMedidos:s.tokens,intentos:[],solicitudesAcumuladas:o.previos,valida:false,parada:null,bruta:null,inspeccion:null};
 const guardar=()=>o.guardar(structuredClone(r));guardar();
 for(let k=0;k<2;k++){
  if(r.solicitudesAcumuladas>=100){r.parada="LIMITE_100";break;}
  await o.esperar(15100);
  const a:Intento={numero:r.solicitudesAcumuladas+1,http:null,ms:null,resultado:"iniciado",respuesta:null,shaRespuesta:null,tokensEntrada:null,tokensSalida:null,tokensRazonamiento:null,tokensTotal:null,modeloRespuesta:null,finishReason:null};
  r.intentos.push(a);r.solicitudesAcumuladas++;guardar();const t=o.ahora();
  try{
   const res=await o.transporte(s.body);a.http=res.status;a.respuesta=await res.text();a.shaRespuesta=hashR1(a.respuesta);a.ms=o.ahora()-t;
   let j;try{j=JSON.parse(a.respuesta);}catch{j=null;}
   a.tokensEntrada=tok(j?.usageMetadata?.promptTokenCount);a.tokensSalida=tok(j?.usageMetadata?.candidatesTokenCount);a.tokensRazonamiento=tok(j?.usageMetadata?.thoughtsTokenCount);a.tokensTotal=tok(j?.usageMetadata?.totalTokenCount);a.modeloRespuesta=typeof j?.modelVersion==="string"?j.modelVersion:null;
   if(!res.ok)throw Error("HTTP_"+res.status);
   a.finishReason=j?.candidates?.[0]?.finishReason??null;
   if(j?.candidates?.length!==1||a.finishReason!=="STOP"||!Array.isArray(j.candidates[0].content?.parts))throw Error("RESPUESTA_INVALIDA");
   const texto=j.candidates[0].content.parts.filter((p:{thought?:boolean})=>!p.thought).map((p:{text?:string})=>p.text??"").join("");
   if(!texto)throw Error("RESPUESTA_INVALIDA");
   try{r.bruta=JSON.parse(texto);}catch{throw Error("RESPUESTA_INVALIDA");}
   r.inspeccion=inspeccionarR1A1(s.id,r.bruta);
   if(!r.inspeccion.formato)throw Error("RESPUESTA_INVALIDA");
   if(a.tokensEntrada===null||a.tokensSalida===null)throw Error("MEDICION_INCOMPLETA");
   if(a.tokensEntrada!==s.tokens)throw Error("CONTEO_GENERATIVO_DISCREPANTE");
   r.valida=true;a.resultado="valida";
   r.parada=r.inspeccion.alertas.length||("vigilancia" in r.inspeccion&&r.inspeccion.vigilancia?.pendientes.length)?"ALERTA":"REVISION_POR_POSICION";
   break;
  }catch(e){
   a.resultado=e instanceof Error&&/^(HTTP_\d+|RESPUESTA_INVALIDA|MEDICION_INCOMPLETA|CONTEO_GENERATIVO_DISCREPANTE)$/.test(e.message)?e.message:e instanceof Error&&["AbortError","TimeoutError"].includes(e.name)&&a.http===null?"timeout":"TRANSPORTE_O_EVALUACION_INVALIDA";
   if(k===0&&["HTTP_503","timeout"].includes(a.resultado)&&r.solicitudesAcumuladas<100)continue;
   r.parada=a.resultado;break;
  }finally{if(a.ms===null)a.ms=o.ahora()-t;guardar();}
 }
 guardar();return r;
}
export function crearTransporteGen(o:{clave:string;slot:Slot;solicitar:typeof fetch}){
 if(!o.clave||!o.clave.endsWith("pErg"))throw Error("CLAVE_NO_COINCIDE");
 let n=0;return async(body:string)=>{
  if(n>=2||body!==o.slot.body||hashR1(body)!==o.slot.sha256)throw Error("CUERPO_NO_AUTORIZADO");
  n++;return o.solicitar(ENDPOINT_GEN,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":o.clave},body,redirect:"error",cache:"no-store",signal:AbortSignal.timeout(20000)});
 };
}
