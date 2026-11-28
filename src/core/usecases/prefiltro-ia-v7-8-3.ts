import {debeOmitirIA,type MotivoPrefiltro} from "./prefiltro-ia";
import {analizar783,canon} from "./analizador-v7-8-3";
// Curated generic medication classes and common generic names; not a clinical recommendation.
const farmacos=/\b(?:medicamentos?|remedios?|jarabes?|comprimidos?|capsulas?|pastillas?|tabletas?|supositorios?|puffs?|insulina|antibioticos?|inhalador(?:es)?|gotas|farmacos?|pomadas?|inyecciones?|paracetamol|ibuprofeno|amoxicilina|salbutamol|loratadina|metformina|losartan|omeprazol|cetirizina|naproxeno|clonazepam|sertralina|escitalopram)\b/;
const administrar=/\b(?:dar|poner|tomar|administrar|inyectar|aplicar|medicar|suministrar)(?:se|le|les|lo|la|los|las|selo|sela|selos|selas)?\b/;
const compra=/\b(?:comprar|buscar|retirar|conseguir|cotizar)(?:le|les|lo|la|los|las)?\b/;
export function debeOmitirIAV3(texto:string):{omitir:boolean;motivo:MotivoPrefiltro|null}{
 const t=texto.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
 const r=(motivo:MotivoPrefiltro)=>({omitir:true,motivo});
 const anterior=debeOmitirIA(texto);
 if(anterior.motivo==="rut"||anterior.motivo==="correo"||anterior.motivo==="tarjeta_cuenta")return anterior;
 if(/\b(?:clave|contrasena|pin)\b.*\b(?:banco|cuenta|tarjeta)\b|\b(?:banco|cuenta|tarjeta)\b.*\b(?:clave|contrasena|pin)\b/.test(t))return r("tarjeta_cuenta");
 if(/\b(?:cuenta|iban|tarjeta)\b[^;!?\n]{0,25}(?:\d[ .-]*){8,}/.test(t))return r("tarjeta_cuenta");
 const sinMontos=t.replace(/(?:\$\s*\d+(?:[.,]\d+)*|\b\d{1,3}(?:\.\d{3})+\b|\b\d+(?:[.,]\d+)?\s*(?:lucas?|pesos?)\b)/g," ");
 if(/\b(?:cuenta|iban|tarjeta)\b[^;.!?\n]{0,35}\b\d{8,}\b/.test(sinMontos))return r("tarjeta_cuenta");
 if(/(?:^|[^\d])(?:\+?56[\s.-]*)?(?:9|2|3[2-5]|4[1-5]|5[1-8]|6[1-7]|7[1-5])(?:[\s.-]*\d){7,8}(?!\d)/.test(sinMontos))return r("telefono");
 if(/(?:^|[^\d])(?:\d[\s.-]*){8,}(?!\d)/.test(sinMontos))return r("tarjeta_cuenta");
 if(/\b(?:diagnostic[oa]s?|diagnosticad[oa]|historia clinica|resultado de examen|biopsia|tratamiento|dosis)\b|\b(?:tiene|padece|sufre|diagnosticaron|diagnosticada|diagnosticado)\b[^;.!?\n]{0,45}\b(?:asma|diabetes|tdah|tea|epilepsia|depresion|hipertension|alergia|cancer|autismo|trastorno)\b/.test(t))return r("tratamiento");
 if(/\b\d+(?:[.,]\d+)?\s*(?:ml|mg|mcg|ug|gotas|comprimidos?|capsulas?|tabletas?|unidades(?: de insulina)?)\b|\b(?:cada|en intervalos de)\s+\d+\s*horas\b/.test(t))return r("tratamiento");
 const tieneFarmaco=farmacos.test(t);
 if(tieneFarmaco&&administrar.test(t))return r("tratamiento");
 if(tieneFarmaco&&/\b(?:cada|diari[oa]s?|todos los dias|todas las noches)\b/.test(t))return r("tratamiento");
 if(tieneFarmaco&&!analizar783(texto).every(x=>compra.test(canon(x.texto))))return r("tratamiento");
 if(administrar.test(t)&&/\b(?:salud|farmacia|enfermedad)\b/.test(t)&&!compra.test(t))return r("tratamiento");
 return {omitir:false,motivo:null};
}
