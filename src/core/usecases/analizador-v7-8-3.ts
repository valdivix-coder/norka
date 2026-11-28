// Deterministic, synthetic only. Unknown scope remains uncertain, never a new fact.
import {canonSem78, contieneNombre78} from "./semantica-captura-v7-8";
import {personasMencionadas, ambitoDudoso782, cancelarDudoso782, realizada782, type Vista782, type Tipos782} from "./semantica-captura-v7-8-2";
export type {Vista782,Tipos782};
export const canon=canonSem78;
const esc=(s:string)=>s.replace(/[.*+?^$\{\}()|[\]\\]/g,"\\$&");
const palabras=(s:string)=>canon(s).split(" ").filter(Boolean);
const stop=new Set("a al de del el la los las un una unos unas para por con en y e o que se le les su sus mi mis tu tus hay falta tengo tenemos debo debemos si no".split(" "));
const claves=(s:string)=>palabras(s).filter(w=>w.length>2&&!stop.has(w));
const cabeza=/^(?:(?:y|e)\s+)?(?:(?:si|a menos que|en caso de que)\s+|(?:no|ni|nunca|jamás|sí)\s+)*(?:(?:hay|tengo|tenemos|tiene|tienen)\s+que\b|(?:falta|faltan|queda|quedan|debo|debemos|después)\b|[\p{L}]+(?:ar|er|ir)(?:se|le|les|lo|la|los|las|selo|sela)?\b|[\p{L}]+(?:a|e|ad|ed|id|en|an|es|as)\b)/iu;
function inicioAccion(s:string){
 const t=s.trim().replace(/^(?:y|e)\s+/iu,"");
 // Morphological endings alone are insufficient: demand a following argument or explicit marker.
 if(/^(?:a|al|de|del|para|con|el|la|los|las|un|una|en|por|antes|cuando|todos|todas)\b/i.test(t))return false;
 return cabeza.test(t)&&(/\s+\p{L}/u.test(t)||/^(?:falta|queda|sí|no)\b/iu.test(t));
}
export function esCondicion783(s:string){
 const x=s.replace(/(?<!\p{L})sí(?!\p{L})/giu," ").replace(/^\s*si\s*(?:po\b|,)/iu," ").replace(/\bsi\s+o\s+si\b/giu," ").replace(/\bno\s+sé\s+si\b/giu," ");
 const n=canon(x);
 if(/\b(?:pregunt\w*|averigu\w*|consult\w*|saber|ver)\b.*\bsi\b/.test(n))return false;
 return /\b(?:si|a menos que|en caso de que|siempre que|con tal de que)\s+\p{L}/u.test(n);
}
export function recuerdo783(s:string){
 return /\b(?:no\s+(?:(?:se|te|me|nos|les|le)\s+){0,3}olvid\w*|nunca\s+olvid\w*)\b/.test(canon(s));
}
export type Tramo={texto:string;negado:boolean;condicionado:boolean;pospuesto:boolean;realizado:boolean};
function realizado(s:string){
 const n=canon(s);
 if(/\b(?:no|ni|tampoco)\b/.test(n)||/\b(?:voy|vamos|va|van)\s+a\b/.test(n))return false;
 if(/\b(?:quedó|quedaron|está|están|ya está|ya están)\s+\p{L}+(?:ado|ido|ada|ida|ados|idos|adas|idas)\b/iu.test(s))return true;
 if(/\b(?:ayer|anoche|recién|hace rato|ya)\b/iu.test(s)&&!/\b(?:mañana|después|próximo)\b/iu.test(s)&&/\b\p{L}+(?:amos|emos|imos)\b/iu.test(s))return true;
 // A preterite must be a verbal head, never a name or noun at the end of a phrase.
 const candidato=s.trim().replace(/^(?:(?:ya|ayer|anoche|recién|hace rato|le|les|me|lo|la|los|las|él|ella|nos)\s+)*/iu,"");
 const pasada=/^(?:\p{L}+(?:é|í|ó|ió)|hice|hicimos|fui|fuimos)(?=\s|$|[;,!.?])/iu.test(candidato);
 const sujetoPasado=/^(?:(?:el|la)\s+)?\p{Lu}[\p{L}]*(?:\s+\p{Lu}[\p{L}]*)?\s+(?:(?:ya|ayer|anoche|le|les)\s+)*(?:\p{Ll}+(?:ó|ió)|hizo|fue)(?=\s|$|[;,!.?])/u.test(s.trim());
 return (pasada||sujetoPasado)&&!/\b(?:si|cuando)\b/.test(n);
}
export function analizar783(s:string):Tramo[]{
 // Keep conditional introduction with its consequent; isolate explicit new heads, not object enumerations.
 const partes:string[]=[];
 for(const bloque of s.split(/(?:[;!?\n]+|\.\s+(?=\p{L})|\s+(?:pero|sino)\s+)/iu)){
  let actual="";
  const trozos=bloque.split(/(,\s*|\s+(?:y|e)\s+)/iu);
  for(let i=0;i<trozos.length;i++){
   const t=trozos[i];
   if(i%2===0){actual+=t;continue;}
   const siguiente=trozos[i+1]??"";
   const pos=/^\s*(?:a|al|para)\b.*\bno\s*$/iu.test(siguiente);
   const condInicial=esCondicion783(actual)&&/^\s*(?:(?:y|e)\s+)?(?:si|a menos que|en caso de que|siempre que|con tal de que)\b/iu.test(actual)&&!actual.includes(",");
   const separar=pos||!condInicial&&inicioAccion(siguiente);
   if(separar){if(actual.trim())partes.push(actual.trim().replace(/^(?:y|e)\s+/iu,""));actual="";}
   else actual+=t;
  }
  if(actual.trim())partes.push(actual.trim().replace(/^(?:y|e)\s+/iu,""));
 }
 return partes.map(texto=>{
  const n=canon(texto),pospuesto=/^(?:a|al|para)\b.*\bno$/.test(n);
  const negado=!recuerdo783(texto)&&!/\bno\s+(?:he|hemos|ha|han)\b/.test(n)&&!/\b(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo)\s+no\s+(?:el\s+)?(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/.test(n)&&/\b(?:no|ni|tampoco|nunca|jamas)\b/.test(n);
  return {texto,negado,condicionado:esCondicion783(texto),pospuesto,realizado:realizado(texto)};
 });
}
function raiz(w:string){
 return w.replace(/(?:selo|sela|les|le|lo|la)$/,"").replace(/(?:amos|emos|imos|aron|ieron|ado|ido|ar|er|ir|es|as|a|e|o)$/,"");
}
function afinidad(t:string,e:Vista782){
 const x=claves(t),y=claves(e.titulo);
 let total=y.reduce((n,w)=>n+(x.includes(w)?3:x.some(z=>raiz(z).length>=3&&raiz(z)===raiz(w))?1:0),0);
 const verbo=y[0];
 const persona=e.persona_a_cargo;
 if(persona&&persona!=="El hogar"&&contieneNombre78(t,persona))total+=10;
 if(verbo&&raiz(verbo).length>=3&&x.some(z=>raiz(z)===raiz(verbo)))total+=8;
 // A distinguishing adjective in a residual obligation anchors that obligation even without repeated verb.
 if(/\b(?:falta|faltan|queda|quedan)\b/.test(canon(t))&&y.some(w=>["otra","otro","restante","restantes"].includes(w)&&x.includes(w)))total+=12;
 return total;
}
export function tramoAccion783(e:Vista782,texto:string){
 const ts=analizar783(texto);
 if(ts.length===1)return ts[0];
 const objetivo=claves(e.titulo);
 const verbo=objetivo[0];
 const objetos=objetivo.slice(1);
 const tokens=ts.map(t=>claves(t.texto));
 const puntuados=ts.map((t,i)=>{
  // Unique literal arguments beat a repeated infinitive in a different clause.
  const unicos=objetos.filter(w=>tokens[i].includes(w)&&tokens.filter(x=>x.includes(w)).length===1).length;
  const referencia=verbo&&tokens[i].some(w=>/(?:selo|sela|les|le|lo|la)$/.test(w)&&raiz(w)===raiz(verbo))&&/\b(?:hay que|falta|tengo que|debo|debemos)\b/.test(canon(t.texto));
  return {t,n:afinidad(t.texto,e)+unicos*12+(referencia?25:0)};
 }).sort((a,b)=>b.n-a.n);
 return puntuados[0]?.n>0&&puntuados[0].n> (puntuados[1]?.n??0)?puntuados[0].t:null;
}
export function condicion783(e:Vista782,texto:string){
 const ts=analizar783(texto);
 if(!ts.some(t=>t.condicionado))return false;
 const t=tramoAccion783(e,texto);
 return !t||t.condicionado;
}
export function literalCondicion783(texto:string){
 if(!esCondicion783(texto))return null;
 const x=texto.match(/\b(?:si|a menos que|en caso de que|siempre que|con tal de que)\s+[^,;.!?]+/iu);
 return x?canon(x[0]):null;
}
export function conserva783(e:Vista782,texto:string){
 if(!condicion783(e,texto))return true;
 const t=tramoAccion783(e,texto);
 const literal=t&&literalCondicion783(t.texto);
 return !!literal&&(" "+canon(e.titulo)+" ").includes(" "+literal+" ");
}
export function negada783(e:Vista782,texto:string,catalogo:readonly string[]){
 const ts=analizar783(texto),p=e.persona_a_cargo;
 if(p&&ts.some(t=>t.pospuesto&&personasMencionadas(t.texto,catalogo).includes(p)))return true;
 // Bare negated object after a contrast inherits the prior verb, not its polarity.
 const objeto=claves(e.titulo).slice(1).filter(w=>!catalogo.some(n=>palabras(n).includes(w)));
 if(objeto.length&&ts.some(t=>t.negado&&!t.condicionado&&objeto.every(w=>palabras(t.texto).includes(w)))&&!ts.some(t=>!t.negado&&objeto.every(w=>palabras(t.texto).includes(w))))return true;
 const t=tramoAccion783(e,texto);
 if(t?.negado&&!t.condicionado){
  const p=e.persona_a_cargo;
  if(!p||!ts.some(q=>q!==t&&!q.negado&&personasMencionadas(q.texto,catalogo).includes(p)))return true;
 }
 // A contrast within one clause: a person/object explicitly after the negative marker.
 const n=canon(t?.texto??texto),m=/\b(?:y no|pero no|ni|tampoco)\b\s+(.+)$/.exec(n);
 if(m&&!recuerdo783(texto)){
  if(p&&contieneNombre78(m[1],p)&&!contieneNombre78(n.slice(0,m.index),p))return true;
  const k=claves(e.titulo).slice(1);
  if(k.length&&k.every(w=>palabras(m[1]).includes(w))&&!k.every(w=>palabras(n.slice(0,m.index)).includes(w)))return true;
 }
 return false;
}
export function hecha783(e:Vista782,texto:string){
 const t=tramoAccion783(e,texto);
 if(t?.realizado)return true;
 if(t&&!t.realizado&&analizar783(texto).length>1)return false;
 return realizada782(e,texto);
}
export function autonomo783(titulo:string){
 const t=canon(titulo);
 if(/\b(?:lo mismo|lo anterior|lo otro|eso mismo)\b/.test(t))return false;
 if(/\b(?:el|la|los|las)\s+de\b/.test(t))return false;
 if(/\b(?:el otro|la otra|los otros|las otras)(?:$|\s+de\b)/.test(t))return false;
 // Clitic on infinitive requires explicit recipient/object or literal named anchor.
 const inicio=/^(\p{L}+(?:ar|er|ir))(le|les|lo|la|los|las|selo|sela)\b/u.exec(t);
 if(inicio){
  const cl=inicio[2];
  if(["le","les"].includes(cl)&&!/\b(?:a|al|para)\s+\p{L}/u.test(t))return false;
  if(!["le","les"].includes(cl)&&!/^\s+(?:lo|la|los|las|el|un|una)\s+\p{L}/u.test(t.slice(inicio[0].length)))return false;
 }
 return true;
}
export function rol783(e:Vista782,texto:string,catalogo:readonly string[],p:string,esDestino=false){
 if(p==="El hogar")return true;
 if(!personasMencionadas(texto,catalogo).includes(p))return false;
 const t=tramoAccion783(e,texto)?.texto??texto,n=canon(t),nombre=esc(canon(p));
 if(!personasMencionadas(t,catalogo).includes(p))return false;
 const completo=new RegExp("\\b"+nombre+"\\b");
 if(!completo.test(n))return false;
 if(esDestino)return new RegExp("^(?:(?:oye|hola|por favor) )?"+nombre+"\\b").test(n)||new RegExp("\\b(?:a|para) (?:el |la )?"+nombre+"\\b").test(n);
 // Common noun mention as direct object is not a person; explicit personal role or exact proper case required.
 const rol=new RegExp("\\b(?:a|al|para|de|del|con) (?:el |la )?"+nombre+"\\b").test(n);
 if(!rol)return new RegExp("^"+nombre+"\\s+(?:tiene|necesita|va|debe)\\b").test(n);
 if(new RegExp("\\b(?:cumpleanos|fiesta|llegada|casa|visita|reunion) de (?:el |la )?"+nombre+"\\b").test(n)&&!new RegExp("\\b(?:a|al|para) (?:el |la )?"+nombre+"\\b").test(n))return false;
 // A short alias with a compound catalog neighbor is ambiguous if article differs from the literal title.
 if(catalogo.some(q=>q!==p&&palabras(q).length>palabras(p).length&&contieneNombre78(q,p))&&new RegExp("\\b(?:a|para) la "+nombre+"\\b").test(n)&&!new RegExp("\\b(?:a|para) la "+nombre+"\\b").test(canon(e.titulo)))return false;
 return true;
}
export function ambito783(e:Vista782,texto:string,tipos?:Tipos782){
 const t=canon(e.titulo),p=e.persona_a_cargo;
 if(p&&tipos?.[p]==="mascota"&&/\b(?:banar|banarle|asear|cepillar|cepillarle)\b/.test(t)&&e.ambito==="Hogar")return true;
 if(p&&tipos?.[p]==="hijo"&&e.ambito==="Hogar"&&/\b(?:ordenar|limpiar|organizar)\b/.test(t)&&/\b(?:escritorio|mesa|estante)\b/.test(t)&&/\bde\b/.test(t))return true;
 // A custom name is not assumed to mean a different category.
 if(p&&tipos?.[p]==="mascota"&&e.ambito&&!["Hogar","Crianza diaria","Colegio","Compras","Salud","Pagos y finanzas","Trámites","Mascotas"].includes(e.ambito))return false;
 return ambitoDudoso782(e,texto,tipos);
}
export function terceroDeclarado783(e:Vista782,texto:string,integrantes:readonly string[]){
 const t=tramoAccion783(e,texto)?.texto??texto,n=canon(t);
 return integrantes.some(p=>new RegExp("^(?:el |la )?"+esc(canon(p))+"\\s+(?:va a|tiene que|debe)\\b").test(n));
}
export function cancelacion783(e:Vista782,texto:string){return cancelarDudoso782(e,tramoAccion783(e,texto)?.texto??texto);}

// All members of a single repeated object + coordinated beneficiaries must be reviewed together.
export function conjuntas783(es:readonly Vista782[],texto:string,catalogo:readonly string[]){
 const grupos=new Map<string,number[]>();
 for(const [i,e] of es.entries()){
  const p=e.persona_a_cargo;
  if(!p||p==="El hogar"||!personasMencionadas(texto,catalogo).includes(p))continue;
  const base=palabras(e.titulo).filter(w=>!palabras(p).includes(w)&&!stop.has(w)).join(" ");
  if(!base)continue;
  const key=[e.tipo,e.ambito,base].join("|");
  grupos.set(key,[...(grupos.get(key)??[]),i]);
 }
 const n=canon(texto),salida=new Set<number>();
 for(const indices of grupos.values()){
  if(indices.length<2)continue;
  const nombres=indices.map(i=>es[i].persona_a_cargo!);
  if(new Set(nombres).size!==nombres.length)continue;
  // Test a single enumeration, allowing articles and commas, never repeat or merge objects.
  const nombre=nombres.map(x=>esc(canon(x))).sort((a,b)=>b.length-a.length).join("|");
  const lista=new RegExp("(?:^| )(?:(?:"+nombre+")(?: (?:y |e |a |al |para |de |el |la )*)?){"+indices.length+"}(?: |$)");
  if(lista.test(n)&&!/\b(?:y|e) (?:el|la|los|las) de\b/.test(n)&&!/\b(?:lo mismo|tambien)\b/.test(n))for(const i of indices)salida.add(i);
 }
 return salida;
}
