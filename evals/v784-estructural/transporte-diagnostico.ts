// Restricted transport. Does not run at import; the live workflow remains disarmed.
import {createHash} from "node:crypto";
import {cargarDiagnostico,verificarCuotaDiagnostico,type CuotaDiagnostico} from "./diagnostico";
import {MODELO} from "../preflight-b-compacta";
const sha=(s:string)=>createHash("sha256").update(s).digest("hex");
export type ConteoDiagnostico={modelo:string;endpoint:"countTokens";filas:{id:string;brazo:string;sha256:string;tokens:number}[]};
export function validarConteoDiagnostico(c:ConteoDiagnostico){
 const slots=cargarDiagnostico();
 if(c.modelo!==MODELO||c.endpoint!=="countTokens"||!Array.isArray(c.filas)||c.filas.length!==50||new Set(c.filas.map(x=>x.id+":"+x.brazo)).size!==50)throw Error("CONTEO_DIAGNOSTICO_INCOMPLETO");
 for(const s of slots){
  const f=c.filas.find(x=>x.id===s.id&&x.brazo===s.brazo);
  if(!f||f.sha256!==s.sha256||!Number.isSafeInteger(f.tokens)||f.tokens<1)throw Error("CONTEO_DIAGNOSTICO_NO_RESPALDADO");
 }
 return Math.max(...c.filas.map(x=>x.tokens));
}
export function crearTransporteDiagnostico({clave,cuota,conteo,ahora,solicitar}:{clave:string;cuota:CuotaDiagnostico;conteo:ConteoDiagnostico;ahora:()=>number;solicitar:typeof fetch}){
 const slots=cargarDiagnostico(),max=validarConteoDiagnostico(conteo);
 if(!clave||!clave.endsWith("pErg"))throw Error("CLAVE_PROYECTO_NO_COINCIDE");
 // Reserve additional input headroom for provider metadata/schema differences. This is a
 // conservative operating ceiling, not a measured token count.
 if(cuota.maxEntradaVerificada!==max)throw Error("MAXIMO_ENTRADA_NO_COINCIDE");
 verificarCuotaDiagnostico(cuota,ahora());
 if(cuota.tpmDisponible<4*(max+4096))throw Error("MARGEN_TPM_INSUFICIENTE");
 const hashes=new Set(slots.map(s=>s.sha256));
 const endpoint="https://generativelanguage.googleapis.com/v1beta/models/"+MODELO+":generateContent";
 let llamadas=0;
 return async(cuerpo:string)=>{
  if(!hashes.has(sha(cuerpo)))throw Error("CUERPO_NO_AUTORIZADO");
  if(llamadas>=100)throw Error("LIMITE_INTENTOS");
  llamadas++;
  return solicitar(endpoint,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":clave},body:cuerpo,redirect:"error",cache:"no-store",signal:AbortSignal.timeout(20000)});
 };
}
