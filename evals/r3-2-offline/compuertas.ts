// R3.2: pure experimental gate, no provider, oracle, arm, case ID or vocabulary of concrete objects/verbs.
// Existing cardinality merger is reused without modification. Unknown grammatical categories are reported.
import type {ElementoInternoV71,SalidaInternaV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {detectarDivision,type ContextoR3} from "../r3-offline/comprobaciones";
export type Evidencia={tipo:"numero"|"monto"|"condicion"|"sustantivo"|"adjetivo_o_categoria_incierta"|"identidad"|"descarte";fragmento:string;degrada:boolean};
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
const adjetival=/(?:os[oa]s?|iv[oa]s?|ad[oa]s?|id[oa]s?|ble[s]?|al(?:es)?|ic[oa]s?|ari[oa]s?)$/u;
// Explicitly anchored nominal heads, not a dictionary of object or action names.
// An unclassified word is never certified as an adjective or noun.
function nominales(s:string){
 const tokens=canon(s).match(/[\p{L}\p{N}]+|[;,.!?]/gu)??[],nom=new Set<string>(),inciertos=new Set<string>();
 for(let i=0;i<tokens.length;i++){
  const w=tokens[i],prev=tokens[i-1]??"",sig=tokens[i+1]??"";
  if(art.has(w)||fun.has(w)||w in num||/^\d+$/.test(w)||w.length<2||infinitivo.test(w)&&!art.has(prev)&&!["de","del","al"].includes(prev))continue;
  if(art.has(prev)||prev in num||/^\d+$/.test(prev)||["de","del","al"].includes(prev)||infinitivo.test(prev)&&!infinitivo.test(w)){nom.add(w);continue;}
  // Adjacent modifier after a head is logged, not promoted to noun by suffix alone.
  if(nom.has(prev)||adjetival.test(w)||infinitivo.test(w)||art.has(sig)||fun.has(sig))inciertos.add(w);
  else inciertos.add(w);
 }
 return {nom:[...nom],inciertos:[...inciertos].filter(w=>!nom.has(w))};
}
function activa(texto:string,raw:SalidaInternaV71){
 let s=canon(texto);const descartes:string[]=[];
 // Only remove literal, source-backed spans declared by the model, and record them.
 for(const d of raw.descartes){const q=canon(d.evidencia);if(q&&palabra(s,q)){s=s.replace(new RegExp("(?<![\\p{L}\\p{N}])"+esc(q)+"(?![\\p{L}\\p{N}])","gu")," ");descartes.push(q);}}
 // A correction with explicit contrast: remove the preceding nominal span, not the whole action.
 s=s.replace(/((?:de|del|para|a|al)\s+(?:(?:el|la|los|las)\s+)?[\p{L}]+(?:\s+[\p{L}]+){0,2})\s*,\s*(?:no|perdon|corrijo|mejor dicho)\s*,?\s*(?=(?:de|del|para|a|al|el|la|los|las)\s)/gu,(_,q:string)=>{descartes.push(q);return " ";});
 // Negation of a whole command with an explicit contrasting command.
 s=s.replace(/(?:^|[;.!?]\s*)\s*(?:no|ni|nunca)\s+[^;.!?]+?(?=\s+(?:sino|mejor)\s+|[;.!?]|$)/gu,m=>{descartes.push(m);return " ";});
 return {s,descartes};
}
function argumentos(s:string,e:ElementoInternoV71,ctx:ContextoR3):Evidencia[]{
 const out:Evidencia[]=[];const add=(tipo:Evidencia["tipo"],fragmento:string,degrada=true)=>{if(!out.some(x=>x.tipo===tipo&&x.fragmento===fragmento))out.push({tipo,fragmento,degrada});};
 const t=e.titulo;
 for(const n of numeros(s))if(!numeros(t).some(x=>x.v===n.v))add("numero",n.literal);
 for(const m of montos(s))if(!montos(t).some(x=>x.v===m.v))add("monto",m.literal);
 for(const c of condiciones(s))if(!condiciones(t).some(x=>normCond(x)===normCond(c)))add("condicion",c);
 const fuente=s.replace(monto," ").replace(cond," ");
 // Identify nominal heads before allowing an explicitly represented beneficiary to be
 // omitted; deleting a name first changes grammatical adjacency and creates phantom nouns.
 const omitido=e.persona_a_cargo&&e.persona_base!=="ninguna"&&e.persona_a_cargo!=="El hogar"&&ctx.personas_a_cargo.includes(e.persona_a_cargo)?new Set(ws(e.persona_a_cargo)):new Set<string>();
 const titulo=new Set(ws(t).map(singular)),n=nominales(fuente);
 for(const w of n.nom)if(!omitido.has(w)&&!titulo.has(singular(w)))add("sustantivo",w);
 for(const w of n.inciertos)if(!omitido.has(w)&&!titulo.has(singular(w)))add("adjetivo_o_categoria_incierta",w,false);
 return out;
}
function identidad(original:string,s:string,e:ElementoInternoV71,ctx:ContextoR3):Evidencia[]{
 const p=e.persona_a_cargo,fail=(fragmento:string):Evidencia=>({tipo:"identidad",fragmento,degrada:true});
 if(!p)return [fail("sin beneficiario literal único")];
 if(!ctx.personas_a_cargo.includes(p))return [fail("fuera de catálogo")];
 if(p==="El hogar"){
  // Explicit domestic anchor required, rather than assuming any purchase is communal.
  if(!/\b(?:casa|hogar|nuestr[oa]s?|comun|compartid[oa]s?)\b/u.test(canon(s)))return [fail("sin ancla doméstica o común explícita")];
 }else if(!palabra(s,p))return [fail("beneficiario no nombrado literalmente")];
 // Any other named possessor is conservatively a veto. Use catalog names plus proper-name
 // orthography; never infer an identity from a pronoun or substitute a beneficiary.
 const nombres=[...new Set([...ctx.personas_a_cargo,...ctx.integrantes,...(original.match(/(?<![\p{L}])\p{Lu}[\p{Ll}\p{M}]+(?:\s+\p{Lu}[\p{Ll}\p{M}]+)*/gu)??[])])];
 const otros=nombres.filter(n=>canon(n)!==canon(p)&&!art.has(canon(n))&&!fun.has(canon(n))&&palabra(s,n));
 const posesion=(n:string)=>new RegExp("\\b(?:de|del|pertenece a|pertenece al|pertenecen a|pertenecen al)\\s+(?:(?:el|la|los|las)\\s+)?"+esc(canon(n))+"(?![\\p{L}\\p{N}])","u").test(canon(s));
 const conflictos=otros.filter(posesion);
 return conflictos.map(n=>fail("otro poseedor nombrado: "+n));
}
export type R32={salida:SalidaInternaV71;revisiones:{indice:number;origen:number[];fusion:boolean;evidencias:Evidencia[]}[];registros:{indice:number;evidencias:Evidencia[]}[];fusiones:number[][]};
export function comprobarR32(texto:string,raw:SalidaInternaV71,ctx:ContextoR3):R32{
 const {s,descartes}=activa(texto,raw),fusiones=detectarDivision(texto,raw.elementos,ctx),eliminados=new Set(fusiones.flatMap(g=>g.slice(1)));
 const salida=structuredClone(raw),revisiones:R32["revisiones"]=[],registros:R32["registros"]=[],elementos:ElementoInternoV71[]=[];
 for(const [i,e] of salida.elementos.entries()){
  if(eliminados.has(i))continue;
  const g=fusiones.find(x=>x[0]===i);
  const nuevo=g?{...e,titulo:texto.trim(),persona_a_cargo:null,persona_base:"ninguna" as const,confianza:"baja" as const}:e;
  const evidencias=[...argumentos(s,nuevo,ctx),...identidad(texto,s,nuevo,ctx),...descartes.map(fragmento=>({tipo:"descarte" as const,fragmento,degrada:false}))];
  const indice=elementos.length;
  if(g||evidencias.some(x=>x.degrada)){nuevo.confianza="baja";revisiones.push({indice,origen:g??[i],fusion:!!g,evidencias});}
  registros.push({indice,evidencias});elementos.push(nuevo);
 }
 return {salida:{...salida,elementos},revisiones,registros,fusiones};
}
// Apply to already-normalized baseline, not re-normalize non-fused actions: strict monotonicity.
export function compuertaFinal<T extends {confianza:string},U extends {por_revisar:boolean}>(normalizada:readonly T[],aplicable:readonly U[],preseleccion:readonly number[],r:R32){
 const bloqueados=new Set(r.revisiones.map(x=>x.indice));
 return {normalizada:normalizada.map((x,i)=>bloqueados.has(i)?{...x,confianza:"baja"}:x),aplicable:aplicable.map((x,i)=>bloqueados.has(i)?{...x,por_revisar:true}:x),preseleccion:preseleccion.filter(i=>!bloqueados.has(i))};
}
