// Supplemental field-level diagnostics; does not infer actual semantic role from text.
import {evaluarComplementario,type Oraculo} from "../auditoria-v784-generativa/complementario";
import type {SalidaInternaV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
export function evaluarRoles(actual:SalidaInternaV71,o:Oraculo,pares:{actual:number;esperado:number}[]){
 const base=evaluarComplementario(actual,o,pares);
 const respaldados=o.esperado.elementos.filter(x=>x.persona_a_cargo!==null);
 const coincidencias=pares.filter(p=>{
  const a=actual.elementos[p.actual],b=o.esperado.elementos[p.esperado];
  return b.persona_a_cargo!==null&&a.persona_a_cargo===b.persona_a_cargo&&a.persona_base===b.persona_base;
 });
 const baseIncorrecta=pares.filter(p=>actual.elementos[p.actual].persona_base!==o.esperado.elementos[p.esperado].persona_base).length;
 const destinatarioIncorrecto=pares.filter(p=>actual.elementos[p.actual].dirigida_a!==o.esperado.elementos[p.esperado].dirigida_a).length;
 const detalle={identidadYBaseCorrectas:coincidencias.length,totalIdentidadesRespaldadas:respaldados.length,recuperacionIdentidadYBase:respaldados.length?coincidencias.length/respaldados.length:null,baseIncorrecta,destinatarioIncorrecto,referidasCorrectas:coincidencias.filter(p=>o.esperado.elementos[p.esperado].persona_base==="referida").length,nombradasCorrectas:coincidencias.filter(p=>o.esperado.elementos[p.esperado].persona_base==="nombrada").length,rolSemantico:"REQUIERE_ADJUDICACION_INDEPENDIENTE"};
 return {...base,roles:detalle};
}
