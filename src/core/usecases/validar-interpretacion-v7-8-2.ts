// New wrapper. Prior versions are immutable. No new action/identity/date/amount.
import {validarV781} from "./validar-interpretacion-v7-8-1";
import {validarV78} from "./validar-interpretacion-v7-8";
import {canonSem78} from "./semantica-captura-v7-8";
import {personasMencionadas,accionNegada782,ambitoDudoso782,cancelarDudoso782,condicionAccion782,conservaCondicion782,fragmentoAccion782,realizada782,conjunta782,eliptico782,type Tipos782} from "./semantica-captura-v7-8-2";
import type {ContextoV74} from "./validar-interpretacion-v7-4";
import type {SalidaInternaV71} from "../contracts/interpretacion-interna-v7-1";
export type ContextoV782=ContextoV74&{tipos_persona?:Tipos782};
export function validarV782(interna:SalidaInternaV71,c:ContextoV782){
 const r=validarV781(interna,c);
 // Independent baseline without old blanket condition step; use only to undo our known false positive.
 const base=validarV78(interna,c,["B1","B2","B4"]);
 const catalogo=[...c.personas,...c.integrantes],mencion=personasMencionadas(c.texto,catalogo);
 const es=r.publica.elementos;
 // Exact repair for a literal "hay que" prefix, using the frozen safe repair on the remaining source.
 if(/^hay que\s+/iu.test(c.texto.trim())){
  const literal=c.texto.trim().replace(/^hay que\s+/iu,"");
  const candidato=validarV781(interna,{...c,texto:literal});
  if(candidato.publica.elementos.length===es.length)for(const [i,x] of candidato.publica.elementos.entries()){
   if(candidato.ajustes.some(a=>a.indice===i&&a.motivo==="v781_elipsis_literal")&&x.persona_a_cargo===es[i].persona_a_cargo&&x.ambito===es[i].ambito&&eliptico782(es[i].titulo)&&!/\d|\b(?:no|ni|tampoco|si)\b/.test(canonSem78(c.texto))){
    es[i].titulo=x.titulo;r.ajustes.push({indice:i,campo:"titulo",motivo:"v782_elipsis_perifrasis_literal"});
   }
  }
 }
 const juntas=conjunta782(es,c.texto,c.personas);
 for(const [i,e] of es.entries()){
  const marca=(motivo:string)=>{e.confianza="baja";r.ajustes.push({indice:i,campo:"confianza",motivo});};
  if(e.tipo==="nota")continue;
  const amb=ambitoDudoso782(e,c.texto,c.tipos_persona),cond=condicionAccion782(e,c.texto);
  const prev=r.ajustes.filter(a=>a.indice===i);
  const elipsisReparada=prev.some(a=>a.motivo==="v782_elipsis_perifrasis_literal");
  const descartables=prev.filter(a=>a.motivo==="v781_ambito_contextual"&&!amb||a.motivo==="v78_condicion_revision"&&!cond||a.motivo==="v78_condicion_literal"&&!cond||a.motivo==="v781_titulo_no_autonomo"&&elipsisReparada);
  if(descartables.length&&prev.every(a=>descartables.includes(a)||a.motivo==="v782_elipsis_perifrasis_literal")&&base.publica.elementos[i]?.confianza==="alta"&&interna.elementos[i]?.confianza==="alta"){
   if(descartables.some(a=>a.motivo==="v78_condicion_literal"))e.titulo=base.publica.elementos[i].titulo;
   e.confianza="alta";r.ajustes.push({indice:i,campo:"confianza",motivo:"v782_restitucion_controlada"});
  }
  if(e.persona_a_cargo&&e.persona_a_cargo!=="El hogar"&&!mencion.includes(e.persona_a_cargo))marca("v782_identidad_no_inequivoca");
  if(e.dirigida_a&&!mencion.includes(e.dirigida_a))marca("v782_destinatario_no_inequivoco");
  if(accionNegada782(e,c.texto,catalogo))marca("v782_posible_accion_negada");
  if(amb)marca("v782_ambito_contextual");
  if(cancelarDudoso782(e,c.texto))marca("v782_cancelar_ambiguo");
  if(cond){if(!conservaCondicion782(e,c.texto)&&es.length===1&&fragmentoAccion782(e,c.texto)===c.texto.trim())e.titulo=c.texto.trim();marca("v782_condicion_revision");}
  if(realizada782(e,c.texto))marca("v782_posible_realizada");
  if(juntas.has(i))marca("v782_accion_conjunta");
  if(eliptico782(e.titulo))marca("v782_titulo_no_autonomo");
 }
 return r;
}
