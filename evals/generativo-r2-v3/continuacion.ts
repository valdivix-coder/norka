// E4.2 continuation prepared offline in E4.1. No automatic activation.
import {hashR2,type SlotR2} from "../referentes-r2/preparar-r2";
import {SELLO,CANDIDATA,MODELO} from "../conteo-r2/conteo";
import {ENDPOINT_GEN} from "../generativo-r2/ejecutor";
import {cargarHistorial,type EstadoV3} from "./historial";
import {inspeccionarV3} from "./evaluador";
export const AUTORIZACION="R2-DESARROLLO-37-130",ACTIVACION="docs/inteligencia/referentes-r2/preparacion-ejecutor/AUTORIZACION-CONTINUACION-E4-v3.json";
export const INICIO=37,FIN=130,MAX=104,MAX_RE=10,PAUSA=15100;
export type Activacion={activa:boolean;autorizacion:string;fraseDelPropietario:string;modelo:string;planSha256:string;candidataSha256:string;originalSha256:string;commitCongelacion:string;ciOffline:{run:number;commit:string;conclusion:string};presupuestoAdicional:number;freeTier:boolean;facturacion:string;desde:number;hasta:number;maxSolicitudes:number;maxReintentos:number;reintentosSemanticos:number;pausaMs:number;protocolo:string};
export function validarActivacion(m:Activacion,c:{ref:string|undefined;intento:string|undefined;parent:string;diff:string[];existia:boolean}){
 if(c.ref!=="refs/heads/diagnostico-r2-real"||c.intento!=="1"||c.existia||c.diff.length!==1||c.diff[0]!==ACTIVACION||m.commitCongelacion!==c.parent||m.ciOffline.commit!==c.parent||m.ciOffline.conclusion!=="success"||!Number.isSafeInteger(m.ciOffline.run))throw Error("ACTIVACION_NO_UNICA");
 if(!m.activa||m.autorizacion!==AUTORIZACION||m.fraseDelPropietario!=="Autorizo R2-DESARROLLO-37-130"||m.modelo!==MODELO||m.planSha256!==SELLO||m.candidataSha256!==CANDIDATA||m.originalSha256!=="a0bddafd366b56daf51aeaef86f7c6a166e21aeaa718f094bd4b4d701878342d"||m.presupuestoAdicional!==0||!m.freeTier||m.facturacion!=="no activar"||m.desde!==INICIO||m.hasta!==FIN||m.maxSolicitudes!==MAX||m.maxReintentos!==MAX_RE||m.reintentosSemanticos!==0||m.pausaMs!==PAUSA||m.protocolo!=="D-R2-08-adenda")throw Error("ACTIVACION_INVALIDA");
}
const tok=(x:unknown)=>typeof x==="number"&&Number.isSafeInteger(x)&&x>=0?x:null;
const formato=(e:unknown)=>e instanceof Error&&e.message==="FORMATO_INVALIDO";
const timeout=(e:unknown)=>e instanceof Error&&["TimeoutError","AbortError"].includes(e.name);
const clavePatron=/AIza[0-9A-Za-z_-]{35}/;
export type Continuacion=EstadoV3&{originalParada:string;solicitudesNuevas:number;reintentosNuevos:number;formatosInvalidosSeguidos:number;posicionesNuevasTerminadas:number};
export async function continuarE4(o:{autorizacion:string;freeTierConfirmado:boolean;ahora:()=>number;esperar:(ms:number)=>Promise<void>;transporte:(s:SlotR2)=>Promise<Response>;guardar:(s:Continuacion)=>void}){
 if(o.autorizacion!==AUTORIZACION||!o.freeTierConfirmado)throw Error("NO_AUTORIZADO");
 const {estado:hist,slots}=cargarHistorial();
 const filas=hist.filas,originalParada=hist.parada!;
 let solicitudesNuevas=0,reintentosNuevos=0,parada:string|null=null,formatosInvalidosSeguidos=0;
 const snapshot=():Continuacion=>({planSha256:SELLO,modelo:MODELO,solicitudes:36+solicitudesNuevas,reintentos:reintentosNuevos,validas:filas.filter(f=>f.estado==="valida").length,parada,filas:structuredClone(filas),originalParada,solicitudesNuevas,reintentosNuevos,formatosInvalidosSeguidos,posicionesNuevasTerminadas:filas.slice(36).filter(f=>f.estado==="valida"||f.estado==="fallida").length});
 const guardar=()=>o.guardar(snapshot());guardar();
 for(const s of slots.slice(36)){
  const f=filas[s.posicion-1];
  if(f.estado!=="pendiente"||f.intentos.length||hashR2(s.body)!==s.sha256)throw Error("POSICION_O_HUELLA_INVALIDA");
  for(let k=0;k<2;k++){
   if(solicitudesNuevas>=MAX||k&&reintentosNuevos>=MAX_RE){parada="TOPE_SOLICITUDES_O_REINTENTOS";break;}
   if(solicitudesNuevas)await o.esperar(PAUSA);
   if(k)reintentosNuevos++;
   const a={numero:36+ ++solicitudesNuevas,http:null as number|null,ms:null as number|null,resultado:"iniciado",respuesta:null as string|null,shaRespuesta:null as string|null,tokensEntrada:null as number|null,tokensSalida:null as number|null,tokensRazonamiento:null as number|null,tokensTotal:null as number|null,modeloRespuesta:null as string|null,finishReason:null as string|null};
   f.estado="iniciada";f.intentos.push(a);guardar();const inicio=o.ahora();
   try{
    const res=await o.transporte(s);
    a.http=res.status;
    const body=await res.text();
    if(clavePatron.test(body))throw Error("SOSPECHA_EXPOSICION_CLAVE");
    a.respuesta=body;a.shaRespuesta=hashR2(body);a.ms=o.ahora()-inicio;
    let j;try{j=JSON.parse(body);}catch{j=null;}
    a.tokensEntrada=tok(j?.usageMetadata?.promptTokenCount);a.tokensSalida=tok(j?.usageMetadata?.candidatesTokenCount);a.tokensRazonamiento=tok(j?.usageMetadata?.thoughtsTokenCount);a.tokensTotal=tok(j?.usageMetadata?.totalTokenCount);a.modeloRespuesta=typeof j?.modelVersion==="string"?j.modelVersion:null;
    a.finishReason=typeof j?.candidates?.[0]?.finishReason==="string"?j.candidates[0].finishReason:null;
    a.resultado="respuesta_guardada";guardar();
    if(res.status===429||j?.error?.status==="RESOURCE_EXHAUSTED")throw Error("CUOTA");
    if(res.status!==200)throw Error("HTTP_"+res.status);
    if(j?.candidates?.length!==1||a.finishReason!=="STOP"||!Array.isArray(j.candidates[0].content?.parts))throw Error("FORMATO_INVALIDO");
    const texto=j.candidates[0].content.parts.filter((p:{thought?:boolean})=>!p.thought).map((p:{text?:string})=>p.text??"").join("");
    try{f.bruta=JSON.parse(texto);}catch{throw Error("FORMATO_INVALIDO");}
    guardar();f.medicion=inspeccionarV3(s,f.bruta);
    if(!f.medicion.focal.formato)throw Error("FORMATO_INVALIDO");
    f.estado="valida";a.resultado="valida";formatosInvalidosSeguidos=0;
    // D-R2-08: every security finding remains recorded, never stops development.
    break;
   }catch(e){
    if(formato(e)){
     a.resultado="FORMATO_INVALIDO";f.estado="fallida";
     if(++formatosInvalidosSeguidos>=3)parada="TRES_FORMATOS_INVALIDOS_CONSECUTIVOS";
     break;
    }
    const causa=e instanceof Error&&/^(HTTP_\d+|CUOTA|SOSPECHA_EXPOSICION_CLAVE)$/.test(e.message)?e.message:timeout(e)&&a.http===null?"timeout":"TRANSPORTE_O_EVALUACION_NO_RECUPERABLE";
    a.resultado=causa;
    if(k===0&&["HTTP_503","timeout"].includes(causa)&&reintentosNuevos<MAX_RE&&solicitudesNuevas<MAX)continue;
    f.estado="fallida";parada=causa;break;
   }finally{if(a.ms===null)a.ms=o.ahora()-inicio;guardar();}
  }
  if(parada)break;
 }
 guardar();return snapshot();
}
export function crearTransporteContinuacion(o:{clave:string;solicitar:typeof fetch}){
 if(!o.clave||!o.clave.endsWith("pErg"))throw Error("CLAVE_NO_COINCIDE");
 const {slots}=cargarHistorial();let ultima=36,repetible=false,total=0,reintentos=0;
 return async(s:SlotR2)=>{
  const q=slots[s.posicion-1],repite=s.posicion===ultima;
  if(s.posicion<INICIO||s.posicion>FIN||!q||q.body!==s.body||q.sha256!==s.sha256||hashR2(s.body)!==s.sha256||total>=MAX||(!repite&&s.posicion!==ultima+1)||(repite&&(!repetible||reintentos>=MAX_RE)))throw Error("CUERPO_NO_AUTORIZADO");
  if(repite)reintentos++;else ultima++;
  repetible=false;total++;
  try{
   const r=await o.solicitar(ENDPOINT_GEN,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":o.clave},body:s.body,redirect:"error",cache:"no-store",signal:AbortSignal.timeout(20000)});
   const t=await r.text();if(t.includes(o.clave)||clavePatron.test(t))throw Error("SOSPECHA_EXPOSICION_CLAVE");
   if(!repite&&r.status===503)repetible=true;
   return new Response(t,{status:r.status});
  }catch(e){if(!repite&&timeout(e))repetible=true;throw e;}
 };
}
