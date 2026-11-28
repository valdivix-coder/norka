// Candidate request construction only; no transport, key, fetch or generation.
import {solicitudV78,type ContextoV78} from "./gemini-sintetico-v7-8";
import {instruccionesCapturaV78,sufijoIndividualV78,sufijoLoteV78} from "./prompt-captura-v7-8";
export const VERSION_PROMPT_CAPTURA_V781="7.8.1" as const;
export const instruccionesCapturaV781=instruccionesCapturaV78
 .replace("Si una acción tiene varios beneficiarios, conserva una acción con persona null y baja;","Una gestión conjunta para varios beneficiarios sigue siendo una acción con persona null y baja; si el texto repite explícita o elípticamente el objeto para cada uno, son acciones distintas,")
 .replace("la finalidad gana al verbo.","la finalidad contextual gana al verbo; una tarea escolar es Colegio, una rutina personal no es mantenimiento de la casa; pelo/cuidado no identifica especie sin evidencia; si falta contexto suficiente, baja.")
 .replace("TÍTULO autónomo (repite objeto elíptico)","TÍTULO autónomo (repite el objeto elíptico solo si su antecedente es inequívoco; si no, baja)")
 .replace("No la bajes por ser propuesta ni por varias acciones.","«Cancelar» una cuota/servicio puede significar pagar o dar de baja: si no se aclara, baja sin inventar intención. No la bajes por ser propuesta ni por varias acciones.");
export function solicitudV781(corpus:ContextoV78,entradas:{id:number;texto:string}[]){
 const r=solicitudV78(corpus,entradas);
 return {...r,cuerpo:{...r.cuerpo,systemInstruction:{parts:[{text:instruccionesCapturaV781+"\n"+(entradas.length>1?sufijoLoteV78:sufijoIndividualV78)}]}}};
}
