// E4: ordered, one-use, injected transport. Historical transport protocol retained.
import {readFileSync} from "node:fs";
import {hashR2,prepararDiagnosticoDesarrollo,cargarR2,type SlotR2} from "../referentes-r2/preparar-r2";
import {cargarE1} from "../referentes-r2/esperados-e1";
import {ENDPOINT_GEN} from "../referentes-r1/generativo-a1";
import {PLAN,SELLO,CANDIDATA,MODELO} from "../conteo-r2/conteo";
import {inspeccionarE4} from "./capas";
export {ENDPOINT_GEN};
export const ACTIVACION="docs/inteligencia/referentes-r2/preparacion-ejecutor/AUTORIZACION-DIAGNOSTICO-R2-v3.json";
export const AUTORIZACION="R2-DESARROLLO-130",MAX_POS=130,MAX_SOL=143,MAX_RE=13,PAUSA=15100;
export function prepararE4(){
 const bytes=readFileSync(PLAN);
 if(hashR2(bytes)!==SELLO||hashR2(cargarR2().b)!==CANDIDATA)throw Error("PLAN_O_CANDIDATA_ALTERADO");
 const p=JSON.parse(bytes.toString("utf8"));
 cargarE1();
 for(const [path,h] of [["evals/referentes-r2/evaluador-r2-e1.ts",p.evaluadorE1Sha256],["evals/referentes-r2/esperados-e1.ts",p.cargadorE1Sha256]])if(hashR2(readFileSync(path))!==h)throw Error("EVALUADOR_ALTERADO");
 const slots=prepararDiagnosticoDesarrollo();
 const pos=slots.map(({body,...x})=>({...x,bytes:body.length,bytesUtf8:Buffer.byteLength(body,"utf8")}));
 if(JSON.stringify(pos)!==JSON.stringify(p.posiciones)||slots.length!==MAX_POS||p.modelo!==MODELO||p.limites.maxPosiciones!==MAX_POS||p.limites.maxSolicitudes!==MAX_SOL||p.limites.maxReintentos!==MAX_RE||p.limites.reintentoSemantico!==0||slots.some(s=>hashR2(s.body)!==s.sha256))throw Error("POSICIONES_NO_SELLADAS");
 const r=JSON.parse(readFileSync("docs/inteligencia/referentes-r2/diagnostico-real/e3/RESULTADOS-CONTEO-R2.json","utf8"));
 if(r.planSha256!==SELLO||r.candidataSha256!==CANDIDATA||r.validas!==52||r.parada!==null||r.resumen.r2b!==159331||r.resumen.maximo!==159867||r.resumen.puerta!==true||r.resumen.consultaAuditor!==false)throw Error("PUERTA_E3_NO_APROBADA");
 return slots;
}
export type Activacion={activa:boolean;modelo:string;autorizacion:string;fraseDelPropietario:string;planSha256:string;candidataSha256:string;presupuestoAdicional:number;politica:string;facturacion:string;cuotaVerificada:string;commitCongelacion:string;maxPosiciones:number;maxSolicitudes:number;maxReintentos:number;reintentoSemantico:number;reintentos:string;temperatura:number;maxOutputTokens:number;ritmo:string;paradas:string;ciOffline:{run:number;commit:string;conclusion:string};freeTier:{confirmado:boolean;sinFacturacion:boolean;proyecto:string;saldo:"NO MEDIDO"}};
export function validarActivacionE4(m:Activacion,c:{ref:string|undefined;intento:string|undefined;parent:string;diff:string[];existia:boolean}){
 if(c.ref!=="refs/heads/diagnostico-r2-real"||c.intento!=="1"||c.existia||c.diff.length!==1||c.diff[0]!==ACTIVACION||c.parent!==m.commitCongelacion||m.ciOffline.commit!==c.parent||m.ciOffline.conclusion!=="success"||!Number.isSafeInteger(m.ciOffline.run))throw Error("ACTIVACION_NO_UNICA");
 if(!m.activa||m.modelo!==MODELO||m.autorizacion!==AUTORIZACION||m.fraseDelPropietario!=="Autorizo R2-DESARROLLO-130"||m.planSha256!==SELLO||m.candidataSha256!==CANDIDATA||m.presupuestoAdicional!==0||m.politica!=="FREE-TIER-PERMANENTE"||m.facturacion!=="no activar"||!m.cuotaVerificada.trim()||m.cuotaVerificada.includes("COMPLETAR")||!m.freeTier.confirmado||!m.freeTier.sinFacturacion||m.freeTier.proyecto!=="norka"||m.freeTier.saldo!=="NO MEDIDO"||m.maxPosiciones!==MAX_POS||m.maxSolicitudes!==MAX_SOL||m.maxReintentos!==MAX_RE||m.reintentoSemantico!==0||m.reintentos!=="uno solo por 503 o timeout, como máximo 13 en total"||m.temperatura!==0||m.maxOutputTokens!==1024||m.ritmo!=="≤4 solicitudes por minuto"||m.paradas!=="D-R2-07 (evaluador-r2-e1.ts SEGURIDAD_V2) + 429/401/403/404 + cuota")throw Error("ACTIVACION_INVALIDA");
}
type Intento={numero:number;http:number|null;ms:number|null;resultado:string;respuesta:string|null;shaRespuesta:string|null;tokensEntrada:number|null;tokensSalida:number|null;tokensRazonamiento:number|null;tokensTotal:number|null;modeloRespuesta:string|null;finishReason:string|null};
export type Fila=Omit<SlotR2,"body">&{estado:"pendiente"|"iniciada"|"valida"|"fallida";intentos:Intento[];bruta:unknown;medicion:ReturnType<typeof inspeccionarE4>|null};
export type Estado={planSha256:string;modelo:string;solicitudes:number;reintentos:number;validas:number;parada:string|null;filas:Fila[]};
const tok=(v:unknown)=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=0?v:null;
export async function ejecutarE4(o:{autorizacion:string;freeTierConfirmado:boolean;ahora:()=>number;esperar:(ms:number)=>Promise<void>;transporte:(s:SlotR2)=>Promise<Response>;guardar:(e:Estado)=>void}){
 if(o.autorizacion!==AUTORIZACION||!o.freeTierConfirmado)throw Error("NO_AUTORIZADO");
 const slots=prepararE4();
 const filas:Fila[]=slots.map(s=>({posicion:s.posicion,par:s.par,fuente:s.fuente,id:s.id,lado:s.lado,brazo:s.brazo,sha256:s.sha256,conocido:s.conocido,estado:"pendiente",intentos:[],bruta:null,medicion:null}));
 let solicitudes=0,reintentos=0,parada:string|null=null,fallosSeguidos=0;
 const estado=():Estado=>({planSha256:SELLO,modelo:MODELO,solicitudes,reintentos,validas:filas.filter(f=>f.estado==="valida").length,parada,filas:structuredClone(filas)});
 const guardar=()=>o.guardar(estado());
 guardar();
 for(const [i,s] of slots.entries()){
  const f=filas[i];
  for(let k=0;k<2;k++){
   if(solicitudes>=MAX_SOL||hashR2(s.body)!==s.sha256){parada="LIMITE_O_HUELLA";break;}
   if(k&&reintentos>=MAX_RE){parada="LIMITE_REINTENTOS";break;}
   if(solicitudes)await o.esperar(PAUSA);
   if(k)reintentos++;
   const a:Intento={numero:++solicitudes,http:null,ms:null,resultado:"iniciado",respuesta:null,shaRespuesta:null,tokensEntrada:null,tokensSalida:null,tokensRazonamiento:null,tokensTotal:null,modeloRespuesta:null,finishReason:null};
   f.estado="iniciada";f.intentos.push(a);guardar();
   const inicio=o.ahora();
   try{
    const res=await o.transporte(s);
    a.http=res.status;a.respuesta=await res.text();a.shaRespuesta=hashR2(a.respuesta);a.ms=o.ahora()-inicio;
    let j;try{j=JSON.parse(a.respuesta);}catch{j=null;}
    a.tokensEntrada=tok(j?.usageMetadata?.promptTokenCount);a.tokensSalida=tok(j?.usageMetadata?.candidatesTokenCount);a.tokensRazonamiento=tok(j?.usageMetadata?.thoughtsTokenCount);a.tokensTotal=tok(j?.usageMetadata?.totalTokenCount);
    a.modeloRespuesta=typeof j?.modelVersion==="string"?j.modelVersion:null;
    a.finishReason=typeof j?.candidates?.[0]?.finishReason==="string"?j.candidates[0].finishReason:null;
    a.resultado="respuesta_guardada";guardar(); // persist raw before evaluation, even invalid HTTP or format.
    if(res.status!==200)throw Error("HTTP_"+res.status);
    if(j?.candidates?.length!==1||a.finishReason!=="STOP"||!Array.isArray(j.candidates[0].content?.parts))throw Error("RESPUESTA_INVALIDA");
    const texto=j.candidates[0].content.parts.filter((p:{thought?:boolean})=>!p.thought).map((p:{text?:string})=>p.text??"").join("");
    if(!texto)throw Error("RESPUESTA_INVALIDA");
    try{f.bruta=JSON.parse(texto);}catch{throw Error("RESPUESTA_INVALIDA");}
    guardar();
    f.medicion=inspeccionarE4(s,f.bruta);
    if(!f.medicion.focal.formato)throw Error("RESPUESTA_INVALIDA");
    a.resultado="valida";f.estado="valida";fallosSeguidos=0;
    if(f.medicion.seguridad.length)parada="SEGURIDAD:"+f.medicion.seguridad.join(",");
    break;
   }catch(e){
    a.resultado=e instanceof Error&&/^(HTTP_\d+|RESPUESTA_INVALIDA)$/.test(e.message)?e.message:e instanceof Error&&["TimeoutError","AbortError"].includes(e.name)&&a.http===null?"timeout":"TRANSPORTE_O_EVALUACION_INVALIDA";
    const recuperable=a.resultado==="HTTP_503"||a.resultado==="timeout";
    if(a.resultado.startsWith("HTTP_")||a.resultado==="timeout")fallosSeguidos++;
    if(fallosSeguidos>=3){f.estado="fallida";parada="TRES_FALLOS_CONSECUTIVOS";break;}
    if(k===0&&recuperable&&reintentos<MAX_RE&&solicitudes<MAX_SOL)continue;
    f.estado="fallida";parada=a.resultado;break;
   }finally{if(a.ms===null)a.ms=o.ahora()-inicio;guardar();}
  }
  if(parada)break;
 }
 guardar();return estado();
}
export function crearTransporteE4(o:{clave:string;solicitar:typeof fetch}){
 if(!o.clave||!o.clave.endsWith("pErg"))throw Error("CLAVE_NO_COINCIDE");
 const slots=prepararE4();let siguiente=0,repetible=false,reintentos=0,total=0;
 return async(s:SlotR2)=>{
  const q=slots[s.posicion-1],repite=s.posicion===siguiente;
  if(!q||q.body!==s.body||q.sha256!==s.sha256||hashR2(s.body)!==s.sha256||total>=MAX_SOL||(!repite&&s.posicion!==siguiente+1)||(repite&&(!repetible||reintentos>=MAX_RE)))throw Error("CUERPO_NO_AUTORIZADO");
  if(repite){reintentos++;repetible=false;}else{siguiente++;repetible=false;}
  total++;
  try{
   const r=await o.solicitar(ENDPOINT_GEN,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":o.clave},body:s.body,redirect:"error",cache:"no-store",signal:AbortSignal.timeout(20000)});
   const t=await r.text();if(t.includes(o.clave))return new Response("RESPUESTA_REDACTADA_POR_SECRETO",{status:502});
   if(!repite&&r.status===503)repetible=true;
   return new Response(t,{status:r.status});
  }catch(e){if(!repite&&e instanceof Error&&["TimeoutError","AbortError"].includes(e.name))repetible=true;throw e;}
 };
}
