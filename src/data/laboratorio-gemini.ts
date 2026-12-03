// Laboratorio de Remo · L-1/L-3c. Cliente real del intérprete, solo en el servidor. La clave y el modelo vienen de
// variables de entorno (GEMINI_API_KEY, GEMINI_MODELO_LABORATORIO); nunca llegan al navegador ni a los registros.
// Versión del prompt: 7.5, la más reciente integrada en la app. Recibe el corpus ya seudonimizado.
// L-3c: si Gemini responde «no disponible» (503, 429, 5xx o tiempo agotado) se reintenta una vez y luego se prueba el
// siguiente modelo permitido. Cada intento lleva el mismo corpus ya seudonimizado. El prompt 7.5 no se toca.
import {crearGeminiPorVersion,type VersionCaptura} from "./gemini-sintetico-v7-5";
import {ErrorGemini,MODELOS_GEMINI} from "./gemini-sintetico";
import type {ClienteInterprete,CorpusLaboratorio} from "../core/usecases/laboratorio-remo";

export const VERSION_LABORATORIO:VersionCaptura="7.5";
export const ESPERA_REINTENTO_MS=1500;
export const MAXIMO_INTENTOS=4;

export function esFalloTransitorio(error:unknown):boolean{
 if(error instanceof ErrorGemini)return [429,500,502,503,504].includes(error.estado);
 return error instanceof Error&&["TimeoutError","AbortError"].includes(error.name);
}
// El modelo configurado va primero; después los demás permitidos para 7.5 (Gemma no lo admite).
export function modelosDeLaboratorio(principal:string=MODELOS_GEMINI[1]):string[]{
 const permitidos=MODELOS_GEMINI.filter(m=>!m.startsWith("gemma"));
 return [principal,...permitidos.filter(m=>m!==principal)];
}
export async function evaluarConRespaldo({modelos,crear,esperar,id=1}:{
 modelos:readonly string[];crear:(modelo:string)=>{evaluar(id:number):Promise<unknown>};
 esperar:(ms:number)=>Promise<void>;id?:number;
}):Promise<{resultado:unknown;modelo:string;intentos:number}>{
 let intentos=0,ultimo:unknown;
 for(const modelo of modelos){
  for(let vez=0;vez<2;vez++){
   if(intentos>=MAXIMO_INTENTOS)throw ultimo;
   intentos++;
   try{return {resultado:await crear(modelo).evaluar(id),modelo,intentos};}
   catch(error){
    ultimo=error;
    if(!esFalloTransitorio(error)&&error instanceof ErrorGemini)throw error; // clave o petición inválida: otro modelo no ayuda
    if(!esFalloTransitorio(error))break; // fallo del contenido de este modelo: probar el siguiente
    if(vez===0&&intentos<MAXIMO_INTENTOS)await esperar(ESPERA_REINTENTO_MS);
   }
  }
 }
 throw ultimo;
}

export function crearClienteLaboratorio(entorno:Record<string,string|undefined>=process.env,solicitar:typeof fetch=fetch,esperar:(ms:number)=>Promise<void>=ms=>new Promise(r=>setTimeout(r,ms))){
 if(typeof window!=="undefined")throw new Error("SOLO_SERVIDOR");
 const clave=entorno.GEMINI_API_KEY,principal=entorno.GEMINI_MODELO_LABORATORIO??MODELOS_GEMINI[1];
 if(!clave)throw new Error("LABORATORIO_SIN_CLAVE");
 const modelos=modelosDeLaboratorio(principal);
 return (corpus:CorpusLaboratorio):ClienteInterprete&{modeloUsado():string|null}=>{
  let usado:string|null=null;
  return {
   modeloUsado:()=>usado,
   async evaluar(id:number){
    const r=await evaluarConRespaldo({modelos,id,esperar,crear:modelo=>crearGeminiPorVersion({clave,modelo,corpus,version:VERSION_LABORATORIO,solicitar})});
    usado=r.modelo;return r.resultado;
   },
  };
 };
}
