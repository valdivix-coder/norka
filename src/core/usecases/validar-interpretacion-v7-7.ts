import {validarV76} from "./validar-interpretacion-v7-6";
import {norm} from "./validar-interpretacion-v7";
import type {ContextoV74} from "./validar-interpretacion-v7-4";
import type {SalidaInternaV71} from "../contracts/interpretacion-interna-v7-1";

// Evidencia de fecha, sin confundir intervalos, horas o cantidades con un día.
// El alcance es el texto de la captura, como prescribe C3; no resuelve correferencias.
export function hayFechaExplicita(texto:string):boolean {
 const t=norm(texto).replace(/\b(?:de|por|en) la manana\b/g,"");
 return /\b(?:hoy|manana|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b|\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?\b|\b(?:el|dia|del) (?:0?[1-9]|[12]\d|3[01])\b/.test(t);
}

export function validarV77(interna:SalidaInternaV71,c:ContextoV74){
 const r=validarV76(interna,c);
 if(hayFechaExplicita(c.texto))return r;
 for(const [indice,e] of r.publica.elementos.entries()){
   // También se protege una recurrencia recibida que la base no pueda representar.
   if(!(interna.elementos[indice].recurrencia||e.recurrencia)||e.plazo_fecha===null)continue;
   e.plazo_fecha=null;
   e.confianza="baja";
   r.ajustes.push({indice,campo:"plazo_fecha",motivo:"fecha_sin_evidencia_en_recurrencia"});
 }
 return r;
}
