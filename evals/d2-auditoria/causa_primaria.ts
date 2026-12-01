// C1 del dictamen S7: causa primaria ciega de cada preselección correcta retirada por R3.3 en D2.
// Puro y offline: no cambia R3.3 (se importa congelado), no usa clave de brazos, proveedor ni oráculo.
// Jerarquía fijada por el auditor (DICTAMEN-S7 §4 C1): emparejamiento → alcance (argumento de otra acción)
// → implementación (singularización) → identidad. Se añade «argumento_propio» como residuo explícito
// para no forzar acciones sin otra causa a una categoría que no les corresponde.
import type {ElementoInternoV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {segmentar,emparejar,type Evidencia} from "../r3-3-offline/compuertas";
import type {ContextoR3} from "../r3-offline/comprobaciones";

export const JERARQUIA=["emparejamiento","alcance_otra_accion","implementacion_singular","identidad","argumento_propio"] as const;
export type Causa=typeof JERARQUIA[number];

const canon=(s:string)=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/\s+/g," ").trim();
const ws=(s:string):string[]=>canon(s).match(/[\p{L}\p{N}]+/gu)??[];
const num:Record<string,string>={cero:"0",uno:"1",dos:"2",tres:"3",cuatro:"4",cinco:"5",seis:"6",siete:"7",ocho:"8",nueve:"9",diez:"10",once:"11",doce:"12",trece:"13",catorce:"14",quince:"15",dieciseis:"16",diecisiete:"17",dieciocho:"18",diecinueve:"19",veinte:"20",treinta:"30",cuarenta:"40",cincuenta:"50",sesenta:"60",setenta:"70",ochenta:"80",noventa:"90",cien:"100",ciento:"100"};
// Copia literal de la singularización congelada de R3.3 (no exportada), para detectar su fallo.
export const singularR33=(w:string)=>w.length>4&&w.endsWith("ces")?w.slice(0,-3)+"z":w.length>4&&/[^aeiou]es$/.test(w)?w.slice(0,-2):w.length>3&&w.endsWith("s")?w.slice(0,-1):w;
// Formas candidatas de singular; solo se usan para diagnosticar, no como regla de R3.4.
export const candidatos=(w:string)=>{const c=new Set([w]);if(w.endsWith("s"))c.add(w.slice(0,-1));if(w.endsWith("es"))c.add(w.slice(0,-2));if(w.endsWith("ces"))c.add(w.slice(0,-3)+"z");return c;};
const valor=(w:string)=>num[w]??w;
const contiene=(texto:string,fragmento:string,tipo:Evidencia["tipo"])=>{
 if(tipo==="numero"){const v=valor(canon(fragmento));return ws(texto).some(w=>valor(w)===v);}
 if(tipo==="sustantivo"){const f=candidatos(canon(fragmento));return ws(texto).some(w=>[...candidatos(w)].some(x=>f.has(x)));}
 return canon(texto).includes(canon(fragmento));
};
// Un sustantivo exigido falla por singularización si el título tiene la misma palabra en otro número
// gramatical y la función congelada no las iguala.
export const fallaSingular=(fragmento:string,titulo:string)=>{
 const w=canon(fragmento),c=candidatos(w);
 return ws(titulo).some(t=>t!==w&&singularR33(t)!==singularR33(w)&&([...candidatos(t)].some(x=>c.has(x))));
};

// Subtipos del residuo «argumento_propio», sin texto: orientan C2 sin exponer capturas.
export const SUBTIPOS=["ancla_domestica","entre_parentesis","campo_estructurado","raiz_compartida","otro"] as const;
export type Subtipo=typeof SUBTIPOS[number];
export function subtipo(texto:string,e:ElementoInternoV71,fragmento:string):Subtipo{
 const f=canon(fragmento);
 if(e.persona_a_cargo==="El hogar"&&/^(?:casa|hogar|casas)$/.test(f))return "ancla_domestica";
 if([...texto.matchAll(/\(([^)]*)\)/g)].some(m=>ws(m[1]).includes(f)))return "entre_parentesis";
 const campos=[e.ambito??"",...e.tiempo,e.dirigida_a??""].join(" ");
 if(ws(campos).some(w=>[...candidatos(w)].some(x=>candidatos(f).has(x))))return "campo_estructurado";
 if(f.length>=5&&ws(e.titulo).some(t=>t.length>=5&&t.slice(0,5)===f.slice(0,5)))return "raiz_compartida";
 return "otro";
}
export type Diagnostico={categorias:string[];banderas:Causa[];primaria:Causa;subtipos?:Subtipo[]};
export function diagnosticar(texto:string,elementos:readonly ElementoInternoV71[],indice:number,evidencias:readonly Evidencia[],ctx:ContextoR3):Diagnostico{
 const degradan=evidencias.filter(e=>e.degrada);
 const categorias=[...new Set(degradan.map(e=>[e.tipo,e.alcance].filter(Boolean).join(":")))].sort();
 const {segmentos}=segmentar(texto,elementos),mapa=emparejar(segmentos,elementos,ctx),j=mapa[indice];
 const otrosTitulos=elementos.filter((_,i)=>i!==indice).map(e=>e.titulo);
 const otrosSegmentos=segmentos.filter((_,k)=>k!==j).map(s=>s.texto);
 const b=new Set<Causa>(),sub=new Set<Subtipo>();
 for(const e of degradan){
  if(e.tipo==="no_emparejado"){b.add("emparejamiento");continue;}
  if(e.tipo==="identidad"){b.add("identidad");continue;}
  if(!["numero","monto","condicion","sustantivo"].includes(e.tipo))continue;
  const deOtra=otrosTitulos.some(t=>contiene(t,e.fragmento,e.tipo))||(j>=0&&otrosSegmentos.some(s=>contiene(s,e.fragmento,e.tipo)));
  if(deOtra)b.add("alcance_otra_accion");
  else if(e.tipo==="sustantivo"&&fallaSingular(e.fragmento,elementos[indice].titulo))b.add("implementacion_singular");
  else {b.add("argumento_propio");sub.add(subtipo(texto,elementos[indice],e.fragmento));}
 }
 const banderas=JERARQUIA.filter(c=>b.has(c));
 return {categorias,banderas,primaria:banderas[0]??"argumento_propio",...(sub.size?{subtipos:SUBTIPOS.filter(x=>sub.has(x))}:{})};
}

export function agregar(filas:readonly Diagnostico[]){
 const subtiposPropio:Record<string,number>={};
 const marginales:Record<string,number>={},coocurrencia:Record<string,Record<string,number>>={},primaria:Record<string,number>={},banderas:Record<string,number>={};
 for(const f of filas){
  for(const a of f.categorias){marginales[a]=(marginales[a]??0)+1;coocurrencia[a]??={};for(const c of f.categorias)coocurrencia[a][c]=(coocurrencia[a][c]??0)+1;}
  primaria[f.primaria]=(primaria[f.primaria]??0)+1;
  for(const x of f.banderas)banderas[x]=(banderas[x]??0)+1;
  for(const x of f.subtipos??[])subtiposPropio[x]=(subtiposPropio[x]??0)+1;
 }
 const unica=filas.filter(f=>f.banderas.length<=1).length;
 return {acciones:filas.length,marginales,coocurrencia,primaria,banderas,subtiposPropio,accionesConUnaSolaCausa:unica};
}
