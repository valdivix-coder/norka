// R3.4: compuerta experimental pura (R34-REGLAS.md). Sin proveedor, oráculo, brazo, códigos de caso ni
// vocabulario de objetos o verbos concretos. Parte de una copia de R3.3 congelada: con R34_APAGADAS el
// resultado debe ser idéntico a comprobarR33 (invariante probada). Cada regla vive detrás de su bandera.
import type {ElementoInternoV71,SalidaInternaV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {detectarDivision,type ContextoR3} from "../r3-offline/comprobaciones";
import {compuertaFinal,type Evidencia} from "../r3-3-offline/compuertas";

export type ReglasR34={A_modoCompartido:boolean;B_argumentoAjeno:boolean;C_poseedorAjeno:boolean;D_anclaDomestica:boolean;E1_parentesis:boolean;E2_prohibicion:boolean;F_singular:boolean;G_beneficiarioMediado:boolean;H_rolPersona:boolean};
// R3.4b (DICTAMEN-R34 K4): B desactivada por defecto (relaja sin efecto medible); G retirada (falla su condición
// de salida: en E4 retira 20/43 correctas). Sus pruebas quedan como documentación del mecanismo. H: PR-ROL v2.
// K12 (DICTAMEN-R34b): E1 retirada (relaja sin efecto medible en E4 ni D2). B retirada definitivamente.
export const R34_REGLAS:Readonly<ReglasR34>=Object.freeze({A_modoCompartido:true,B_argumentoAjeno:false,C_poseedorAjeno:true,D_anclaDomestica:true,E1_parentesis:false,E2_prohibicion:true,F_singular:true,G_beneficiarioMediado:false,H_rolPersona:true});
export const R34_APAGADAS:Readonly<ReglasR34>=Object.freeze({A_modoCompartido:false,B_argumentoAjeno:false,C_poseedorAjeno:false,D_anclaDomestica:false,E1_parentesis:false,E2_prohibicion:false,F_singular:false,G_beneficiarioMediado:false,H_rolPersona:false});
export type EvidenciaR34=Omit<Evidencia,"tipo">&{tipo:Evidencia["tipo"]|"descarte_en_titulo"};
export type R34={salida:SalidaInternaV71;revisiones:{indice:number;origen:number[];fusion:boolean;evidencias:EvidenciaR34[]}[];registros:{indice:number;evidencias:EvidenciaR34[]}[];fusiones:number[][]};

// ---- Utilidades copiadas de R3.3 sin cambios ----
const canon=(s:string)=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/\s+/g," ").trim();
const esc=(s:string)=>s.replace(/[.*+?^$\{\}()|[\]\\]/g,"\\$&");
const palabra=(s:string,p:string)=>new RegExp("(?<![\\p{L}\\p{N}])"+esc(canon(p))+"(?![\\p{L}\\p{N}])","u").test(canon(s));
const ws=(s:string):string[]=>canon(s).match(/[\p{L}\p{N}]+/gu)??[];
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
function nominales(s:string,ctx:ContextoR3){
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
type Segmento={texto:string;verbo:string;retoma:boolean};
const clitico=/(?:ar|er|ir)(?:selo|sela|selos|selas|les|le|los|las|lo|la|se)$/u;
function verboOrden(texto:string,lemasSalida:string[]){
 const w=ws(texto),j=w[0]==="que"?1:0;
 const primero=w[j]??"";
 if(infinitivo.test(primero))return {verbo:lemas(primero),retoma:clitico.test(primero)};
 const hit=lemasSalida.find(v=>{
  const raiz=v.slice(0,-2);
  return raiz.length>=2&&new RegExp("^"+esc(raiz)+"(?:a|e|an|en|ad|ed|id|amos|emos)(?:se|le|les|lo|la|los|las|selo|sela)?$").test(primero);
 });
 return hit?{verbo:hit,retoma:/(?:le|les|lo|la|los|las|selo|sela)$/.test(primero)}:null;
}
function segmentar(texto:string,es:readonly ElementoInternoV71[]){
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
function limpioTiempo(s:string,e:Pick<ElementoInternoV71,"plazo_fecha"|"plazo_hora"|"recurrencia"|"tiempo">){
 if(!(e.plazo_fecha||e.plazo_hora||e.recurrencia||e.tiempo.length))return s;
 let x=s;
 for(const t of e.tiempo)x=x.replace(new RegExp("(?<![\\p{L}\\p{N}])"+esc(t)+"(?![\\p{L}\\p{N}])","giu")," ");
 return x;
}
function emparejar(segmentos:Segmento[],es:readonly ElementoInternoV71[],ctx:ContextoR3){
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

// ---- R34-A (paso 5): respaldo verbal. Una acción cuyo verbo no aparece en la captura con morfología
// verbal regular es una acción sin respaldo: no habilita el modo compartido ni cubre argumentos de otra.
// K1 (R3.4b): sin participios (estado logrado) y sin formas tras un verbo de estado o tras «ya» (adjetivo de
// estado o acción ya realizada). Solo listas gramaticales: verbos copulativos de R3.3 en forma canónica y «ya».
const finVerbal="(?:ar|er|ir|a|e|an|en|amos|emos|ad|ed|id|ando|iendo)(?:selo|sela|selos|selas|les|le|los|las|lo|la|se)?";
const estadoCanon=/^(?:ser|soy|eres|es|somos|son|eran?|fue(?:ron)?|sean?|sido|estar|estoy|estas|esta|estamos|estan|estaban?|estuvo|estuvieron|esten?|estado|qued(?:ar|a|an|o|aron|aban?|en?|ado)|and(?:ar|a|an|uvo|uvieron|en?|ado)|seg(?:uir|uian?|uido)|siguen?|sigan?|parec(?:er|en?|ian?|io|ido|an?))$/u;
// K1′ (DICTAMEN-R34b): las formas en «-a»/«-e» sin clítico son homógrafas de adjetivos de estado («la mesa limpia»).
// Solo cuentan con un determinante inmediatamente después (verbo con objeto) y sin «artículo + sustantivo» delante.
const determinante=new Set(["el","la","los","las","un","una","unos","unas","su","sus","mi","mis","tu","tus","nuestro","nuestra","nuestros","nuestras","al","del"]);
const respaldoVerbal=(texto:string,e:ElementoInternoV71)=>{const vs=ws(e.titulo).filter(w=>infinitivo.test(w)).map(lemas),fuente=ws(texto);return vs.some(v=>{const raiz=v.slice(0,-2),re=new RegExp("^"+esc(raiz)+finVerbal+"$","u");return raiz.length>=2&&fuente.some((w,i)=>{
 if(!re.test(w)||estadoCanon.test(fuente[i-1]??"")||fuente.slice(Math.max(0,i-3),i).includes("ya"))return false;
 const fin=w.slice(raiz.length);
 return !(fin==="a"||fin==="e")||(determinante.has(fuente[i+1]??"")&&!determinante.has(fuente[i-2]??""));});});};

// ---- R34-F: igualdad de sustantivos por formas candidatas ----
const candidatos=(w:string)=>{const c=new Set([w]);if(w.endsWith("s"))c.add(w.slice(0,-1));if(w.endsWith("es"))c.add(w.slice(0,-2));if(w.endsWith("ces"))c.add(w.slice(0,-3)+"z");return c;};
const igual=(a:string,b:string,R:ReglasR34)=>R.F_singular?[...candidatos(a)].some(x=>candidatos(b).has(x)):singular(a)===singular(b);
const sustEn=(w:string,t:string,R:ReglasR34)=>ws(t).some(x=>igual(x,w,R));
// ---- R34-D: ancla doméstica representada por El hogar ----
const anclaDom=(w:string)=>/^(?:casa|casas)$/.test(w);

// ---- R34-E: descartes extra y prohibición ----
const marcador="(?:no|ni|nunca|en vez de|en lugar de|mejor dicho|perd[oó]n|corrijo|no es)";
const numPal="(?:\\d+|"+Object.keys(num).join("|")+")";
function activa(texto:string,raw:SalidaInternaV71,R:ReglasR34){
 let s=texto.normalize('NFC');const descartes:string[]=[];
 for(const d of raw.descartes){const q=d.evidencia.normalize("NFC");if(q&&palabra(s,q)){s=s.replace(new RegExp("(?<![\\p{L}\\p{N}])"+esc(q)+"(?![\\p{L}\\p{N}])","giu")," ");descartes.push(q);}}
 if(R.E1_parentesis){ // K3 · E1: relaja (lo contrastado deja de exigirse)
  // Paréntesis de contraste: «(no el tapiz)», «(en vez de …)».
  s=s.replace(new RegExp("\\(\\s*"+marcador+"(?![\\p{L}])[^)]*\\)","giu"),m=>{descartes.push(m);return " ";});
  // Número corregido: «dos, no, tres».
  s=s.replace(new RegExp("(?<![\\p{L}\\p{N}])("+numPal+")\\s*,\\s*"+marcador+"\\s*,?\\s*(?="+numPal+"(?![\\p{L}\\p{N}]))","giu"),(_,q:string)=>{descartes.push(q);return " ";});
 }
 s=s.replace(/((?:de|del|para|a|al)\s+(?:(?:el|la|los|las)\s+)?[\p{L}]+(?:\s+[\p{L}]+){0,2})\s*,\s*(?:no|perd[oó]n|corrijo|mejor dicho)\s*,?\s*(?=(?:de|del|para|a|al|el|la|los|las)\s)/giu,(_,q:string)=>{descartes.push(q);return " ";});
 s=s.replace(/(?:^|[;.!?]\s*)\s*(?:no|ni|nunca)\s+[^;.!?]+?(?=\s+(?:sino|mejor)\s+|[;.!?]|$)/giu,m=>{descartes.push(m);return " ";});
 return {s,descartes};
}
function prohibidos(descartes:string[],s:string,titulo:string,ctx:ContextoR3,R:ReglasR34):EvidenciaR34[]{
 const out:EvidenciaR34[]=[],act=nominales(s,ctx).nom,actNum=new Set(numeros(s).map(x=>x.v));
 for(const d of descartes){
  const ns=nominales(d.replace(/^\(|\)$/g," "),ctx).nom.filter(w=>sustEn(w,titulo,R)&&!act.some(a=>igual(a,w,R)));
  const nn=numeros(d).filter(x=>numeros(titulo).some(y=>y.v===x.v)&&!actNum.has(x.v));
  for(const f of [...ns,...nn.map(x=>x.literal)])if(!out.some(x=>x.fragmento===f))out.push({tipo:"descarte_en_titulo",fragmento:f,degrada:true});
 }
 return out;
}

// ---- Comprobación de argumentos por título (R3.3 + F + D) ----
function faltantes(s:string,e:ElementoInternoV71,ctx:ContextoR3,alcance:"local"|"global",R:ReglasR34):Evidencia[]{
 s=limpioTiempo(s,e);const t=e.titulo,out:Evidencia[]=[];
 const add=(tipo:Evidencia["tipo"],fragmento:string,degrada=true)=>{if(!out.some(x=>x.tipo===tipo&&x.fragmento===fragmento))out.push({tipo,fragmento,degrada,alcance});};
 for(const n of numeros(s))if(!numeros(t).some(x=>x.v===n.v))add("numero",n.literal);
 for(const m of montos(s))if(!montos(t).some(x=>x.v===m.v))add("monto",m.literal);
 for(const c of condiciones(s))if(!condiciones(t).some(x=>normCond(x)===normCond(c)))add("condicion",c);
 const fuente=s.replace(monto," ").replace(new RegExp(cond.source,"giu")," ");
 const titulo=new Set(ws(t).map(singular)),n=nominales(fuente,ctx);
 const omitir=(w:string)=>R.D_anclaDomestica&&e.persona_a_cargo==="El hogar"&&anclaDom(w);
 const enT=(w:string)=>R.F_singular?sustEn(w,t,R):titulo.has(singular(w));
 for(const w of n.nom)if(!enT(w)&&!omitir(w))add("sustantivo",w);
 for(const w of n.inciertos)if(!enT(w))add("adjetivo_o_categoria_incierta",w,false);
 return out;
}
// ---- Cobertura de captura con multiplicidad por pares (principio 4 / C5) ----
function cobertura(s:string,es:readonly ElementoInternoV71[],ctx:ContextoR3,R:ReglasR34):Evidencia[]{
 const tiempo={plazo_fecha:null,plazo_hora:null,recurrencia:null,tiempo:es.flatMap(e=>e.tiempo)};
 const f=limpioTiempo(s,tiempo),titulos=es.map(e=>e.titulo),out:Evidencia[]=[];
 const add=(tipo:Evidencia["tipo"],fragmento:string)=>{if(!out.some(x=>x.tipo===tipo&&x.fragmento===fragmento))out.push({tipo,fragmento,degrada:true,alcance:"global"});};
 const fuente=f.replace(monto," ").replace(new RegExp(cond.source,"giu")," "),nom=nominales(fuente,ctx).nom;
 const hogar=es.some(e=>e.persona_a_cargo==="El hogar")&&R.D_anclaDomestica;
 const nucleo=(resto:string)=>{const m=resto.match(/^\s*(?:de\s+)?(?:(?:el|la|los|las)\s+)?([\p{L}]+)/u);return m&&nom.includes(m[1])?m[1]:null;};
 const pares=new Map<string,{tipo:"numero"|"monto";v:string;literal:string;n:string|null}>();
 const c=canon(f);
 for(const m of c.matchAll(monto)){const v=valMonto(m[0]),n=nucleo(c.slice(m.index!+m[0].length));pares.set("m"+v+"|"+n,{tipo:"monto",v,literal:m[0],n});}
 const sinMonto=c.replace(monto,x=>" ".repeat(x.length));
 for(const m of sinMonto.matchAll(new RegExp("(?<![\\p{L}\\p{N}])"+numPal+"(?![\\p{L}\\p{N}])","gu"))){const v=num[m[0]]??m[0],n=nucleo(sinMonto.slice(m.index!+m[0].length));pares.set("n"+v+"|"+n,{tipo:"numero",v,literal:m[0],n});}
 for(const p of pares.values()){
  const ok=titulos.some(t=>(p.tipo==="monto"?montos(t).some(x=>x.v===p.v):numeros(t).some(x=>x.v===p.v))&&(!p.n||sustEn(p.n,t,R)));
  if(!ok)add(p.tipo,p.n?p.literal+" "+p.n:p.literal);
 }
 for(const x of condiciones(f))if(!titulos.some(t=>condiciones(t).some(y=>normCond(y)===normCond(x))))add("condicion",x);
 for(const w of nom)if(!(hogar&&anclaDom(w))&&!titulos.some(t=>sustEn(w,t,R)))add("sustantivo",w);
 return out;
}
// ---- R34-H (PR-ROL v2 + addendum): beneficiario externo. Solo degrada. ----
// Patrón por aparición de P: MARCO [art] N (de|del) [art] P, sobre palabras canónicas del alcance.
// MARCO = para | a | al; con a/al, la palabra siguiente a P no puede ser «que». N: lista cerrada de parentesco y
// relación social (excepción explícita al principio 5); progenitores solo con «para»; papa/papas exigen el/los.
const progenitor=["padre","madre","mama","papa"];
const rolPersona=new Set([...progenitor,"abuelo","abuela","bisabuelo","bisabuela","primo","prima","hermano","hermana","hijo","hija","sobrino","sobrina","nieto","nieta","padrino","madrina","ahijado","ahijada","suegro","suegra","cunado","cunada","yerno","nuera","esposo","esposa","pareja","pololo","polola","novio","novia","compadre","comadre","amigo","amiga","companero","companera","vecino","vecina"].flatMap(w=>[w,w+"s"]));
const artDef=new Set(["el","la","los","las"]);
function beneficiarioExterno(alcance:string,p:string):string|null{
 const t=ws(alcance),P=ws(p),n=P.length;let hit:string|null=null,apariciones=0;
 for(let i=0;i+n<=t.length;i++){
  if(P.some((w,k)=>t[i+k]!==w))continue;
  apariciones++;
  let k=i-1;if(artDef.has(t[k]))k--;
  if(t[k]!=="de"&&t[k]!=="del")return null;k--;
  const N=t[k];if(!rolPersona.has(N))return null;k--;
  const artN=artDef.has(t[k])?t[k]:null;if(artN)k--;
  const m=t[k];if(m!=="para"&&m!=="a"&&m!=="al")return null;
  const base=N.endsWith("s")&&rolPersona.has(N.slice(0,-1))?N.slice(0,-1):N;
  if(progenitor.includes(base)&&m!=="para")return null;
  if((N==="papa"&&artN!=="el")||(N==="papas"&&artN!=="los"))return null;
  if(m!=="para"&&t[i+n]==="que")return null;
  hit=N;
 }
 return apariciones>0?hit:null;
}
// ---- Identidad (R3.3 + C + G + H) ----
function identidad(original:string,s:string,e:ElementoInternoV71,ctx:ContextoR3,R:ReglasR34,vecinos:readonly ElementoInternoV71[]):Evidencia[]{
 const p=e.persona_a_cargo,fail=(fragmento:string):Evidencia=>({tipo:"identidad",fragmento,degrada:true});
 if(!p)return [];
 if(!ctx.personas_a_cargo.includes(p))return [fail("fuera de catálogo")];
 const extra:Evidencia[]=[];
 if(p==="El hogar"){
  if(!/\b(?:casa|hogar|nuestr[oa]s?|comun|compartid[oa]s?)\b/u.test(canon(s)))return [fail("sin ancla doméstica o común explícita")];
 }else{
  if(!palabra(original,p))return [fail("beneficiario no nombrado literalmente")];
  // H se evalúa tras el nombre literal y antes del veto de poseedor; C nunca la suprime.
  if(R.H_rolPersona){const N=beneficiarioExterno(s,p);if(N)extra.push(fail("beneficiario externo: "+N+" de "+p));}
  if(R.G_beneficiarioMediado){
   const catalogo=new Set([...ctx.personas_a_cargo,...ctx.integrantes].flatMap(ws)),o=canon(original),P=esc(canon(p));
   const total=[...o.matchAll(new RegExp("(?<![\\p{L}\\p{N}])"+P+"(?![\\p{L}\\p{N}])","gu"))].length;
   const mediados=[...o.matchAll(new RegExp("\\b(?:para|a)\\s+(?:el|la|los|las)\\s+([\\p{L}]+)\\s+de\\s+"+P+"(?![\\p{L}\\p{N}])","gu"))].filter(m=>!catalogo.has(m[1])).length;
   if(total>0&&mediados===total)extra.push(fail("beneficiario mediado por poseedor"));
  }
 }
 const nombres=[...new Set([...ctx.personas_a_cargo,...ctx.integrantes,...(original.match(/(?<![\p{L}])\p{Lu}[\p{Ll}\p{M}]+(?:\s+\p{Lu}[\p{Ll}\p{M}]+)*/gu)??[])])];
 const otros=nombres.filter(n=>canon(n)!==canon(p)&&!art.has(canon(n))&&!fun.has(canon(n))&&palabra(s,n));
 const posesion=(n:string)=>new RegExp("\\b(?:de|del|pertenece a|pertenece al|pertenecen a|pertenecen al)\\s+(?:(?:el|la|los|las)\\s+)?"+esc(canon(n))+"(?![\\p{L}\\p{N}])","u").test(canon(s));
 const tareas=vecinos.filter(x=>x.tipo!=="nota");
 // R34-C: el poseedor pertenece a otra acción (está en su título, no en el propio) y hay ≥ 2 acciones.
 const ajeno=(n:string)=>R.C_poseedorAjeno&&tareas.length>=2&&!palabra(e.titulo,n)&&tareas.some(x=>x!==e&&palabra(x.titulo,n));
 const conflictos=otros.filter(posesion).filter(n=>!ajeno(n));
 return [...conflictos.map(n=>fail("otro poseedor nombrado: "+n)),...extra];
}

export function comprobarR34(texto:string,raw:SalidaInternaV71,ctx:ContextoR3,reglas:Readonly<ReglasR34>=R34_REGLAS):R34{
 const R=reglas;
 const {s,descartes}=activa(texto,raw,R),fusiones=detectarDivision(texto,raw.elementos,ctx),eliminados=new Set(fusiones.flatMap(g=>g.slice(1)));
 const origen=raw.elementos.map((_,i)=>i).filter(i=>!eliminados.has(i));
 const elementos=origen.map(i=>{const e=structuredClone(raw.elementos[i]);return fusiones.some(g=>g[0]===i)?{...e,titulo:texto.trim(),persona_a_cargo:null,persona_base:"ninguna" as const,confianza:"baja" as const}:e;});
 const {antecedente,segmentos}=segmentar(s,elementos),mapa=emparejar(segmentos,elementos,ctx);
 const retoman=segmentos.flatMap((x,i)=>x.retoma?[i]:[]);
 const propio=segmentos.length===1?0:retoman.length===1?retoman[0]:-1;
 const compartido=propio===-1?antecedente:"";
 const sinSalida=segmentos.filter((_,i)=>!mapa.includes(i));
 const esFusion=(i:number)=>!!fusiones.find(x=>x[0]===origen[i]);
 // R34-A: emparejamiento inseguro si una tarea no fusionada no tiene segmento o sobra un segmento.
 const sueltas=elementos.flatMap((e,i)=>e.tipo!=="nota"&&!esFusion(i)&&mapa[i]===-1?[e]:[]);
 const inseguro=R.A_modoCompartido&&(sinSalida.length>0||sueltas.length>0)&&sueltas.every(e=>respaldoVerbal(texto,e));
 const cob=inseguro||R.B_argumentoAjeno?cobertura(s,elementos,ctx,R):[];
 const revisiones:R34["revisiones"]=[],registros:R34["registros"]=[];
 const global=!inseguro&&compartido?faltantes(compartido,{...elementos[0],titulo:elementos.map(e=>e.titulo).join("; "),tiempo:elementos.flatMap(e=>e.tiempo)},ctx,"global",R):[];
 for(const [i,e] of elementos.entries()){
  const g=fusiones.find(x=>x[0]===origen[i]),j=mapa[i],seg=segmentos[j];
  const evidencias:EvidenciaR34[]=[];
  if(inseguro){
   if(!g)evidencias.push(...cob);
  }else{
   if(!seg&&!g)evidencias.push({tipo:"no_emparejado",fragmento:e.titulo,degrada:true,alcance:"local"});
   const local=seg?seg.texto+(propio===j?"; "+antecedente:""):s;
   if(!g){
    let loc=faltantes(local,e,ctx,"local",R);
    // R34-B: lo que está en el título de otra acción no se exige localmente si la captura queda cubierta;
    // si no queda cubierta, no se descarta nada (las evidencias locales siguen degradando).
    if(R.B_argumentoAjeno&&cob.length===0){
     // Solo cubren las acciones emparejadas a un segmento (paso 5).
     const otros=elementos.filter((_,k)=>k!==i&&mapa[k]!==-1).map(x=>x.titulo);
     const enOtro=(x:Evidencia)=>x.tipo==="numero"?otros.some(t=>numeros(t).some(y=>y.v===(num[canon(x.fragmento)]??canon(x.fragmento)))):x.tipo==="monto"?otros.some(t=>montos(t).some(y=>y.v===valMonto(x.fragmento))):x.tipo==="condicion"?otros.some(t=>condiciones(t).some(y=>normCond(y)===normCond(x.fragmento))):x.tipo==="sustantivo"?otros.some(t=>sustEn(x.fragmento,t,R)):false;
     loc=loc.filter(x=>!enOtro(x));
    }
    evidencias.push(...loc,...global);
   }
   if(sinSalida.length&&!g)evidencias.push(...sinSalida.map(x=>({tipo:"no_emparejado" as const,fragmento:x.texto,degrada:true,alcance:"global" as const})));
  }
  const alcanceIdent=seg?(expBenef(seg.texto,e)?seg.texto:seg.texto+(propio===j||seg.retoma?" "+antecedente:"")):s;
  evidencias.push(...identidad(texto,alcanceIdent,e,ctx,R,elementos));
  if(R.E2_prohibicion&&!g)evidencias.push(...prohibidos(descartes,s,e.titulo,ctx,R));
  evidencias.push(...descartes.map(fragmento=>({tipo:"descarte" as const,fragmento,degrada:false})));
  if(g||evidencias.some(x=>x.degrada)){e.confianza="baja";revisiones.push({indice:i,origen:g??[origen[i]],fusion:!!g,evidencias});}
  registros.push({indice:i,evidencias});
 }
 return {salida:{...structuredClone(raw),elementos},revisiones,registros,fusiones};
}
export {compuertaFinal};
