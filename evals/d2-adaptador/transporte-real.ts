// New transport/activation wrapper; imports frozen D2 executor unchanged.
import {readFileSync} from "node:fs";
import {hashR2} from "../referentes-r2/preparar-r2";
import {prepararD2,type Slot,type Activacion} from "../r3-3-offline/d2-ejecutor";
export const MODELO="gemini-3.5-flash-lite";
export const ENDPOINT="https://generativelanguage.googleapis.com/v1beta/models/"+MODELO+":generateContent";
export const SEED="020c459406e71a04fb17864f6872a62fc060270d85fb881b90281ae42cca1702";
export const PLAN="b336b6f82e726a48adb5f5013f0ee4dc14f31768e7a5bde6665facba36125e80";
export const ADAPTADO="5ff7e7b6925a135b6ddf9b2e0f0b17f054384800ddf61c6d26001095cbc1b2f6";
export const ACTIVACION="docs/inteligencia/referentes-r2/d2/adaptador/ACTIVAR-R3-D2-160.json";
export const PLANFILE="docs/inteligencia/referentes-r2/d2/adaptador/originales/PLAN-D2-HUELLAS.json";
export const PLANFILE_SHA="40840b9598bed4fd28d50e5005fe40d2ea88904920f4b600876551885a86f7b6";
export type Act=Activacion&{modelo:string;ciPreflight:number;ciCongelacion:number;ciArnes:number;countTokens:0;frasePropietario:string;politica:string};
export function validarAct(a:Act,c:{ref:string;attempt:string;parent:string;diff:string[];existia:boolean}){
 if(c.ref!=="refs/heads/d2-adaptador-offline"||c.attempt!=="1"||c.existia||c.diff.length!==1||c.diff[0]!==ACTIVACION||a.commitCongelacion!==c.parent||!/^[a-f0-9]{40}$/.test(c.parent))throw Error("D2_ACTIVACION_NO_UNICA");
 if(!a.activa||a.frase!=="Autorizo R3-D2-160"||a.frasePropietario!=="Autorizo R3-D2-160"||a.generaciones!==160||a.maxSolicitudes!==160||a.reintentos!==0||a.countTokens!==0||a.presupuestoAdicional!==0||a.freeTier!==true||a.modelo!==MODELO||a.planSha256!==PLAN||a.selloD2!==ADAPTADO||a.ciPreflight!==46560014401||a.ciArnes!==46560014141||!Number.isSafeInteger(a.ciCongelacion)||a.politica!=="FREE-TIER-PERMANENTE")throw Error("D2_ACTIVACION_INVALIDA");
}
export function planReal(bytes:Buffer,planBytes=readFileSync(PLANFILE)){
 if(hashR2(bytes)!==ADAPTADO||hashR2(planBytes)!==PLANFILE_SHA)throw Error("D2_HUELLA");
 const p=prepararD2(bytes,ADAPTADO),j=JSON.parse(bytes.toString("utf8")),ids=j.capturas.map((c:{id:string})=>c.id);
 const ord=Array.from({length:80},(_,i)=>i).sort((a,b)=>hashR2(SEED+":pares:"+a).localeCompare(hashR2(SEED+":pares:"+b))||a-b);
 const first=parseInt(hashR2(SEED+":brazo").slice(0,2),16)%2;
 const slots=ord.flatMap((i,k)=>{
  const a=(first+k)%2===0?["estructural","r2b"]:["r2b","estructural"];
  return a.map((brazo,l)=>({...p.slots.find(s=>s.id===ids[i]&&s.brazo===brazo)!,posicion:k*2+l+1}));
 });
 const posiciones=slots.map(({posicion,id,brazo,sha256})=>({posicion,id,brazo,sha256}));
 const saved=JSON.parse(planBytes.toString("utf8"));
 if(saved.semilla!==SEED||saved.adaptadoSha256!==ADAPTADO||saved.planSha256!==PLAN||hashR2(JSON.stringify(posiciones))!==PLAN||JSON.stringify(posiciones)!==JSON.stringify(saved.posiciones)||slots.length!==160||new Set(slots.map(s=>s.sha256)).size!==160||slots.some(s=>hashR2(s.body)!==s.sha256))throw Error("D2_PLAN_NO_CONGELADO");
 return {slots,planSha256:PLAN,sello:ADAPTADO};
}
export function transporteD2(o:{clave:string;slots:readonly Slot[];solicitar:typeof fetch}){
 if(!o.clave||!o.clave.endsWith("pErg")||o.slots.length!==160)throw Error("CLAVE_O_PLAN_NO_COINCIDE");
 let n=0;
 return async(s:Slot)=>{
  const q=o.slots[n];
  if(n>=160||!q||s.posicion!==n+1||q.posicion!==s.posicion||q.id!==s.id||q.brazo!==s.brazo||q.sha256!==s.sha256||q.body!==s.body||hashR2(s.body)!==q.sha256)throw Error("D2_CUERPO_NO_AUTORIZADO");
  n++;
  const r=await o.solicitar(ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":o.clave},body:s.body,redirect:"error",cache:"no-store",signal:AbortSignal.timeout(20000)});
  const t=await r.text();
  if(t.includes(o.clave)||/AIza[0-9A-Za-z_-]{35}/.test(t))throw Error("SOSPECHA_EXPOSICION_CLAVE");
  if(r.status===200){let modelo:unknown;try{modelo=JSON.parse(t).modelVersion;}catch{/* frozen executor handles invalid JSON */}
   if(typeof modelo==="string"&&modelo!==MODELO)throw Error("MODELO_NO_COINCIDE");}
  return new Response(t,{status:r.status});
 };
}
