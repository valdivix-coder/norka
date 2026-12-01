import {hashR2} from "../referentes-r2/preparar-r2";
import {type Slot} from "../r3-3-offline/d2-ejecutor";
import {MODELO,ENDPOINT,PLAN,ADAPTADO} from "../d2-adaptador/transporte-real";
import {FRASE,type Estado,type Intento} from "./continuar";
export const ACTIVACION="docs/inteligencia/referentes-r2/d2/adaptador/ACTIVAR-CONTINUACION-D2.json";
export const ORIGINAL="d685758c8be2b6e7d386d89e6de246dbe7389ff94103493a2d1c28898aae7e09";
export const ORIGINAL_ZIP="00f1ace1ebb361c912c8bc3a2c40a383114fea398d0fce7d209b396318d4cbe6";
export type Act={activa:boolean;frase:string;modelo:string;desde:number;hasta:number;maxSolicitudesAdicionales:number;maxSolicitudesAcumuladas:number;maxReintentosTecnicos:number;reintento31Cuenta:boolean;countTokens:number;presupuestoAdicional:number;freeTier:boolean;planSha256:string;adaptadoSha256:string;checkpointOriginalSha256:string;commitCongelacion:string;ciOffline:number;politica:string};
export function validarActivacion(a:Act,c:{ref:string;attempt:string;parent:string;diff:string[];existia:boolean}){
 if(c.ref!=="refs/heads/d2-adaptador-offline"||c.attempt!=="1"||c.existia||c.diff.length!==1||c.diff[0]!==ACTIVACION||a.commitCongelacion!==c.parent||!/^[a-f0-9]{40}$/.test(c.parent))throw Error("ACTIVACION_NO_UNICA");
 if(!a.activa||a.frase!==FRASE||a.modelo!==MODELO||a.desde!==31||a.hasta!==160||a.maxSolicitudesAdicionales!==138||a.maxSolicitudesAcumuladas!==169||a.maxReintentosTecnicos!==8||a.reintento31Cuenta!==true||a.countTokens!==0||a.presupuestoAdicional!==0||!a.freeTier||a.planSha256!==PLAN||a.adaptadoSha256!==ADAPTADO||a.checkpointOriginalSha256!==ORIGINAL||!Number.isSafeInteger(a.ciOffline)||a.ciOffline<=0||a.politica!=="FREE-TIER-PERMANENTE")throw Error("ACTIVACION_NO_AUTORIZADA");
}
export function transporte(o:{clave:string;slots:readonly Slot[];solicitar:typeof fetch}){
 if(!o.clave||!o.clave.endsWith("pErg")||o.slots.length!==160)throw Error("CLAVE_O_PLAN");
 let ultima=30,repetible=false,n=0,reintentos=0;
 return async(s:Slot)=>{
  const q=o.slots[s.posicion-1],repite=s.posicion===ultima,esRetry=s.posicion===31||repite;
  if(s.posicion<31||s.posicion>160||!q||q.body!==s.body||q.sha256!==s.sha256||q.id!==s.id||q.brazo!==s.brazo||hashR2(s.body)!==q.sha256||n>=138||31+n>=169||(!repite&&s.posicion!==ultima+1)||(repite&&(!repetible||s.posicion===31))||(esRetry&&reintentos>=8))throw Error("CUERPO_NO_AUTORIZADO");
  if(esRetry)reintentos++;
  ultima=s.posicion;repetible=false;n++;
  try{
   const r=await o.solicitar(ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":o.clave},body:s.body,redirect:"error",cache:"no-store",signal:AbortSignal.timeout(20000)});
   const t=await r.text();
   if(t.includes(o.clave)||/AIza[0-9A-Za-z_-]{35}/.test(t))throw Error("SOSPECHA_EXPOSICION_CLAVE");
   if(r.status===503&&!esRetry)repetible=true;
   return new Response(t,{status:r.status});
  }catch(e){
   if(e instanceof Error&&e.name==="TimeoutError"){if(!esRetry)repetible=true;throw Error("TIMEOUT");}
   throw e;
  }
 };
}
type Historico={posicion:number;id:string;brazo:Slot["brazo"];shaEntrada:string;estado:string;http:number|null;ms:number|null;respuesta:string|null;shaRespuesta:string|null;medicion:unknown};
type Hora={posicion:number;finLog:string;inicioAproximado:string};
export function unir(original:Historico[],horas:Hora[],estado:Estado,slots:readonly Slot[]){
 if(original.length!==31||horas.length!==31||original.some((f,i)=>f.posicion!==i+1||f.id!==slots[i].id||f.brazo!==slots[i].brazo||f.shaEntrada!==slots[i].sha256||f.estado!==(i<30?"valida":"fallida")||f.http!==(i<30?200:503))||horas.some((h,i)=>h.posicion!==i+1||!Number.isFinite(Date.parse(h.inicioAproximado))||!Number.isFinite(Date.parse(h.finLog))))throw Error("ORIGINAL_INCOMPATIBLE");
 const porPosicion=slots.map(s=>{
  const h=original[s.posicion-1],hs=horas[s.posicion-1],nuevos=estado.intentos.filter(f=>f.posicion===s.posicion);
  const intentos=[...(h?[{...h,numeroEnPosicion:1,reintentoTecnico:false,inicio:hs.inicioAproximado,fin:hs.finLog,horaInicioAproximada:true}]:[]),...nuevos.map(f=>({...f,horaInicioAproximada:false}))];
  if(intentos.length>2||nuevos.some(f=>f.id!==s.id||f.brazo!==s.brazo||f.shaEntrada!==s.sha256)||s.posicion<=30&&nuevos.length)throw Error("CONTINUACION_INCOMPATIBLE");
  const valida=intentos.find(f=>f.estado==="valida");
  return {posicion:s.posicion,id:s.id,brazo:s.brazo,shaEntrada:s.sha256,intentos,estado:valida?"valida":intentos.at(-1)?.estado??"pendiente",respuestaValida:valida??null};
 });
 const pares=Array.from({length:80},(_,i)=>{
  const a=porPosicion[2*i],b=porPosicion[2*i+1];if(a.id!==b.id||a.brazo===b.brazo)throw Error("PAR_INVALIDO");
  const t=a.respuestaValida&&b.respuestaValida?Math.abs(Date.parse(a.respuestaValida.inicio)-Date.parse(b.respuestaValida.inicio)):null;
  return {id:a.id,posiciones:[a.posicion,b.posicion],completo:t!==null,separacionMs:t,mas30Min:t!==null&&t>1800000,inicioAproximado:!!(a.respuestaValida?.horaInicioAproximada||b.respuestaValida?.horaInicioAproximada)};
 });
 const validas=porPosicion.filter(x=>x.estado==="valida");
 return {porPosicion,pares,resumen:{validas:validas.length,paresCompletos:pares.filter(x=>x.completo).length,paresMas30Min:pares.filter(x=>x.mas30Min).map(x=>x.id),porBrazo:Object.fromEntries(["estructural","r2b"].map(b=>[b,validas.filter(x=>x.brazo===b).length])),solicitudesAcumuladas:estado.solicitudesAcumuladas,solicitudesAdicionales:estado.solicitudesAdicionales,reintentos:estado.reintentos,parada:estado.parada,countTokens:0}};
}
export const intentoSinClave=(x:Intento)=>({posicion:x.posicion,numeroEnPosicion:x.numeroEnPosicion,inicio:x.inicio,fin:x.fin,estado:x.estado,http:x.http,ms:x.ms});
