// V7.8.1: sandbox only. Never changes action cardinality, beneficiaries, scope or dates.
import {validarV78} from "./validar-interpretacion-v7-8";
import {canonSem78,contieneNombre78,tituloEliptico78} from "./semantica-captura-v7-8";
import type {ContextoV74} from "./validar-interpretacion-v7-4";
import type {SalidaInternaV71} from "../contracts/interpretacion-interna-v7-1";
import type {ElementoInterpretado} from "../contracts/interpretacion";
type Vista=Pick<ElementoInterpretado,"tipo"|"titulo"|"persona_a_cargo"|"ambito"|"dirigida_a">;

export const VERSION_V781="7.8.1" as const;
const ambiguos=new Set(["Hogar","Crianza diaria","Colegio","Mascotas"]);
const nombres=(s:string,personas:readonly string[])=>personas.filter(n=>n!=="El hogar"&&contieneNombre78(s,n));
const escapar=(s:string)=>s.replace(/[.*+?^\${}()|[\]\\]/g,"\\$&");
const sinArticulos=(s:string)=>s.replace(/\b(?:el|la|los|las|a|al|de|del|para|con)\b/g," ").replace(/\s+/g," ").trim();
function baseTitulo(t:string,p:string){
 return sinArticulos((" "+canonSem78(t)+" ").replace(new RegExp(" "+escapar(canonSem78(p))+" ","g")," "));
}
// Joint vs separate is an adjudication issue, not permission to merge or delete a draft.
function posibleConjunta(a:Vista,b:Vista,texto:string){
 const p=a.persona_a_cargo,q=b.persona_a_cargo;
 if(!p||!q||p===q||p==="El hogar"||q==="El hogar"||a.tipo!==b.tipo||a.ambito!==b.ambito)return false;
 if(!contieneNombre78(a.titulo,p)||!contieneNombre78(b.titulo,q))return false;
 const x=baseTitulo(a.titulo,p),y=baseTitulo(b.titulo,q);
 if(!x||x!==y)return false;
 const t=canonSem78(texto),p1=escapar(canonSem78(p)),q1=escapar(canonSem78(q));
 return new RegExp("\\b(?:"+p1+"\\s+(?:y|e)\\s+(?:(?:para|a|al|de|del|el|la|los|las)\\s+)*"+q1+"|"+q1+"\\s+(?:y|e)\\s+(?:(?:para|a|al|de|del|el|la|los|las)\\s+)*"+p1+")\\b").test(t);
}
export function motivosRevision781(e:Vista,texto:string,personas:readonly string[]){
 const t=canonSem78(e.titulo),s=canonSem78(texto),motivos:string[]=[];
 if(e.tipo==="nota")return motivos;
 if(e.ambito&&ambiguos.has(e.ambito)&&e.persona_a_cargo&&e.persona_a_cargo!=="El hogar"&&nombres(e.titulo,personas).includes(e.persona_a_cargo)&&
 /\b(?:pieza|habitacion|dormitorio|cama|tareas|pelo|cabello|peluqueria)\b/.test(t)&&
 !/\b(?:escolar(?:es)?|colegio|escuela|canin[oa]s?|veterinari[oa]s?|mascotas?)\b/.test(t))motivos.push("v781_ambito_contextual");
 if(/\bcancelar\b/.test(t)&&/\b(?:mensualidad|cuota|cuenta|servicio|suscripcion|arancel|matricula|plan|contrato)\b/.test(t)&&
 !/\b(?:dar de baja|pagar|saldar|anular)\b/.test(s))motivos.push("v781_cancelar_ambiguo");
 if(tituloEliptico78(e.titulo)||/\b(?:lo anterior|lo otro|la otra|el otro|eso mismo)\b/.test(t))motivos.push("v781_titulo_no_autonomo");
 return motivos;
}
// Only restore a noun already present in the first title AND in the exact coordinated source.
// No guessed object, number, person or date; reject mixed clauses and non-identical action verbs.
function restaurarElipsis(a:{elementos:Vista[]},texto:string){
 if(a.elementos.length!==2)return false;
 const [x,y]=a.elementos,p=x.persona_a_cargo,q=y.persona_a_cargo;
 if(!p||!q||p===q||p==="El hogar"||q==="El hogar"||x.tipo!==y.tipo||x.tipo==="nota"||x.ambito!==y.ambito||x.dirigida_a!==y.dirigida_a)return false;
 const m=/^(\p{L}+)\s+(el|la|los|las)\s+(.+?)\s+de\s+(.+)$/iu.exec(x.titulo.trim());
 const n=/^(\p{L}+)\s+(el|la|los|las)\s+de\s+(.+)$/iu.exec(y.titulo.trim());
 if(!m||!n||canonSem78(m[1])!==canonSem78(n[1])||canonSem78(m[2])!==canonSem78(n[2])||canonSem78(m[4])!==canonSem78(p)||canonSem78(n[3])!==canonSem78(q))return false;
 if(/\b(?:y|e|o|no|si)\b/.test(canonSem78(m[3]))||/[;:!?]/.test(texto))return false;
 if(canonSem78(texto)!==canonSem78(x.titulo+" y "+n[2]+" de "+n[3]))return false;
 y.titulo=m[1]+" "+m[2]+" "+m[3]+" de "+n[3];
 return true;
}
export function validarV781(interna:SalidaInternaV71,c:ContextoV74){
 const r=validarV78(interna,c);
 const a=r.publica;
 const elipsisRestaurada=restaurarElipsis(a,c.texto);
 if(elipsisRestaurada)r.ajustes.push({indice:1,campo:"titulo",motivo:"v781_elipsis_literal"});
 const motivos=a.elementos.map(e=>motivosRevision781(e,c.texto,c.personas));
 for(let i=0;i<a.elementos.length;i++)for(let j=i+1;j<a.elementos.length;j++){
  if(!elipsisRestaurada&&posibleConjunta(a.elementos[i],a.elementos[j],c.texto)){
   motivos[i].push("v781_accion_conjunta");motivos[j].push("v781_accion_conjunta");
  }
 }
 for(const [i,e] of a.elementos.entries())for(const motivo of new Set(motivos[i])){
  e.confianza="baja";r.ajustes.push({indice:i,campo:"confianza",motivo});
 }
 return r;
}
