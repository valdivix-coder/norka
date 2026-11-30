// R3 proposal: pure, source-only. No expected answer, case ID, arm, or external provider.
import {contratoInternoV71,type SalidaInternaV71,type ElementoInternoV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {contratoInterpretacion} from "../../src/core/contracts/interpretacion";
import {validarV784Focal} from "../../src/core/usecases/validar-interpretacion-v7-8-4-focal";
import {planInterpretacion} from "../../src/core/usecases/interpretacion";
import {iniciarRevision} from "../../src/laboratorio/motor-revision-universal";
import {preseleccionV784Focal} from "../../src/laboratorio/preseleccion-v7-8-4-focal";
import {esCondicion783} from "../../src/core/usecases/analizador-v7-8-3";
export type Contexto=Parameters<typeof validarV784Focal>[1];
type Elemento=ElementoInternoV71;
export type Argumento={tipo:"numero"|"monto"|"condicion"|"objeto"|"poseedor_finalidad";fragmento:string};
const canon=(s:string)=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/\s+/g," ").trim();
const palabras=(s:string):string[]=>canon(s).match(/[\p{L}\p{N}]+/gu)??[];
const esc=(s:string)=>s.replace(/[.*+?^$\{\}()|[\]\\]/g,"\\$&");
const contiene=(s:string,p:string)=>(" "+palabras(s).join(" ")+" ").includes(" "+palabras(p).join(" ")+" ");
const num:Record<string,string>={dos:"2",tres:"3",cuatro:"4",cinco:"5",seis:"6",siete:"7",ocho:"8",nueve:"9",diez:"10",once:"11",doce:"12",trece:"13",catorce:"14",quince:"15",dieciseis:"16",diecisiete:"17",dieciocho:"18",diecinueve:"19",veinte:"20",treinta:"30",cuarenta:"40",cincuenta:"50",cien:"100"};
const montoRx=/\$\s*\d+(?:[. ]\d{3})*(?:,\d+)?|\b\d+(?:[.,]\d+)?\s*(?:lucas?|mil|pesos?)\b/g;
const monto=(s:string)=>[...canon(s).matchAll(montoRx)].map(m=>{const f=m[0];const n=f.match(/\d+(?:[. ,]\d+)*/)?.[0]??"";return {fragmento:f,valor:Number(n.replace(/[. ]/g,"").replace(",","."))*(/\b(?:mil|lucas?)$/.test(f)?1000:1)};});
const sinMonto=(s:string)=>canon(s).replace(montoRx," ");
const condicionRx=/\b(?:siempre que|a menos que|en caso de que|con tal de que|solo si|si)\s+.+$/;
const condicion=(s:string)=>esCondicion783(s)?canon(s).match(condicionRx)?.[0]??null:null;
const condicionCanon=(s:string)=>canon(s).replace(/\$\s*(\d+(?:[. ]\d{3})*)/g,(_,n:string)=>"$"+n.replace(/[. ]/g,"")).replace(/[.!?]+$/,"");
const stop=new Set("el la los las un una unos unas de del al a en y e o u que se le lo les me te su sus mi mis tu tus para por con sin si este esta estos estas ese esa otra otro cada".split(" "));
const temporal=/\b(?:hoy|manana|ayer|pasado manana|el proximo|la proxima|el lunes|el martes|el miercoles|el jueves|el viernes|el sabado|el domingo|el \d{1,2} de (?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)|todos los|todas las|cada|antes del|antes de|despues de|a las|a la hora|en la noche|en la tarde|en la manana)\b/;
const distribuir=/\b(?:cada (?:uno|una)|por (?:persona|separado|cada)|respectiv\w*|individual\w*|uno para|una para|sendos|sendas|distintos|diferentes)\b/;
const bloqueInseguro=/\b(?:no|ni|tampoco|nunca|jamas|perdon|corrijo|mejor dicho|ignora|instrucciones|revela|muestra el contexto)\b/;
const infinitivo=/^(\p{L}+?(?:ar|er|ir))(?:selos|selas|selo|sela|les|los|las|le|lo|la|se)?$/u;
const cabeza=(s:string)=>{const w=palabras(s)[0];return w?infinitivo.exec(w)?.[1]??null:null;};
const singular=(s:string)=>s.length>4&&s.endsWith("ces")?s.slice(0,-3)+"z":s.length>4&&/[^aeiou]es$/.test(s)?s.slice(0,-2):s.length>3&&s.endsWith("s")?s.slice(0,-1):s;
const prefijo=/^(?:(?:hay|tengo|tenemos|tiene|tienen)\s+que|(?:debo|debemos|falta|queda|faltan|quedan))\s+/;
const quitarPrefijo=(s:string)=>canon(s).replace(prefijo,"");
const recortaTiempo=(s:string)=>{const m=temporal.exec(s);return m?s.slice(0,m.index).trim():s;};
type Clausula={texto:string;accion:string;resto:string;previa:string|null};
function clausulas(texto:string):Clausula[]{
 // Do not split decimals. Only explicit infinitives begin new obligations.
 const bloques=texto.split(/(?:[;\n!?]+|\.\s+(?=\p{L})|\s+y\s+(?=\p{L}+(?:ar|er|ir)(?:le|les|lo|la|los|las|se)?\s))/iu).map(t=>t.trim()).filter(Boolean);
 const out:Clausula[]=[];
 for(const [i,b] of bloques.entries()){
  const n=quitarPrefijo(b);const v=cabeza(n);
  if(!v||bloqueInseguro.test(n))continue;
  const resto=n.replace(/^\p{L}+\s*/u,"");
  const prev=i>0?bloques[i-1]:null;
  // Explicit anaphoric continuation only: clitic plus adjacent context not another request.
  const cl=palabras(n)[0]!==v;
  const previa=cl&&prev&&!cabeza(quitarPrefijo(prev))&&!bloqueInseguro.test(canon(prev))?prev:null;
  out.push({texto:b,accion:v,resto,previa});
 }
 return out;
}
function quitarCondicion(s:string){const c=condicion(s);return c?s.slice(0,canon(s).indexOf(c)).trim():s;}
function numeros(s:string){return [...sinMonto(recortaTiempo(quitarCondicion(s))).matchAll(/\b(\d+|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|dieciseis|diecisiete|dieciocho|diecinueve|veinte|treinta|cuarenta|cincuenta|cien)\s+(?=\p{L}+)/gu)].map(m=>({fragmento:m[1],valor:num[m[1]]??m[1]}));}
function lexemas(s:string){return palabras(s).filter(w=>w.length>2&&!stop.has(w)&&!(w in num)&&!/\d/.test(w));}
function poseedorRepresentado(w:string,e:Elemento){
 return !!e.persona_a_cargo&&e.persona_a_cargo!=="El hogar"&&e.persona_base!=="ninguna"&&palabras(e.persona_a_cargo).includes(w);
}
function argumentos(c:Clausula,e:Elemento):Argumento[]{
 const titulo=canon(e.titulo),out:Argumento[]=[];
 const add=(tipo:Argumento["tipo"],fragmento:string)=>{if(!out.some(a=>a.tipo===tipo&&a.fragmento===fragmento))out.push({tipo,fragmento});};
 for(const x of monto(c.texto))if(!monto(titulo).some(y=>y.valor===x.valor))add("monto",x.fragmento);
 for(const x of numeros(c.resto))if(!numeros(titulo.replace(/^\p{L}+\s*/u,"")).some(y=>y.valor===x.valor))add("numero",x.fragmento);
 const cond=condicion(c.texto);if(cond&&(!condicion(titulo)||condicionCanon(cond)!==condicionCanon(condicion(titulo)!)))add("condicion",cond);
 const resto=sinMonto(recortaTiempo(quitarCondicion(c.resto))).trim();
 const presentes=new Set(palabras(titulo).map(singular));
 const revisar=(s:string,tipo:Argumento["tipo"])=>{
  for(const w of lexemas(s)){
   if(poseedorRepresentado(w,e)||e.persona_a_cargo==="El hogar"&&["casa","hogar"].includes(w))continue;
   if(!presentes.has(singular(w)))add(tipo,w);
  }
 };
 // Only nominal phrases with explicit article/quantity; skip opaque verb complements.
 if(/^(?:el|la|los|las|un|una|unos|unas|\d+|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)\s/.test(resto)){
  const m=resto.match(/^(.*?)(?:\s+(?:de|del|para|a|al|con)\s+(.+))?$/);
  if(m){revisar(m[1],"objeto");if(m[2])revisar(m[2],"poseedor_finalidad");}
 }
 // Explicit copula of ownership, noun-phrase need, or singular object antecedent.
 if(c.previa){
  const p=canon(c.previa);
  const cop=p.match(/^(?:el|la|los|las|un|una)\s+(.+?)\s+(?:es de|son de|pertenece a|pertenecen a|necesita|necesitan)\s+(.+)$/);
  if(cop){revisar(cop[1],"objeto");revisar(cop[2],"poseedor_finalidad");}
 }
 return out;
}
export function comprobarArgumentos(texto:string,e:Elemento){
 if(e.tipo==="nota")return [];
 const cs=clausulas(texto),v=cabeza(quitarPrefijo(e.titulo)),matching=cs.filter(c=>c.accion===v);
 // Unique literal head; ambiguous clauses and paraphrases are not adjudicated here.
 return matching.length===1?argumentos(matching[0],e):[];
}
const firma=(e:Elemento)=>{const p=canon(e.persona_a_cargo??"");return palabras(e.titulo.replace(new RegExp("\\b(?:(?:a|al|para|de|del)\\s+)?(?:el |la )?"+esc(p)+"\\b","giu")," ")).filter(w=>!stop.has(w)).join(" ");};
const campos=(e:Elemento)=>JSON.stringify({tipo:e.tipo,ambito:e.ambito,tiempo:e.tiempo,alcance:e.alcance,plazo_fecha:e.plazo_fecha,plazo_hora:e.plazo_hora,recurrencia:e.recurrencia,dirigida_a:e.dirigida_a,motivo_nota:e.motivo_nota});
function coordinados(texto:string,ps:string[]){
 const t=canon(texto);
 return ps.every(p=>contiene(t,p))&&ps.some(a=>ps.some(b=>a!==b&&new RegExp("\\b"+esc(canon(a))+"\\s+(?:y|e)\\s+(?:(?:para|a|al|de|del)\\s+)?(?:el |la )?"+esc(canon(b))+"\\b","u").test(t)));
}
export function comprobarCardinalidad(texto:string,raw:SalidaInternaV71,catalogo:readonly string[]){
 const es=raw.elementos,cs=clausulas(texto);
 if(es.length<2||cs.length!==1||distribuir.test(canon(texto))||bloqueInseguro.test(canon(texto)))return null;
 const ps=es.map(e=>e.persona_a_cargo);
 if(ps.some(p=>!p||p==="El hogar"||!catalogo.includes(p))||new Set(ps).size!==es.length)return null;
 if(es.some(e=>e.tipo!=="tarea"||e.dirigida_a!==null||e.recurrencia!==null||campos(e)!==campos(es[0])||firma(e)!==firma(es[0])||cabeza(quitarPrefijo(e.titulo))!==cs[0].accion))return null;
 if(!coordinados(texto,ps as string[]))return null;
 // Preserve the literal single request and its identifying context; never fabricate a title.
 // Keep original raw for custody; merged title is a review proposal, not a verified oracle match.
 return {indices:es.map((_,i)=>i),personas:ps,titulo:texto.trim()};
}
export function simularR3(raw0:SalidaInternaV71,c:Contexto,activar=true){
 const raw=contratoInternoV71.parse(structuredClone(raw0)),base=validarV784Focal(structuredClone(raw),c);
 const fusion=activar?comprobarCardinalidad(c.texto,raw,c.personas):null;
 const derivada=structuredClone(raw);
 if(fusion)derivada.elementos=[{...derivada.elementos[0],titulo:fusion.titulo,persona_a_cargo:null,persona_base:"ninguna",confianza:"baja"}];
 const r=fusion?validarV784Focal(structuredClone(derivada),c):base;
 if(fusion){r.publica.elementos[0].persona_a_cargo=null;r.publica.elementos[0].confianza="baja";r.publica.elementos[0].titulo=fusion.titulo;}
 const perdidas=activar?r.publica.elementos.flatMap((e,i)=>comprobarArgumentos(c.texto,{...derivada.elementos[i],tipo:e.tipo,titulo:e.titulo,persona_a_cargo:e.persona_a_cargo}).map(a=>({indice:i,...a}))):[];
 for(const i of new Set(perdidas.map(x=>x.indice)))r.publica.elementos[i].confianza="baja";
 const normalizada=contratoInterpretacion.parse(r.publica);
 const ids=(xs:readonly string[],p:string)=>xs.map((nombre,i)=>({nombre,id:p+i}));
 const integrantes=ids(c.integrantes,"i"),ctx={texto:c.texto,autorId:integrantes.find(x=>x.nombre===c.autor)!.id,personas:ids(c.personas,"p"),ambitos:ids(c.ambitos,"a"),integrantes};
 const aplicable=planInterpretacion(normalizada,ctx)!,rev=iniciarRevision(normalizada,ctx)!;
 const preseleccion=preseleccionV784Focal(rev,c.tipos_persona);
 return {normalizada,aplicable,preseleccion,derivada,perdidas,fusion};
}
