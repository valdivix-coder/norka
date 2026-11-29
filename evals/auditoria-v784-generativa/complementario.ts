// Diagnóstico offline separado. No es un intérprete ni sustituye métricas históricas.
import type {SalidaInternaV71,ElementoInternoV71} from '../../src/core/contracts/interpretacion-interna-v7-1';
export type Oraculo={esperado:SalidaInternaV71;invariantes:{indice:number;titulos_admitidos:string[];condicion_literal:string|null}[]};
const n=(s:string)=>s.normalize('NFC').toLocaleLowerCase('es-CL').replace(/[.,;:!?]/g,' ').replace(/\s+/g,' ').trim();
const ordenado=(x:unknown):unknown=>Array.isArray(x)?x.map(ordenado):x!==null&&typeof x==='object'?Object.fromEntries(Object.entries(x).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>[k,ordenado(v)])):x;
const canon=(x:unknown):string=>JSON.stringify(ordenado(x));
export function evaluarComplementario(actual:SalidaInternaV71,oraculo:Oraculo,pares:{actual:number;esperado:number}[]){
 const e=oraculo.esperado;
 // La correspondencia se adjudica sin usar beneficiario/fecha como identidad de acción.
 // No convertir una coincidencia de campos en una prueba de equivalencia semántica.
 if(new Set(pares.map(x=>x.actual)).size!==pares.length||new Set(pares.map(x=>x.esperado)).size!==pares.length||pares.some(p=>!Number.isInteger(p.actual)||!Number.isInteger(p.esperado)||!actual.elementos[p.actual]||!e.elementos[p.esperado]))throw Error('CORRESPONDENCIA_INVALIDA');
 if(oraculo.invariantes.length!==e.elementos.length||oraculo.invariantes.some((x,i)=>x.indice!==i))throw Error('ORACULO_INVALIDO');
 let tp=0,fp=0,fn=0,explicitosCorrectos=0,referidosCorrectos=0;
 const explicitos=e.elementos.filter(x=>x.persona_a_cargo&&x.persona_base==='nombrada').length,referidos=e.elementos.filter(x=>x.persona_a_cargo&&x.persona_base==='referida').length;
 const detalles=pares.map(p=>{
  const a=actual.elementos[p.actual],b=e.elementos[p.esperado],inv=oraculo.invariantes[p.esperado];
  const campos=(Object.keys(b) as (keyof ElementoInternoV71)[]).filter(k=>k!=='titulo'&&canon(a[k])!==canon(b[k]));
  if(a.persona_a_cargo&&a.persona_a_cargo===b.persona_a_cargo)tp++;
  else {if(a.persona_a_cargo)fp++;if(b.persona_a_cargo)fn++;}
  if(b.persona_a_cargo&&b.persona_base==='nombrada'&&a.persona_a_cargo===b.persona_a_cargo)explicitosCorrectos++;
  if(b.persona_a_cargo&&b.persona_base==='referida'&&a.persona_a_cargo===b.persona_a_cargo)referidosCorrectos++;
  const condicionPerdida=!!inv.condicion_literal&&!n(a.titulo).includes(n(inv.condicion_literal));
  const tituloAdmitido=inv.titulos_admitidos.some(t=>n(t)===n(a.titulo));
  return {...p,campos,condicionPerdida,tituloAdmitido,adjudicarTitulo:!tituloAdmitido,correcta:!campos.length&&!condicionPerdida&&tituloAdmitido};
 });
 const omitidas=e.elementos.length-pares.length,extras=actual.elementos.length-pares.length;
 for(let i=0;i<e.elementos.length;i++)if(!pares.some(p=>p.esperado===i)&&e.elementos[i].persona_a_cargo)fn++;
 for(let i=0;i<actual.elementos.length;i++)if(!pares.some(p=>p.actual===i)&&actual.elementos[i].persona_a_cargo)fp++;
 const descartesDistintos=canon(actual.descartes)!==canon(e.descartes);
 return {detalles,omitidas,extras,descartesDistintos,capturaCorrecta:!omitidas&&!extras&&!descartesDistintos&&detalles.every(d=>d.correcta),beneficiarios:{tp,fp,fn,precision:tp+fp?tp/(tp+fp):null,recuperacion:tp+fn?tp/(tp+fn):null,explicitos,explicitosCorrectos,referidos,referidosCorrectos},adjudicaciones:detalles.filter(d=>d.adjudicarTitulo).length,nota:'Alertas automáticas; un título nuevo requiere adjudicación, no es automáticamente una invención.'};
}
