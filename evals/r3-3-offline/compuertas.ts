// R3.3: pure experimental gate, no provider, oracle, arm, case ID or vocabulary of concrete objects/verbs.
// Existing cardinality merger is reused without modification. Unknown grammatical categories are reported.
import type {ElementoInternoV71,SalidaInternaV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {detectarDivision,type ContextoR3} from "../r3-offline/comprobaciones";
export type Evidencia={tipo:"numero"|"monto"|"condicion"|"sustantivo"|"adjetivo_o_categoria_incierta"|"identidad"|"descarte"|"no_emparejado";fragmento:string;degrada:boolean;alcance?:"local"|"global"};
const canon=(s:string)=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/\s+/g," ").trim();
const esc=(s:string)=>s.replace(/[.*+?^$\{\}()|[\]\\]/g,"\\$&");
const palabra=(s:string,p:string)=>new RegExp("(?<![\\p{L}\\p{N}])"+esc(canon(p))+"(?![\\p{L}\\p{N}])","u").test(canon(s));
const ws=(s:string)=>canon(s).match(/[\p{L}\p{N}]+/gu)??[];
const art=new Set("el la los las un una unos unas este esta estos estas ese esa esos esas aquel aquella aquellos aquellas mi mis tu tus su sus nuestro nuestra nuestros nuestras vuestro vuestra vuestros vuestras".split(" "));
const fun=new Set("de del al a en y e o u que se le lo les me te nos os por para con sin si no ni pero sino como cuando donde antes despues mas menos cada otro otra otros otras muy ya tambien solo solamente mismo misma".split(" "));
const num:Record<string,string>={cero:"0",uno:"1",dos:"2",tres:"3",cuatro:"4",cinco:"5",seis:"6",siete:"7",ocho:"8",nueve:"9",diez:"10",once:"11",doce:"12",trece:"13",catorce:"14",quince:"15",dieciseis:"16",diecisiete:"17",dieciocho:"18",diecinueve:"19",veinte:"20",treinta:"30",cuarenta:"40",cincuenta:"50",sesenta:"60",setenta:"70",ochenta:"80",noventa:"90",cien:"100",ciento:"100"};
const monto=/\$\s*\d+(?:[. ]\d{3})*(?:,\d+)?|\b\d+(?:[. ]\d{3})*\s+(?:pesos|lucas)\b/g;
const valMonto=(x:string)=>canon(x).replace(/[. ]/g,"").replace(/^\$/,"").replace(/pesos$/,"").replace(/(\d+)lucas$/,(_,n:string)=>String(Number(n)*1000));
const montos=(s:string)=>[...canon(s).matchAll(monto)].map(m=>({literal:m[0],v:valMonto(m[0])}));
const numeros=(s:string)=>ws(canon(s).replace(monto," ")).filter(w=>/^\d+$/.test(w)||w in num).map(w=>({literal:w,v:num[w]??w}));
const cond=/\b(?:siempre que|a condicion de que|a menos que|en caso de que|con tal de que|solo si|si|menos de|mas de|hasta un maximo de|como maximo|como minimo|al menos)\s+[^;!?\n,]+/g;
const normCond=(s:string)=>canon(s).replace(monto,m=>"$"+valMonto(m)).replace(/[.!?]+$/,"");
const condiciones=(s:string)=>[...canon(s).matchAll(cond)].map(x=>x[0]);
const singular=(w:string)=>w.length>4&&w.endsWith("ces")?w.slice(0,-3)+"z":w.length>4&&/[^aeiou]es$/.test(w)?w.slice(0,-2):w.length>3&&w.endsWith("s")?w.slice(0,-1):w;
const infinitivo=/^[\p{L}]+(?:ar|er|ir)(?:selo|sela|les|le|los|las|lo|la|se)?$/u;

const lemas=(w:string)=>canon(w).replace(/(ar|er|ir)(?:selo|sela|selos|selas|les|le|los|las|lo|la|se)$/,"$1");
const tokens=(s:string)=>s.normalize("NFC").match(/[\p{L}\p{N}]+|[;,.!?]/gu)??[];
const estado=/^(?:ser|soy|eres|es|somos|son|era[n]?|fue(?:ron)?|sea[n]?|sido|estar|estoy|estás|está|estamos|están|estaba[n]?|estuvo|estuvieron|esté[n]?|estado|qued(?:ar|a|an|ó|aron|aba[n]?|e[n]?|ado)|and(?:ar|a|an|uvo|uvieron|e[n]?|ado)|seg(?:uir|uía[n]?|uido)|sigue[n]?|siga[n]?|parec(?:er|e[n]?|ía[n]?|ió|ido|a[n]?))$/u;
export function nominales(s:string,ctx:ContextoR3){
 const ts=tokens(s).map(x=>x.toLowerCase()),nom=new Set<string>(),inciertos=new Set<string>();
 const nombres=new Set([...ctx.personas_a_cargo,...ctx.integrantes].flatMap(ws));
 for(let i=0;i<ts.length;i++){
  const w=ts[i],p=ts[i-1]??"",k=canon(w);
  if(art.has(w)||fun.has(w)||estado.test(w)||k in num||/^\d+$/.test(w)||w.length<2||nombres.has(k))continue;
  if(estado.test(p)){inciertos.add(k);continue;}
  if(infinitivo.test(k)&&!art.has(p)&&!["de","del","al"].includes(p)){inciertos.add(k);continue;}
  if(art.has(p)||canon(p) in num||/^\d+$/.test(p)||["de","del","al"].includes(p)||infinitivo.test(canon(p))&&!infinitivo.test(k))nom.add(k);
  else inciertos.add(k);
 }
 return {nom:[...nom],inciertos:[...inciertos].filter(w=>!nom.has(w))};
}
function activa(texto:string,raw:SalidaInternaV71){
 let s=texto.normalize('NFC');const descartes:string[]=[];
 // Only remove literal, source-backed spans declared by the model, and record them.
 for(const d of raw.descartes){const q=d.evidencia.normalize("NFC");if(q&&palabra(s,q)){s=s.replace(new RegExp("(?<![\\p{L}\\p{N}])"+esc(q)+"(?![\\p{L}\\p{N}])","giu")," ");descartes.push(q);}}
 // A correction with explicit contrast: remove the preceding nominal span, not the whole action.
 s=s.replace(/((?:de|del|para|a|al)\s+(?:(?:el|la|los|las)\s+)?[\p{L}]+(?:\s+[\p{L}]+){0,2})\s*,\s*(?:no|perd[oó]n|corrijo|mejor dicho)\s*,?\s*(?=(?:de|del|para|a|al|el|la|los|las)\s)/giu,(_,q:string)=>{descartes.push(q);return " ";});
 // Negation of a whole command with an explicit contrasting command.
 s=s.replace(/(?:^|[;.!?]\s*)\s*(?:no|ni|nunca)\s+[^;.!?]+?(?=\s+(?:sino|mejor)\s+|[;.!?]|$)/giu,m=>{descartes.push(m);return " ";});
 return {s,descartes};
}

type Segmento={texto:string;verbo:string;retoma:boolean};
const clitico=/(?:ar|er|ir)(?:selo|sela|selos|selas|les|le|los|las|lo|la|se)$/u;
function verboOrden(texto:string,lemasSalida:string[]){
 const w=ws(texto),j=w[0]==="que"?1:0;
 const primero=w[j]??"";
 if(infinitivo.test(primero))return {verbo:lemas(primero),retoma:clitico.test(primero)};
 // Inflected orders: use regular morphology of output verb, no list of concrete verbs.
 const hit=lemasSalida.find(v=>{
  const raiz=v.slice(0,-2);
  return raiz.length>=2&&new RegExp("^"+esc(raiz)+"(?:a|e|an|en|ad|ed|id|amos|emos)(?:se|le|les|lo|la|los|las|selo|sela)?$").test(primero);
 });
 return hit?{verbo:hit,retoma:/(?:le|les|lo|la|los|las|selo|sela)$/.test(primero)}:null;
}
export function segmentar(texto:string,es:readonly ElementoInternoV71[]){
 const lemasSalida=es.flatMap(e=>{const w=ws(e.titulo);return w.filter(x=>infinitivo.test(x)).map(lemas);});
 const trozos=texto.split(/(?:[;,!?]+|\.\s+|\s+(?:y|e|despu[eé]s)\s+)/iu).map(x=>x.trim()).filter(Boolean);
 let antecedente="";const segmentos:Segmento[]=[];
 for(const t of trozos){
  const q=verboOrden(t,lemasSalida);
  if(q)segmentos.push({texto:t,...q});
  else if(segmentos.length)segmentos[segmentos.length-1].texto+=" "+t;
  else antecedente+=(antecedente?" ":"")+t;
 }
 return {antecedente,segmentos};
}
function limpioTiempo(s:string,e:ElementoInternoV71){
 if(!(e.plazo_fecha||e.plazo_hora||e.recurrencia||e.tiempo.length))return s;
 let x=s;
 for(const t of e.tiempo)x=x.replace(new RegExp("(?<![\\p{L}\\p{N}])"+esc(t)+"(?![\\p{L}\\p{N}])","giu")," ");
 return x;
}
function faltantes(s:string,e:ElementoInternoV71,ctx:ContextoR3,alcance:"local"|"global"):Evidencia[]{
 s=limpioTiempo(s,e);const t=e.titulo,out:Evidencia[]=[];
 const add=(tipo:Evidencia["tipo"],fragmento:string,degrada=true)=>{if(!out.some(x=>x.tipo===tipo&&x.fragmento===fragmento))out.push({tipo,fragmento,degrada,alcance});};
 for(const n of numeros(s))if(!numeros(t).some(x=>x.v===n.v))add("numero",n.literal);
 for(const m of montos(s))if(!montos(t).some(x=>x.v===m.v))add("monto",m.literal);
 for(const c of condiciones(s))if(!condiciones(t).some(x=>normCond(x)===normCond(c)))add("condicion",c);
 const fuente=s.replace(monto," ").replace(new RegExp(cond.source,"giu")," ");
 const titulo=new Set(ws(t).map(singular)),n=nominales(fuente,ctx);
 for(const w of n.nom)if(!titulo.has(singular(w)))add("sustantivo",w);
 for(const w of n.inciertos)if(!titulo.has(singular(w)))add("adjetivo_o_categoria_incierta",w,false);
 return out;
}
function identidad(original:string,s:string,e:ElementoInternoV71,ctx:ContextoR3):Evidencia[]{
 const p=e.persona_a_cargo,fail=(fragmento:string):Evidencia=>({tipo:"identidad",fragmento,degrada:true});
 if(!p)return [];
 if(!ctx.personas_a_cargo.includes(p))return [fail("fuera de catálogo")];
 if(p==="El hogar"){
  // Explicit domestic anchor required, rather than assuming any purchase is communal.
  if(!/\b(?:casa|hogar|nuestr[oa]s?|comun|compartid[oa]s?)\b/u.test(canon(s)))return [fail("sin ancla doméstica o común explícita")];
 }else if(!palabra(original,p))return [fail("beneficiario no nombrado literalmente")];
 // Any other named possessor is conservatively a veto. Use catalog names plus proper-name
 // orthography; never infer an identity from a pronoun or substitute a beneficiary.
 const nombres=[...new Set([...ctx.personas_a_cargo,...ctx.integrantes,...(original.match(/(?<![\p{L}])\p{Lu}[\p{Ll}\p{M}]+(?:\s+\p{Lu}[\p{Ll}\p{M}]+)*/gu)??[])])];
 const otros=nombres.filter(n=>canon(n)!==canon(p)&&!art.has(canon(n))&&!fun.has(canon(n))&&palabra(s,n));
 const posesion=(n:string)=>new RegExp("\\b(?:de|del|pertenece a|pertenece al|pertenecen a|pertenecen al)\\s+(?:(?:el|la|los|las)\\s+)?"+esc(canon(n))+"(?![\\p{L}\\p{N}])","u").test(canon(s));
 const conflictos=otros.filter(posesion);
 return conflictos.map(n=>fail("otro poseedor nombrado: "+n));
}

export function emparejar(segmentos:Segmento[],es:readonly ElementoInternoV71[],ctx:ContextoR3){
 const opciones=es.flatMap((e,i)=>segmentos.flatMap((s,j)=>{
  const v=ws(e.titulo).filter(w=>infinitivo.test(w)).map(lemas);
  if(!v.includes(s.verbo))return [];
  const n=new Set(nominales(s.texto,ctx).nom.map(singular)),score=ws(e.titulo).filter(w=>n.has(singular(w))).length;
  return [{i,j,score}];
 })).sort((a,b)=>b.score-a.score||Math.abs(a.i-a.j)-Math.abs(b.i-b.j)||a.i-b.i||a.j-b.j);
 const mapa=es.map(()=>-1),usados=new Set<number>();
 for(const o of opciones)if(mapa[o.i]===-1&&!usados.has(o.j)){mapa[o.i]=o.j;usados.add(o.j);}
 return mapa;
}
const expBenef=(s:string,e:ElementoInternoV71)=>!!e.persona_a_cargo&&new RegExp("\\b(?:para|a)\\s+"+esc(canon(e.persona_a_cargo))+"\\b").test(canon(s));
export type R33={salida:SalidaInternaV71;revisiones:{indice:number;origen:number[];fusion:boolean;evidencias:Evidencia[]}[];registros:{indice:number;evidencias:Evidencia[]}[];fusiones:number[][]};
export function comprobarR33(texto:string,raw:SalidaInternaV71,ctx:ContextoR3):R33{
 const {s,descartes}=activa(texto,raw),fusiones=detectarDivision(texto,raw.elementos,ctx),eliminados=new Set(fusiones.flatMap(g=>g.slice(1)));
 const origen=raw.elementos.map((_,i)=>i).filter(i=>!eliminados.has(i));
 const elementos=origen.map(i=>{const e=structuredClone(raw.elementos[i]);return fusiones.some(g=>g[0]===i)?{...e,titulo:texto.trim(),persona_a_cargo:null,persona_base:"ninguna" as const,confianza:"baja" as const}:e;});
 const {antecedente,segmentos}=segmentar(s,elementos),mapa=emparejar(segmentos,elementos,ctx);
 const retoman=segmentos.flatMap((x,i)=>x.retoma?[i]:[]);
 const propio=segmentos.length===1?0:retoman.length===1?retoman[0]:-1;
 const compartido=propio===-1?antecedente:"";
 const revisiones:R33["revisiones"]=[],registros:R33["registros"]=[];
 const global=compartido?faltantes(compartido,{...elementos[0],titulo:elementos.map(e=>e.titulo).join("; "),tiempo:elementos.flatMap(e=>e.tiempo)},ctx,"global"):[];
 // A segment with no matched output cannot silently disappear.
 const sinSalida=segmentos.filter((_,i)=>!mapa.includes(i));
 for(const [i,e] of elementos.entries()){
  const g=fusiones.find(x=>x[0]===origen[i]),j=mapa[i],seg=segmentos[j];
  const evidencias:Evidencia[]=[];
  if(!seg&&!g)evidencias.push({tipo:"no_emparejado",fragmento:e.titulo,degrada:true,alcance:"local"});
  const local=seg?seg.texto+(propio===j?"; "+antecedente:""):s;
  if(!g)evidencias.push(...faltantes(local,e,ctx,"local"),...global);
  if(sinSalida.length&&!g)evidencias.push(...sinSalida.map(x=>({tipo:"no_emparejado" as const,fragmento:x.texto,degrada:true,alcance:"global" as const})));
  const alcanceIdent=seg?(expBenef(seg.texto,e)?seg.texto:seg.texto+(propio===j||seg.retoma?" "+antecedente:"")):s;
  evidencias.push(...identidad(texto,alcanceIdent,e,ctx),...descartes.map(fragmento=>({tipo:"descarte" as const,fragmento,degrada:false})));
  if(g||evidencias.some(x=>x.degrada)){e.confianza="baja";revisiones.push({indice:i,origen:g??[origen[i]],fusion:!!g,evidencias});}
  registros.push({indice:i,evidencias});
 }
 return {salida:{...structuredClone(raw),elementos},revisiones,registros,fusiones};
}
// Apply to already-normalized baseline, not re-normalize non-fused actions: strict monotonicity.
export function compuertaFinal<T extends {confianza:string},U extends {por_revisar:boolean}>(normalizada:readonly T[],aplicable:readonly U[],preseleccion:readonly number[],r:R33){
 const bloqueados=new Set(r.revisiones.map(x=>x.indice));
 return {normalizada:normalizada.map((x,i)=>bloqueados.has(i)?{...x,confianza:"baja"}:x),aplicable:aplicable.map((x,i)=>bloqueados.has(i)?{...x,por_revisar:true}:x),preseleccion:preseleccion.filter(i=>!bloqueados.has(i))};
}
