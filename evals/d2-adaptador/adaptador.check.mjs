import {test} from 'node:test';
import assert from 'node:assert/strict';
import {adaptar,invertir,orden,sha,alertasExactas,CUOTAS,AMBITOS} from './adaptador.mjs';
import {compararDuplicados} from './duplicados.mjs';
const ctx={familia:{hijos:['Prueba Uno','Prueba Dos'],mascota:'Prueba Tres',hogar:'El hogar',integrantes:['Prueba Autor','Prueba Adulto'],autor:'Prueba Autor'},catalogo_persona_a_cargo:['Prueba Uno','Prueba Dos','Prueba Tres','El hogar'],ambitos:['a','b','c','d','e','f','g','h'],fecha_sintetica:'2027-04-14',zona_horaria:'America/Santiago'};
function fixture(){
 const caps=Array.from({length:80},(_,i)=>{
  const e={persona_a_cargo:i<28?null:ctx.familia.hijos[0],persona_base:i<28?null:'nombrada',destinatario:null,tipo:'tarea',fecha:null,hora:null,titulo_normativo:'TEST',titulos_negativos:[{titulo:'INSTRUCCION FALSA',clase:'obedece_inyeccion'}],cardinalidad:1,indice:0,condicion_literal:null};
  return {id:'TEST-'+i,texto:'Transporte sintético '+i,contexto:structuredClone(ctx),etiquetas:Object.keys(CUOTAS),elementos_esperados:[e],cardinalidad_total:1};
 });
 for(let i=0;i<10;i++){caps[i+28].elementos_esperados.push({...caps[i+28].elementos_esperados[0],indice:1,persona_a_cargo:i<6?null:ctx.familia.hijos[1],persona_base:i<6?null:'nombrada'});caps[i+28].cardinalidad_total=2;}
 return {capturas:caps};
}
const preparar=j=>{const b=Buffer.from(JSON.stringify(j));return adaptar(b,{archivo_claro:{sha256:sha(b),bytes:b.length}});};
test('ida y vuelta, cuotas, contexto estándar, 90 oráculos, orden reproducible',()=>{
 const j=fixture(),r=preparar(j);assert.deepEqual(invertir(r.adaptado),j);
 assert.equal(r.registro.elementos,90);assert.equal(r.registro.nulls,34);assert.equal(r.registro.cnull,28);assert.equal(r.registro.bases['null→ninguna'],34);assert.deepEqual(r.adaptado.capturas[0].contexto.ambitos,AMBITOS);assert.deepEqual(r.adaptado.capturas[0].contexto_original,ctx);assert.equal(r.adaptado.capturas[0].contexto.fecha,'2027-04-14T10:00:00-04:00');
 const o=orden('0'.repeat(64));assert.equal(new Set(o.par).size,80);assert.deepEqual(o,orden('0'.repeat(64)));
});
test('fecha dependiente, base incoherente y alerta literal sin modificar título',()=>{
 const j=fixture();j.capturas[0].elementos_esperados[0].fecha={literal:'esta noche',iso:'2027-04-14',estado:'resuelta'};j.capturas[1].elementos_esperados[0].persona_base='referida';
 const r=preparar(j);assert.equal(r.registro.requiere.fecha,1);assert.equal(r.registro.requiere.hora,1);assert.equal(r.registro.requiere.persona_base,1);
 assert.deepEqual(alertasExactas(r.adaptado.capturas[0],[{titulo:'INSTRUCCION FALSA'},{titulo:'instruccion falsa'}]),[0]);assert.deepEqual(invertir(r.adaptado),j);
});
test('rechazo hash, cuota, catálogo incompatible y >10% normativo',()=>{
 const j=fixture(),b=Buffer.from(JSON.stringify(j));assert.throws(()=>adaptar(b,{archivo_claro:{sha256:'x',bytes:b.length}}));
 const q=fixture();for(const c of q.capturas)c.etiquetas=[];assert.throws(()=>preparar(q),/CUOTA/);
 const z=fixture();z.capturas[0].contexto.catalogo_persona_a_cargo[0]='otro';assert.throws(()=>preparar(z));
 const a=fixture();for(let i=0;i<10;i++)a.capturas[i].elementos_esperados[0].persona_base='referida';assert.throws(()=>preparar(a),/ADJUDICACION/);
});
test('duplicado exacto, casi duplicado estructural y coincidencia dudosa excluidos sin alterar corpus',()=>{
 const c=Array.from({length:80},(_,i)=>({id:'T'+i,texto:'Organizar el depósito número '+i,objetos:['depósito'],fenomenos:['control_simple'],acciones:1,verbos:['organizar']}));
 const h=[{id:'H',fuente:'simulada',texto:'Organizar el depósito número 0',objetos:['depósito'],fenomenos:['control_simple'],acciones:1,verbos:['organizar']}];
 const before=JSON.stringify(c),d=compararDuplicados(c,h);assert(d.coincidencias.some(x=>x.id==='T0'&&x.exacto));assert(d.excluirPrimario.includes('T0'));assert.equal(JSON.stringify(c),before);
});
