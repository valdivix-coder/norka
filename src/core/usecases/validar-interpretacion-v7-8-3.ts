// D-51 fallback: retain frozen V782 semantics; no production integration.
import {validarV782,type ContextoV782} from "./validar-interpretacion-v7-8-2";
import {validarV78} from "./validar-interpretacion-v7-8";
import {rol783,negada783,condicion783,conserva783,hecha783,autonomo783,ambito783,terceroDeclarado783,cancelacion783,analizar783,conjuntas783} from "./analizador-v7-8-3";
import type {SalidaInternaV71} from "../contracts/interpretacion-interna-v7-1";
export type ContextoV783=ContextoV782;
export function validarV783(interna:SalidaInternaV71,c:ContextoV783){
 const r=validarV782(interna,c);
 const base=validarV78(interna,c,["B1","B2","B4"]);
 const catalogo=[...c.personas,...c.integrantes];
 const es=r.publica.elementos;
 const tramos=analizar783(c.texto);
 const conjuntas=conjuntas783(es,c.texto,c.personas);
 for(const [i,e] of es.entries()){
  if(e.tipo==="nota")continue;
  const original=base.publica.elementos[i];
  const vista=original&&r.ajustes.some(x=>x.indice===i&&x.motivo==="v78_condicion_literal")?{...e,titulo:original.titulo}:e;
  const cond=condicion783(vista,c.texto),neg=negada783(vista,c.texto,catalogo),hecha=hecha783(vista,c.texto);
  const previa=r.ajustes.filter(x=>x.indice===i);
  const reparable=(motivo:string)=>
   (!cond&&["v78_condicion_revision","v78_condicion_literal","v782_condicion_revision"].includes(motivo))||
   (!neg&&motivo==="v782_posible_accion_negada")||
   (!hecha&&["v782_posible_realizada","v77_posible_accion_realizada"].includes(motivo))||
   (autonomo783(vista.titulo)&&["v781_titulo_no_autonomo","v782_titulo_no_autonomo"].includes(motivo))||
   motivo==="v782_restitucion_controlada";
  if(original?.confianza==="alta"&&interna.elementos[i]?.confianza==="alta"&&previa.length&&previa.every(x=>reparable(x.motivo))){
   if(!cond&&previa.some(x=>x.motivo==="v78_condicion_literal"))e.titulo=original.titulo;
   e.confianza="alta";
   r.ajustes.push({indice:i,campo:"confianza",motivo:"v783_restitucion_anclada"});
  }
  const marca=(motivo:string)=>{e.confianza="baja";r.ajustes.push({indice:i,campo:"confianza",motivo});};
  if(e.persona_a_cargo&&!rol783(e,c.texto,catalogo,e.persona_a_cargo))marca("v783_rol_no_inequivoco");
  if(e.dirigida_a&&!rol783(e,c.texto,catalogo,e.dirigida_a,true))marca("v783_destinatario_no_inequivoco");
  if(neg)marca("v783_negada");
  if(conjuntas.has(i))marca("v783_conjunta");
  if(cond){
   if(es.length===1&&tramos.length===1&&!conserva783(e,c.texto)){e.titulo=c.texto.trim();r.ajustes.push({indice:i,campo:"titulo",motivo:"v783_condicion_literal"});}
   marca("v783_condicion");
  }
  if(hecha)marca("v783_realizada");
  if(!autonomo783(e.titulo))marca("v783_no_autonoma");
  if(ambito783(e,c.texto,c.tipos_persona))marca("v783_ambito");
  if(terceroDeclarado783(e,c.texto,c.integrantes.filter(x=>x!==c.autor)))marca("v783_tercero_declarado");
  if(cancelacion783(e,c.texto))marca("v783_cancelar");
 }
 return r;
}
