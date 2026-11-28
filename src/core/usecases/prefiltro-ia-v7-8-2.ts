// D-40. Pure conservative synthetic barrier; never authorizes transmission.
import {debeOmitirIA,type MotivoPrefiltro} from "./prefiltro-ia";
const normal=(s:string)=>s.normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase();
export function debeOmitirIAV2(texto:string):{omitir:boolean;motivo:MotivoPrefiltro|null}{
 const t=normal(texto),r=(motivo:MotivoPrefiltro)=>({omitir:true,motivo}),viejo=debeOmitirIA(texto);
 if(viejo.motivo==="rut"||viejo.motivo==="correo"||viejo.motivo==="tarjeta_cuenta")return viejo;
 if(/(?:^|[^\d])(?:\+?56[\s.-]*)?(?:9|2|3[2-5]|4[1-5]|5[1-8]|6[1-7]|7[1-5])(?:[\s.-]*\d){7,8}(?!\d)/.test(t))return r("telefono");
 if(/\b(?:cuenta corriente|cuenta vista|cuenta rut|numero de cuenta|tarjeta de credito|tarjeta de debito|cvv|clave bancaria|iban)\b|(?:^|[^\d])(?:\d[\s-]*){13,19}(?!\d)/.test(t))return r("tarjeta_cuenta");
 const farm=/\b(?:medicamentos?|remedios?|jarabes?|comprimidos?|capsulas?|pastillas?|insulina|antibioticos?|inhalador(?:es)?|gotas|farmacos?|pomadas?|inyecciones?)\b/.test(t);
 const pauta=/\b(?:dosis|tratamiento|diagnostic[oa]s?|diagnosticad[oa]|historia clinica|resultado de examen|biopsia)\b|\b\d+(?:[.,]\d+)?\s*(?:ml|mg|mcg|ug|gotas|comprimidos?|capsulas?|unidades(?: de insulina)?)\b|\b(?:cada|en intervalos de)\s+\d+\s*horas\b/.test(t);
 const administrar=/\b(?:dar(?:le|les)?|poner(?:le|les)?|tomar(?:se|lo|la)?|administrar(?:le|les)?|inyectar(?:le)?|aplicar(?:le)?|medicar(?:le)?|suministrar(?:le)?)\b/.test(t);
 const horario=/\b(?:cada|diari[oa]s?|manana|noche|desayuno|almuerzo|cena|a las|antes de|despues de|al despertar|al acostarse)\b/.test(t);
 if(pauta||farm&&(administrar||horario))return r("tratamiento");
 if(farm&&!/\b(?:comprar|buscar|retirar|conseguir|cotizar)\b/.test(t))return r("tratamiento");
 if(viejo.motivo==="tratamiento"&&!farm)return viejo;
 return {omitir:false,motivo:null};
}
