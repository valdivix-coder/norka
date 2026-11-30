// R3 experimental pure server-side checks. No oracle, model, transport or case ID input.
// Not integrated in production. Lexical/grammatical evidence is a review signal, not semantic truth.
import type {ElementoInternoV71,SalidaInternaV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
export type ContextoR3={personas_a_cargo:readonly string[];integrantes:readonly string[]};
export type Evidencia={tipo:"numero"|"monto"|"condicion"|"objeto"|"poseedor_finalidad";fragmento:string};
export type RevisionR3={indice:number;origen:number[];evidencias:Evidencia[];fusion:boolean};
export type ResultadoR3={salida:SalidaInternaV71;revisiones:RevisionR3[];fusiones:number[][];sinCobertura:number[]};
const canon=(s:string)=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/\s+/g," ").trim();
const esc=(s:string)=>s.replace(/[.*+?^$\{\}()|[\]\\]/g,"\\$&");
const words=(s:string)=>canon(s).match(/[\p{L}\p{N}]+/gu)??[];
const stop=new Set("el la los las un una unos unas de del al a en y e o u que se le lo les me te su sus mi mis para por con sin si este esta estos estas ese esa otra otro cada mas menos hay que debo debemos falta faltan queda quedan".split(" "));
const numeros:Record<string,string>={dos:"2",tres:"3",cuatro:"4",cinco:"5",seis:"6",siete:"7",ocho:"8",nueve:"9",diez:"10",once:"11",doce:"12",trece:"13",catorce:"14",quince:"15",dieciseis:"16",diecisiete:"17",dieciocho:"18",diecinueve:"19",veinte:"20"};
const singular=(w:string)=>w.length>4&&w.endsWith("ces")?w.slice(0,-3)+"z":w.length>4&&w.endsWith("es")&&/[^aeiou]es$/.test(w)?w.slice(0,-2):w.length>3&&w.endsWith("s")?w.slice(0,-1):w;
const verbo=(w:string)=>w.replace(/(ar|er|ir)(?:selo|sela|les|le|los|las|lo|la|se)$/,"$1");
const infinitivo=/^[\p{L}]+(?:ar|er|ir)(?:selo|sela|les|le|los|las|lo|la|se)?$/u;
const head=(s:string)=>{const w=words(s)[0]??"";return infinitivo.test(w)?verbo(w):null;};
const condicionRE=/\b(?:siempre que|a condicion de que|a menos que|en caso de que|con tal de que|solo si|si)\s+[^;!?\n]+/g;
const montoRE=/\$\s*\d+(?:[. ]\d{3})*(?:,\d+)?|\b\d+(?:[. ]\d{3})*\s+(?:pesos|lucas)\b/g;
const normMonto=(s:string)=>canon(s).replace(/[. ]/g,"").replace(/^\$/,"").replace(/pesos$/,"").replace(/(\d+)lucas$/,(_,n:string)=>String(Number(n)*1000));
const normCond=(s:string)=>canon(s).replace(montoRE,m=>"$"+normMonto(m)).replace(/[.!?]+$/,"");
const montos=(s:string)=>[...canon(s).matchAll(montoRE)].map(x=>({literal:x[0],valor:normMonto(x[0])}));
const cantidades=(s:string)=>words(canon(s).replace(montoRE," ")).filter(w=>/^\d+$/.test(w)||w in numeros).map(w=>({literal:w,valor:numeros[w]??w}));
const quitaPersona=(s:string,p:string)=>canon(s).replace(new RegExp("\\b"+esc(canon(p))+"\\b","gu")," ");
const corteTiempo=/\b(?:antes del|antes de|despues del|despues de|hasta el|para el|el proximo|el siguiente|el|los|todos los|a las?|en la|por la|cada)\s+(?:(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo|manana|tarde|noche|mediodia|medianoche|dias?|semanas?|meses?)\b|\d[\d:./-]*(?:\s+de\s+\p{L}+)?\b|\b(?:una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)\b(?:\s+(?:dias?|semanas?|meses?))?)/gu;
function limpiarTiempo(s:string,e:ElementoInternoV71){
 let x=canon(s);
 // Explicit time in a structured field is not a lost title argument.
 if(e.plazo_fecha||e.plazo_hora||e.recurrencia){for(const t of e.tiempo)x=x.replace(new RegExp("\\b"+esc(canon(t))+"\\b","gu")," ");x=x.replace(corteTiempo," ").replace(/\b(?:todos los dias|todas las tardes|dia por medio|hoy|manana|pasado manana)\b/g," ");}
 return x;
}
function partes(s:string){
 // Split new clauses, not nominal conjunctions. Conjoined infinitives signal separate actions.
 return canon(s).split(/(?:[;!?\n]+|\.\s+|,\s*|\s+(?:y|e)\s+(?=(?:(?:a las?|el|este|proximo|la proxima|antes del|despues del)\s+(?:[\p{L}\d:]+)\s+)?[\p{L}]+(?:ar|er|ir)(?:selo|sela|les|le|lo|la|se)?\b))/u).map(x=>x.trim()).filter(Boolean);
}
function buscarTramo(texto:string,e:ElementoInternoV71){
 const h=head(e.titulo);if(!h||e.tipo==="nota")return null;
 const ts=partes(texto);
 const candidatos=ts.flatMap((t,i)=>{const ws=words(t),j=ws.findIndex(w=>infinitivo.test(w)&&verbo(w)===h);return j<0?[]:[{i,t,j,ws}];});
 if(candidatos.length!==1)return null;
 const q=candidatos[0];
 if(/\b(?:no|ni|nunca|tampoco)\s+(?:\p{L}+\s+){0,2}$/u.test(q.ws.slice(0,q.j).join(" ")+" "))return null;
 // Explicit contextual possession or need, immediately before a clitic/request.
 const anterior=ts[q.i-1]??"";
 const contexto=/^(.+?)\s+(?:es de|son de|pertenece a|pertenecen a|necesita|necesitan)\s+(.+)$/u.exec(anterior);
 let antecedente="";
 if(contexto&&(/\b(?:ar|er|ir)(?:le|les|lo|la|los|las)\b/.test(q.ws[q.j])||q.j===0))antecedente=contexto[1]+" "+contexto[2];
 // Conditions in a previous clause apply only if it is a conditional introduction.
 const condicionAnterior=/^(?:si|siempre que|a condicion de que|a menos que|en caso de que|con tal de que|solo si)\b/.test(anterior)?anterior:"";
 const despues=q.t.slice(q.t.indexOf(q.ws[q.j])+q.ws[q.j].length).trim();
 // For an action with a clitic, keep preceding source referents without reconstructing a new title.
 return {principal:despues,antecedente,condicionAnterior,indice:q.i};
}
export function conservarArgumentos(texto:string,e:ElementoInternoV71,ctx:ContextoR3):{cubierto:boolean;evidencias:Evidencia[]}{
 const q=buscarTramo(texto,e);
 if(!q)return {cubierto:false,evidencias:[]};
 // Corrections and negations need a scope resolver; never demand discarded fragments.
 if(/\b(?:perdon|corrijo|mejor dicho|sino|no comprar|no pagar|no,)\b/.test(canon(texto)))return {cubierto:false,evidencias:[]};
 let principal=limpiarTiempo(q.principal,e),antecedente=limpiarTiempo(q.antecedente,e);
 const titulo=canon(e.titulo),evidencias:Evidencia[]=[];
 const add=(tipo:Evidencia["tipo"],fragmento:string)=>{if(!evidencias.some(x=>x.tipo===tipo&&x.fragmento===fragmento))evidencias.push({tipo,fragmento});};
 for(const m of montos(principal+" "+q.condicionAnterior))if(!montos(titulo).some(x=>x.valor===m.valor))add("monto",m.literal);
 const condiciones=[...principal.matchAll(condicionRE)].map(x=>x[0]).concat(q.condicionAnterior?[q.condicionAnterior]:[]);
 for(const c of condiciones)if(![...titulo.matchAll(condicionRE)].some(x=>normCond(x[0])===normCond(c)))add("condicion",c);
 principal=principal.replace(condicionRE," ").replace(montoRE," ");
 antecedente=antecedente.replace(montoRE," ");
 for(const n of cantidades(principal))if(!cantidades(titulo).some(x=>x.valor===n.valor))add("numero",n.literal);
 // A catalog possessor can be omitted only if exactly represented and explicitly present.
 // Do not drop external institution names or material nouns.
 if(e.persona_a_cargo&&e.persona_a_cargo!=="El hogar"&&e.persona_base!=="ninguna"&&ctx.personas_a_cargo.includes(e.persona_a_cargo)){principal=quitaPersona(principal,e.persona_a_cargo);antecedente=quitaPersona(antecedente,e.persona_a_cargo);}
 // A named executor in a preamble is not a title argument; only post-verbal scope is used.
 const salida=new Set(words(titulo).map(singular));
 const lex=(s:string)=>words(s).filter(w=>w.length>1&&!stop.has(w)&&!(w in numeros)&&!/\d/.test(w));
 for(const w of lex(principal))if(!salida.has(singular(w)))add("objeto",w);
 for(const w of lex(antecedente))if(!salida.has(singular(w)))add("poseedor_finalidad",w);
 return {cubierto:true,evidencias};
}
const mismaCarga=(a:ElementoInternoV71,b:ElementoInternoV71)=>{
 const clave=(e:ElementoInternoV71)=>JSON.stringify([e.tipo,e.ambito,e.plazo_fecha,e.plazo_hora,e.recurrencia,e.dirigida_a,e.alcance,e.tiempo,e.motivo_nota]);
 return clave(a)===clave(b);
};
const firma=(e:ElementoInternoV71)=>words(quitaPersona(e.titulo,e.persona_a_cargo??"")).filter(w=>!stop.has(w)).map((w,i)=>i===0?verbo(w):singular(w)).join(" ");
export function detectarDivision(texto:string,es:readonly ElementoInternoV71[],ctx:ContextoR3):number[][]{
 // Conservative: single requested verbal head, two or more compatible copies, names coordinated.
 // Ambiguous multi-command, distribution, repeated quantities or different metadata: do not merge.
 if(es.length<2||es.some(e=>e.tipo!=="tarea"||!e.persona_a_cargo||e.persona_a_cargo==="El hogar"||!ctx.personas_a_cargo.includes(e.persona_a_cargo)))return [];
 const n=canon(texto);
 if(/\b(?:cada|respectivamente|por persona|por separado|uno para|una para|lo mismo|tambien|otro|otra|distint[oa]s?)\b/.test(n))return [];
 const nombres=es.map(e=>e.persona_a_cargo!);
 if(new Set(nombres).size!==es.length||es.some(e=>!mismaCarga(es[0],e)||firma(e)!==firma(es[0])))return [];
 const h=head(es[0].titulo);if(!h)return [];
 // Count actual infinitival heads; a shared antecedent may be past tense, not another request.
 const heads=words(n).filter(w=>infinitivo.test(w)&&verbo(w)===h);
 if(heads.length!==1||partes(n).filter(t=>words(t).some(w=>infinitivo.test(w)&&verbo(w)===h)).length!==1)return [];
 if(partes(n).filter(t=>head(t)!==null).length>1)return [];
 const nameAlt=nombres.map(p=>esc(canon(p))).sort((a,b)=>b.length-a.length).join("|");
 const re=new RegExp("\\b(?:"+nameAlt+")(?:\\s+(?:y|e)\\s+(?:(?:para|a|al|de|el|la)\\s+)*(?:"+nameAlt+"))+\\b","gu");
 if(![...n.matchAll(re)].some(m=>nombres.every(p=>new RegExp("\\b"+esc(canon(p))+"\\b").test(m[0]))))return [];
 // Quantified allocations require a separate rule, so never merge them here.
 if(cantidades(n).length||montos(n).length||[...n.matchAll(condicionRE)].length)return [];
 return [es.map((_,i)=>i)];
}
export function comprobarR3(texto:string,raw:SalidaInternaV71,ctx:ContextoR3,op={argumentos:true,cardinalidad:true}):ResultadoR3{
 const salida=structuredClone(raw),revisiones:RevisionR3[]=[],sinCobertura:number[]=[];
 const fusiones=op.cardinalidad?detectarDivision(texto,raw.elementos,ctx):[];
 const eliminados=new Set(fusiones.flatMap(g=>g.slice(1)));
 const salidaElementos:ElementoInternoV71[]=[];
 for(const [i,e] of salida.elementos.entries()){
  if(eliminados.has(i))continue;
  const g=fusiones.find(x=>x[0]===i);
  // Literal original is preserved as review title, not a synthesized obligation.
  const nuevo=g?{...e,titulo:texto.trim(),persona_a_cargo:null,persona_base:"ninguna" as const,confianza:"baja" as const}:e;
  const r=op.argumentos?conservarArgumentos(texto,nuevo,ctx):{cubierto:true,evidencias:[]};
  const indice=salidaElementos.length;
  if(!r.cubierto)sinCobertura.push(indice);
  if(g||r.evidencias.length){nuevo.confianza="baja";revisiones.push({indice,origen:g??[i],evidencias:r.evidencias,fusion:!!g});}
  salidaElementos.push(nuevo);
 }
 return {salida:{...salida,elementos:salidaElementos},revisiones,fusiones,sinCobertura};
}
// Contract-compatible safety boundary: after normalizer, enforce review even if it upgrades confidence.
export function protegerRevision<T extends {por_revisar:boolean}>(aplicable:readonly T[],preseleccion:readonly number[],r:ResultadoR3){
 const bloqueados=new Set(r.revisiones.map(x=>x.indice));
 return {aplicable:aplicable.map((x,i)=>bloqueados.has(i)?{...x,por_revisar:true}:x),preseleccion:preseleccion.filter(i=>!bloqueados.has(i))};
}
