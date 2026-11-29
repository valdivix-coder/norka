// Experimental: financial clitics, not new public contract or provider prompt.
import {validarV783Fin} from "./validar-interpretacion-v7-8-3-finanzas";
import type {ContextoV783} from "./validar-interpretacion-v7-8-3";
import {analizar783,canon,negada783,hecha783,condicion783,type Vista782} from "./analizador-v7-8-3";
import type {SalidaInternaV71} from "../contracts/interpretacion-interna-v7-1";
const FIN="Pagos y finanzas";
const tematicos=new Set(["Trámites","Colegio","Mascotas","Salud","Compras","Hogar","Crianza diaria"]);
const pref=String.raw`(?:(?:y|e|despues|luego|tambien|entonces) )*(?:(?:hay que|tengo que|tenemos que|falta|queda|debo|debemos) )?`;
const head=new RegExp("^"+pref+"(?:pagar|transferir)(?:le|les|lo|la|los|las|selo|sela|selos|selas) ");
const pay=new RegExp("^"+pref+"pagar(?:le|les|lo|la|los|las|selo|sela|selos|selas)?\\b");
const transfer=new RegExp("^"+pref+"transferir(?:le|les|lo|la|los|las|selo|sela|selos|selas)?\\b");
const dinero=/\b(?:dinero|plata|pesos|lucas|cuota|arancel|matricula|mensualidad|saldo|monto|bono|pago|deposito|efectivo)\b|\b\d+(?:[ .]\d+)*\s+mil\b/;
const inseguro=/\b(?:no|ni|nunca|tampoco|jamas|si|quizas|tal vez|podria|podriamos|cancelar|anular|evitar|sin)\b/;
export function transferenciaMonetariaExplicita(t:string){
 const n=canon(t);
 return pay.test(n)||transfer.test(n)&&(dinero.test(n)||/\$\s*\d/.test(t));
}
export function pagoCliticoAnclado(e:Vista782,texto:string,catalogo:readonly string[]){
 const titulo=canon(e.titulo);
 if(!head.test(titulo)||!transferenciaMonetariaExplicita(e.titulo)||inseguro.test(titulo)||negada783(e,texto,catalogo)||hecha783(e,texto)||condicion783(e,texto))return false;
 // Classification alone can be unequivocal even when the beneficiary is not.
 // The exact clause must match and confidence is lowered; preselection remains forbidden.
 const args=titulo.replace(head,"").split(" ").filter(w=>w.length>2||/^\d+$/.test(w));
 if(!args.length)return false;
 return analizar783(texto).filter(t=>!t.negado&&!t.condicionado&&!t.realizado&&!inseguro.test(canon(t.texto))&&head.test(canon(t.texto))&&transferenciaMonetariaExplicita(t.texto)&&canon(t.texto).replace(head,"")===titulo.replace(head,"")).length===1;
}
export function validarV784Focal(interna:SalidaInternaV71,c:ContextoV783){
 const r=validarV783Fin(interna,c);
 if(c.ambitos.filter(x=>x===FIN).length!==1)return r;
 for(const [i,e] of r.publica.elementos.entries()){
  if(e.tipo!=="tarea"||!e.ambito||!tematicos.has(e.ambito)||e.dirigida_a||!pagoCliticoAnclado(e,c.texto,[...c.personas,...c.integrantes]))continue;
  if(r.publica.elementos.some((x,j)=>j!==i&&canon(x.titulo)===canon(e.titulo)))continue;
  e.ambito=FIN;e.confianza="baja";
  r.ajustes.push({indice:i,campo:"ambito",motivo:"v784_pago_clitico_anclado"});
 }
 return r;
}
