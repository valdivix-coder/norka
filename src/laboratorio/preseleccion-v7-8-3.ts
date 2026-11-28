import {confirmarRevision,editarRevision,type RevisionUniversal} from "./motor-revision-universal";
import {preseleccionV782} from "./preseleccion-v7-8-2";
import {debeOmitirIAV3} from "../core/usecases/prefiltro-ia-v7-8-3";
import {canon,rol783,negada783,condicion783,conserva783,hecha783,autonomo783,ambito783,cancelacion783,terceroDeclarado783,tramoAccion783,analizar783,conjuntas783,type Tipos782} from "../core/usecases/analizador-v7-8-3";
type Revision783=RevisionUniversal&{ediciones783?:Record<number,{revision:number;firma:string}>;avisos783?:{id:number;revision:number;motivos:string[]}[]};
const firma=(x:unknown)=>JSON.stringify(x);
const sensibles=/\b(?:pagar|pago|transferir|gasto|cuota|arancel|matricula|mensualidad|cuenta|dinero|plata|lucas|pesos|medic[oa]s?|dentista|veterinari[oa]s?|vete|vacunas?|remedios?|medicamentos?|tratamiento|consulta|dosis|doctor[ae]?s?|kine|oculista|pediatra|inhalador(?:es)?|jarabes?|pastillas?|enviar|avisar|llamar)\b/;
const seguros=new Set(["Compras","Hogar","Mascotas","Colegio","Crianza diaria","Trámites"]);
export function preseleccionV783(s:RevisionUniversal,tipos?:Tipos782):number[]{
 if(debeOmitirIAV3(s.original).omitir)return [];
 const personas=s.contexto.personas.map(x=>x.nombre),integrantes=s.contexto.integrantes.map(x=>x.nombre),catalogo=[...personas,...integrantes];
 const prev=preseleccionV782(s),pendientes=s.items.filter(x=>x.estado==="pendiente");
 if(pendientes.some(i=>i.actual.dirigida_a||i.actual.tipo==="propuesta")||conjuntas783(pendientes.map(i=>i.actual),s.original,personas).size)return [];
 // No bypass of V782 joint/shared guard unless explicit per-person class was its only blocker.
 const recuperables=pendientes.length===1&&tipos&&pendientes[0].actual.persona_a_cargo&&tipos[pendientes[0].actual.persona_a_cargo]==="mascota";
 const partes=analizar783(s.original);
 const compartida=/\b(?:ambos|ambas|las dos|los dos|las tres|todo lo anterior|lo mismo|respectivamente|tambien|despues|luego)\b/.test(canon(s.original));
 const independientes=partes.length>1&&!compartida&&!pendientes.some(i=>!autonomo783(i.actual.titulo));
 const recuperados=independientes?pendientes.filter(i=>{const tr=tramoAccion783(i.actual,s.original);return !!tr&&!tr.negado&&!tr.condicionado&&!tr.realizado&&!sensibles.test(canon(tr.texto));}).map(i=>i.id):[];
 const base=[...new Set([...(recuperables?pendientes.map(i=>i.id):prev),...recuperados])];
 return base.filter(id=>{
  const i=s.items.find(x=>x.id===id)!;
  const e=i.actual,t=canon(e.titulo);
  if(i.borrador.estado!=="lista"||e.confianza!=="alta"||!e.ambito||!seguros.has(e.ambito)||e.tipo==="nota")return false;
  if(e.persona_a_cargo&&!rol783(e,s.original,catalogo,e.persona_a_cargo))return false;
  if(sensibles.test(t)||/\$\s*\d/.test(e.titulo)||!autonomo783(e.titulo)||negada783(e,s.original,catalogo)||condicion783(e,s.original)||hecha783(e,s.original)||ambito783(e,s.original,tipos)||cancelacion783(e,s.original)||terceroDeclarado783(e,s.original,integrantes))return false;
  if(!tramoAccion783(e,s.original)&&pendientes.length>1)return false;
  return true;
 });
}
export function editarRevisionV783(s:Revision783,revision:number,id:number,dato:unknown):Revision783{
 const n=editarRevision(s,revision,id,dato) as Revision783;
 const i=n.items.find(x=>x.id===id)!;
 n.ediciones783={...s.ediciones783,[id]:{revision:n.revision,firma:firma(i.actual)}};
 return n;
}
export function confirmarRevisionV783(s:Revision783,revision:number,ids:number[],revisadasPorPersona:readonly number[]=[]):Revision783{
 const catalogo=[...s.contexto.personas,...s.contexto.integrantes].map(x=>x.nombre);
 const avisos:{id:number;revision:number;motivos:string[]}[]=[];
 for(const id of ids){
  const i=s.items.find(x=>x.id===id);if(!i)throw Error("ACCION_NO_EXISTE");
  const motivos:string[]=[];
  if(condicion783(i.actual,s.original)&&!conserva783(i.actual,s.original))motivos.push("CONDICION_NO_PRESERVADA");
  if(negada783(i.actual,s.original,catalogo)||hecha783(i.actual,s.original))motivos.push("ACCION_NO_PENDIENTE");
  const marca=s.ediciones783?.[id];
  if(motivos.length&&(!revisadasPorPersona.includes(id)||!marca||marca.firma!==firma(i.actual)||marca.revision>revision))throw Error(motivos[0]);
  if(motivos.length)avisos.push({id,revision,motivos});
 }
 // The underlying motor always checks revision, state, required fields, and executor.
 const n=confirmarRevision(s,revision,ids) as Revision783;
 n.avisos783=[...(s.avisos783??[]),...avisos];
 return n;
}
