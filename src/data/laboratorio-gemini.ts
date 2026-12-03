// Laboratorio de Remo · L-1. Cliente real del intérprete, solo en el servidor. La clave y el modelo vienen de
// variables de entorno (GEMINI_API_KEY, GEMINI_MODELO_LABORATORIO); nunca llegan al navegador ni a los registros.
// Versión del prompt: 7.5, la más reciente integrada en la app. Recibe el corpus ya seudonimizado.
import {crearGeminiPorVersion,type VersionCaptura} from "./gemini-sintetico-v7-5";
import {MODELOS_GEMINI} from "./gemini-sintetico";
import type {ClienteInterprete,CorpusLaboratorio} from "../core/usecases/laboratorio-remo";

export const VERSION_LABORATORIO:VersionCaptura="7.5";
export function crearClienteLaboratorio(entorno:Record<string,string|undefined>=process.env,solicitar:typeof fetch=fetch){
 if(typeof window!=="undefined")throw new Error("SOLO_SERVIDOR");
 const clave=entorno.GEMINI_API_KEY,modelo=entorno.GEMINI_MODELO_LABORATORIO??MODELOS_GEMINI[1];
 if(!clave)throw new Error("LABORATORIO_SIN_CLAVE");
 return (corpus:CorpusLaboratorio):ClienteInterprete=>crearGeminiPorVersion({clave,modelo,corpus,version:VERSION_LABORATORIO,solicitar});
}
