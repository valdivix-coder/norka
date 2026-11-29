// Experimental financial candidate. V783 stays frozen; no new facts or high confidence.
import {validarV783,type ContextoV783} from "./validar-interpretacion-v7-8-3";
import {analizar783,canon,negada783,hecha783,condicion783,autonomo783,type Vista782} from "./analizador-v7-8-3";
import type {SalidaInternaV71} from "../contracts/interpretacion-interna-v7-1";
const FIN="Pagos y finanzas";
const tematicos=new Set(["Trámites","Colegio","Mascotas","Salud","Compras","Hogar","Crianza diaria"]);
const head=/^(?:(?:y|e|despues|luego|tambien|entonces) )*(?:(?:hay que|tengo que|tenemos que|falta|queda|debo|debemos) )?(?:pagar|transferir) /;
const inseguro=/\b(?:no|ni|nunca|tampoco|jamas|si|quizas|tal vez|podria|podriamos|cancelar|anular|evitar|sin)\b/;
const objeto=(s:string)=>canon(s).replace(head,"").split(" ").filter(x=>x.length>2&&!["del","los","las","una","unos","unas","por","para","con","que","sus"].includes(x));
export function pagoPorClausula(e:Vista782,texto:string,catalogo:readonly string[]){
 const titulo=canon(e.titulo);
 if(!head.test(titulo)||inseguro.test(titulo)||!autonomo783(e.titulo)||negada783(e,texto,catalogo)||hecha783(e,texto)||condicion783(e,texto))return false;
 const args=objeto(titulo);
 if(!args.length)return false;
 // The frozen segmenter handles "después" but not every sequential adverb. Only
 // separate an explicit conjunction followed by a new payment head, never arbitrary nouns.
 // Conditional/negative/realized checks above still use the unmodified capture.
 const segmentable=texto.replace(/\s+(?:y|e)\s+(?=(?:luego|entonces|también|tambien)\s+(?:(?:hay que|tengo que|tenemos que|falta|queda|debo|debemos)\s+)?(?:pagar|transferir)\b)/giu,"; ");
 const candidatas=analizar783(segmentable).filter(t=>!t.negado&&!t.condicionado&&!t.realizado&&!inseguro.test(canon(t.texto))&&head.test(canon(t.texto))&&args.every(w=>canon(t.texto).split(" ").includes(w)));
 return candidatas.length===1;
}
export function validarV783Fin(interna:SalidaInternaV71,c:ContextoV783){
 const r=validarV783(interna,c);
 if(c.ambitos.filter(x=>x===FIN).length!==1)return r;
 for(const [i,e] of r.publica.elementos.entries()){
  if(e.tipo!=="tarea"||!e.ambito||!tematicos.has(e.ambito)||e.dirigida_a||!pagoPorClausula(e,c.texto,[...c.personas,...c.integrantes]))continue;
  if(r.publica.elementos.some((x,j)=>j!==i&&canon(x.titulo)===canon(e.titulo)))continue;
  e.ambito=FIN;e.confianza="baja";
  r.ajustes.push({indice:i,campo:"ambito",motivo:"v783fin_pago_por_clausula"});
 }
 return r;
}
