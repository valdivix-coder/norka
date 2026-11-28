// Pure sandbox diagnostics; no inferred identities or side effects.
import {canonSem78,tituloEliptico78,indicioRealizada78} from "./semantica-captura-v7-8";
import type {ElementoInterpretado} from "../contracts/interpretacion";
export type Vista782=Pick<ElementoInterpretado,"titulo"|"tipo"|"persona_a_cargo"|"ambito"|"dirigida_a">;
export type Tipos782=Readonly<Record<string,"hijo"|"mascota"|"hogar">>;
const palabras=(s:string)=>canonSem78(s).split(" ").filter(Boolean);
export function personasMencionadas(texto:string,catalogo:readonly string[]):string[]{
 const t=palabras(texto),ns=catalogo.map(n=>({n,w:palabras(n)})).filter(x=>x.w.length).sort((a,b)=>b.w.length-a.w.length);
 const encontrados:string[]=[];
 for(let i=0;i<t.length;){
  const match=ns.filter(x=>x.w.every((w,j)=>t[i+j]===w));
  if(!match.length){i++;continue;}
  const max=match[0].w.length;
  // A normalized homonym is unresolved: do not select either.
  const candidatos=match.filter(x=>x.w.length===max);
  if(candidatos.length===1&&!encontrados.includes(candidatos[0].n))encontrados.push(candidatos[0].n);
  i+=max;
 }
 return encontrados;
}
const normal=(s:string)=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
const stop=new Set(["el","la","los","las","un","una","de","del","a","al","para","con","por","en","y","e","que","su","sus","le","lo","hacer","comprar","pagar","llevar","retirar","ordenar","lavar","cortar","dar","barrer","limpiar","poner","buscar","cancelar","todos","cada","dia","dias"]);
const claves=(s:string)=>palabras(s).filter(x=>!stop.has(x)&&!["le","les","lo","la","los","las"].some(cl=>x.endsWith(cl)&&stop.has(x.slice(0,-cl.length)))&&x.length>2);
const contiene=(s:string,w:string)=>palabras(s).includes(w);
const parteNegada=/\b(?:no|ni|tampoco)\b/;
const sinCorreccionesFecha=(s:string)=>normal(s).replace(/\b((?:el |este )?(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo|hoy|manana))\s*,?\s+no\s*,?\s+(?=(?:mejor\s+)?(?:el |este )?(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo|hoy|manana)\b)/g,"$1 ");
export function fragmentosNegados(texto:string):string[]{
 const t=sinCorreccionesFecha(texto).replace(/\b(?:no (?:olvid(?:ar|es|en)|te olvides|se me olvide|dejar de|dejes de)|no (?:he|hemos|ha|han|habia) \p{L}+|no se si)\b/gu,"");
 return t.split(/[;.!?\n]+|\bpero\s+(?:si\s+)?|\bsino\b|\bmejor\s+(?=(?:comprar|llevar|pagar|ordenar|hacer|barrer|limpiar|retirar|buscar|poner|dar)\b)/).flatMap(c=>{
  const m=parteNegada.exec(c);if(!m)return [];
  return [c.slice(m.index).split(/\s+y\s+(?=(?:hay que|comprar|llevar|pagar|ordenar|hacer|barrer|limpiar|retirar|buscar|poner|dar)\b)/)[0].trim()];
 }).filter(Boolean);
}
export function accionNegada782(e:Vista782,texto:string,catalogo:readonly string[]){
 const neg=fragmentosNegados(texto);if(!neg.length)return false;
 const afirm=sinCorreccionesFecha(texto).split(/[;.!?\n]+|\bpero\s+(?:si\s+)?|\bsino\b|\bmejor\s+(?=(?:comprar|llevar|pagar|ordenar|hacer|barrer|limpiar|retirar|buscar|poner|dar)\b)/).map(c=>{const m=parteNegada.exec(c);return m?c.slice(0,m.index):c;}).join(" ");
 const p=e.persona_a_cargo;
 if(p&&p!=="El hogar"&&neg.some(n=>personasMencionadas(n,catalogo).includes(p))&&!personasMencionadas(afirm,catalogo).includes(p))return true;
 const k=claves(e.titulo).filter(x=>!catalogo.some(n=>palabras(n).includes(x)));
 return k.length>0&&neg.some(n=>k.every(w=>contiene(n,w)))&&!k.every(w=>contiene(afirm,w));
}
const sinNoCondicion=(s:string)=>normal(s).replace(/\bsi\s+o\s+si\b|\bno\s+se\s+si\b|\b(?:pregunta(?:le)?|preguntar|averiguar|consultar|ver|saber)\s+[^,;.!?]{0,55}\bsi\b/g," ");
export function hayCondicion782(s:string){return /\b(?:si|en caso de que|siempre que|a menos que|con tal de que)\s+\p{L}/u.test(sinNoCondicion(s));}
export function clausulas782(s:string){return s.split(/[;!\n]+|\.\s+(?=\p{L})|(?:,\s*|\s+y\s+)(?=(?:falta(?:n)?|hay que|tengo que|tenemos que|queda(?:n)?|debo|debemos|despu[eé]s)\b)/iu).map(x=>x.trim()).filter(Boolean);}
export function fragmentoAccion782(e:Vista782,texto:string):string|null{
 const cs=clausulas782(texto);
 if(cs.length===1)return cs[0];
 const k=claves(e.titulo);if(!k.length)return null;
 const m=cs.filter(c=>k.every(w=>contiene(c,w)));
 return m.length===1?m[0]:null;
}
export function condicionAccion782(e:Vista782,texto:string){
 if(!hayCondicion782(texto))return false;
 const c=fragmentoAccion782(e,texto);
 return !c||hayCondicion782(c);
}
export function conservaCondicion782(e:Vista782,texto:string){
 if(!condicionAccion782(e,texto))return true;
 const c=fragmentoAccion782(e,texto);if(!c)return false;
 const n=normal(c),m=/\b(?:si|en caso de que|siempre que|a menos que|con tal de que)\s+[^,;.!?]+/.exec(n);
 return !!m&&(" "+canonSem78(e.titulo)+" ").includes(" "+canonSem78(m[0])+" ");
}
export function realizada782(e:Vista782,texto:string){
 const c=fragmentoAccion782(e,texto)??texto;
 if(/\bno\s+(?:(?:he|hemos|ha)\s+)?(?:pagado|pague|comprado|compre|hecho|hice|retirado|retire)\b/.test(normal(c)))return false;
 const m=/(?:^|[;,]\s*|^\s*)(?:(?:recién|hace rato|ya|ayer|anoche|hoy|le|les|me|lo|la|los|las)\s+)*(?:pagué|compré|gasté|transferí|retiré|entregué|llevé|terminé|ordené|limpié|envié|llamé|hice|fui)(?=\s|$|[.,;!?])/iu;
 if(!m.test(c)&&!indicioRealizada78(c))return false;
 const k=claves(e.titulo);return k.length>0&&k.every(w=>contiene(c,w));
}
export function ambitoDudoso782(e:Vista782,texto:string,tipos?:Tipos782){
 const t=canonSem78(e.titulo),p=e.persona_a_cargo;
 if(!p||p==="El hogar"||e.tipo==="nota"||!e.ambito)return false;
 if(!personasMencionadas(e.titulo,[p]).length)return false;
 const tipo=tipos?.[p];
 const escolar=/\b(?:tareas|escolar(?:es)?|colegio|escuela|uniforme escolar)\b/.test(t);
 if(escolar)return e.ambito!=="Colegio";
 const aseo=/\b(?:cortar|cortarle|peinar|peinarle|lavar|lavarle|banar|banarle|peluqueria)\b/.test(t)&&/\b(?:pelo|cabello|unas|cuerpo|peluqueria)\b/.test(t);
 if(aseo){if(tipo==="mascota")return e.ambito!=="Mascotas";if(tipo==="hijo")return e.ambito!=="Crianza diaria";return ["Mascotas","Hogar","Colegio"].includes(e.ambito);}
 const personal=/\b(?:ordenar|limpiar|lavar|doblar|guardar|organizar|hacer|cambiar|arreglar)\b/.test(t)&&/\b(?:pieza|habitacion|dormitorio|cama|closet|armario|ropa|vestuario|cajon|juguetes)\b/.test(t)&&/\b(?:de|del|su|sus)\b/.test(t);
 if(personal&&tipo!=="mascota")return e.ambito!=="Crianza diaria";
 // The source is evidence; do not infer species from a name.
 return /\b(?:pelo|cabello)\b/.test(t)&&e.ambito==="Mascotas"&&tipo!=="mascota"&&!/\b(?:perro|gato|mascota|canino|canina)\b/.test(canonSem78(texto));
}
export function cancelarDudoso782(e:Vista782,texto:string){
 const c=canonSem78(fragmentoAccion782(e,texto)??texto),t=canonSem78(e.titulo);
 return /\bcancelar\b/.test(c)&&/\b(?:mensualidad|cuota|cuenta|servicio|suscripcion|arancel|matricula|plan|contrato)\b/.test(c)&&/\b(?:cancelar|pagar|saldar|anular|dar de baja)\b/.test(t)&&!/\b(?:dar de baja|pagar|saldar|anular)\b/.test(c.replace(/\bcancelar\b/g,""));
}
export function eliptico782(t:string){return tituloEliptico78(t)||/\b(?:lo anterior|lo otro|la otra|el otro|eso mismo)\b/.test(canonSem78(t));}
export function conjunta782(es:readonly Vista782[],texto:string,catalogo:readonly string[]){
 // Enumerations of named beneficiaries without repeated object; never merge drafts.
 const nombres=personasMencionadas(texto,catalogo),conj=new Set<number>();
 const norm=canonSem78(texto);
 for(let i=0;i<es.length;i++)for(let j=i+1;j<es.length;j++){
  const a=es[i],b=es[j],p=a.persona_a_cargo,q=b.persona_a_cargo;
  if(!p||!q||p===q||!nombres.includes(p)||!nombres.includes(q)||a.tipo!==b.tipo||a.ambito!==b.ambito)continue;
  const base=(e:Vista782)=>palabras(e.titulo).filter(w=>!palabras(e.persona_a_cargo??"").includes(w)&&!["a","al","de","del","para","el","la","los","las","con"].includes(w)).join(" ");
  if(!base(a)||base(a)!==base(b))continue;
  const t=palabras(texto);let inicio=-1,fin=-1;
  const ns=palabras(p),qs=palabras(q);
  for(let k=0;k<t.length;k++){if(ns.every((w,l)=>t[k+l]===w))inicio=k+ns.length;if(qs.every((w,l)=>t[k+l]===w))fin=k;}
  if(inicio>=0&&fin>=inicio&&t.slice(inicio,fin).every(w=>["y","e","para","a","al","de","del","el","la","los","las",...nombres.flatMap(palabras)].includes(w))&& !/\b(?:y|e) (?:el|la|los|las) de\b/.test(norm)){conj.add(i);conj.add(j);}
 }
 return conj;
}
