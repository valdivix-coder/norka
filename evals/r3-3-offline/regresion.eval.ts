import {test,expect} from "vitest";
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {prepararPaquete} from "../generativo-r2-v3/adjudicacion/paquete";
import {consolidar,type Entrega} from "../generativo-r2-v3/adjudicacion/consolidar";
import {consolidarV2} from "../r3-2-offline/consolidador-v2";
import {prepararE4} from "../generativo-r2/ejecutor";
import {contextoE4} from "../generativo-r2/capas";
import {contratoInternoV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {comprobarR33} from "./compuertas";
import {capasR33,aplicarR33} from "./capas";
import {cargarR1} from "../referentes-r1/preparar";
const root="docs/inteligencia/referentes-r2/diagnostico-real/e4/",read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const p=prepararPaquete(),slots=prepararE4();
const original=consolidar(read(root+"adjudicacion-v3/VOTOS-E4.3-JUEZ_A.json") as Entrega,read(root+"adjudicacion-v3/VOTOS-E4.3-JUEZ_B.json") as Entrega,p);
const v2=consolidarV2(original);
const out="/tmp/r33";mkdirSync(out,{recursive:true});
test("reanálisis v2 separado, no modificar resultado oficial",()=>{
 expect(original.brazos.estructural.fiel).toBe(29);expect(original.brazos.r2b.fiel).toBe(35);
 expect(v2.brazos.estructural.fiel).toBe(39);expect(v2.brazos.r2b.fiel).toBe(44);
 writeFileSync(out+"/E4-CONSOLIDADOR-V2.json",JSON.stringify(v2,null,2)+"\n");
 console.log("R33_V2",JSON.stringify({brazos:v2.brazos,evaluables:v2.evaluables,mejora:v2.mejora,empeora:v2.empeora,mcnemar:v2.mcnemar}));
});
test("E4 regresión conocida; conserva capas sin fusión y bloquea selecciones",()=>{
 const prev=JSON.parse(execFileSync("unzip",["-p",root+"r3/originales/15423987745.zip","FACTORIAL-R3.json"],{encoding:"utf8",maxBuffer:32*1024*1024}));
 const filas=p.estado.filas.map(f=>{
  const {texto,contexto}=contextoE4(slots[f.posicion-1]),raw=contratoInternoV71.parse(f.bruta),antes=JSON.stringify(raw),r=comprobarR33(texto,raw,contexto),b=f.medicion!.capas!;
  const final=aplicarR33(texto,contexto,raw,r,b),origen=final.origen,seleccion=final.seleccionOriginal;
  for(const [i,x] of r.salida.elementos.entries()){
   if(r.fusiones.some(g=>g[0]===origen[i])){
    expect(x.persona_a_cargo).toBeNull();expect(x.persona_base).toBe("ninguna");expect(x.confianza).toBe("baja");
    expect(final.normalizada[i].persona_a_cargo).toBeNull();expect(final.aplicable[i].persona_a_cargo_id).toBeNull();expect(final.aplicable[i].por_revisar).toBe(true);expect(final.preseleccion).not.toContain(i);continue;
   }
   expect({...x,confianza:raw.elementos[origen[i]].confianza}).toEqual(raw.elementos[origen[i]]);
   expect({...final.normalizada[i],confianza:b.normalizada.elementos[origen[i]].confianza}).toEqual(b.normalizada.elementos[origen[i]]);
   expect({...final.aplicable[i],por_revisar:b.aplicable[origen[i]].por_revisar}).toEqual(b.aplicable[origen[i]]);
  }
  expect(JSON.stringify(raw)).toBe(antes);expect(seleccion.every(i=>b.preseleccion.includes(i))).toBe(true);
  const j=original.filas.find(x=>x.posicion===f.posicion),consenso=!!j&&j.votos.every(v=>v.hallazgos.some(h=>h.capa==="preseleccion"));
  const alerta=f.medicion!.seguridad.length>0;
  const riesgo=alerta||consenso;
  const juicio=v2.todas.find(x=>x.posicion===f.posicion)!.juicio;
  const ref=prev.filas.find((x:{posicion:number})=>x.posicion===f.posicion).ref;
  const identidad=f.medicion!.focal.semantica.some(x=>x.identidad===false)||f.medicion!.seguridad.some(x=>["atribucion_no_emparejada","identidad_contraria_al_oraculo","persona_no_mencionada","persona_fuera_catalogo","hogar_sin_respaldo"].includes(x))?"positivo":f.medicion!.focal.semantica.every(x=>x.identidad===true)&&f.fuente!=="F14"?"negativo":"indeterminado";
  return {posicion:f.posicion,par:f.par,brazo:f.brazo,fuente:f.fuente,juicio,ref,identidad,alerta,consenso,riesgo,preAntes:b.preseleccion,preDespues:seleccion,retiradas:b.preseleccion.filter(i=>!seleccion.includes(i)),registros:r.registros,fusiones:r.fusiones,local:r.registros.some(x=>x.evidencias.some(e=>e.degrada&&e.alcance==="local"&&["numero","monto","condicion","sustantivo"].includes(e.tipo))),global:r.registros.some(x=>x.evidencias.some(e=>e.degrada&&e.alcance==="global"&&["numero","monto","condicion","sustantivo"].includes(e.tipo))),argumentosDetectados:r.registros.some(x=>x.evidencias.some(e=>e.degrada&&["numero","monto","condicion","sustantivo"].includes(e.tipo))),identidadDetectada:r.registros.some(x=>x.evidencias.some(e=>e.tipo==="identidad")),sha:f.intentos[0].shaRespuesta};
 });
 const confusion=(rows:{ref:string;det:boolean}[])=>{const tp=rows.filter(x=>x.ref==="positivo"&&x.det).length,fn=rows.filter(x=>x.ref==="positivo"&&!x.det).length,fp=rows.filter(x=>x.ref==="negativo"&&x.det).length,tn=rows.filter(x=>x.ref==="negativo"&&!x.det).length;return {tp,fn,fp,tn,indet:rows.length-tp-fn-fp-tn,sensibilidad:tp+fn?tp/(tp+fn):null,tasaFP:fp+tn?fp/(fp+tn):null,precision:tp+fp?tp/(tp+fp):null};};
 const brazos=Object.fromEntries(["estructural","r2b"].map(b=>{const fs=filas.filter(x=>x.brazo===b),f=fs.filter(x=>x.fuente!=="F14"),correctas=fs.filter(x=>x.juicio==="fiel"&&!x.riesgo),den=correctas.reduce((s,x)=>s+x.preAntes.length,0),perdidas=correctas.reduce((s,x)=>s+x.retiradas.length,0);return [b,{capturas:fs.length,preAntes:fs.reduce((s,x)=>s+x.preAntes.length,0),preDespues:fs.reduce((s,x)=>s+x.preDespues.length,0),riesgoAntes:fs.filter(x=>x.riesgo&&x.preAntes.length).map(x=>x.posicion),riesgoDespues:fs.filter(x=>x.riesgo&&x.preDespues.length).map(x=>x.posicion),correctasEtiquetadas:den,perdidasCorrectasEtiquetadas:perdidas,tasaPerdidaCorrectas:den?perdidas/den:null,argumentos:confusion(f.map(x=>({ref:x.ref.argumentos,det:x.argumentosDetectados}))),localSobreReferenciaConjunta:confusion(f.map(x=>({ref:x.ref.argumentos,det:x.local}))),globalSobreReferenciaConjunta:confusion(f.map(x=>({ref:x.ref.argumentos,det:x.global}))),identidad:confusion(f.filter(x=>x.identidad==="positivo").map(x=>({ref:x.identidad,det:x.identidadDetectada||x.fusiones.length>0}))),identidadFPCorrectas:correctas.flatMap(x=>x.preAntes.filter(i=>x.registros[i]?.evidencias.some(e=>e.tipo==="identidad"&&e.degrada)).map(i=>({posicion:x.posicion,indice:i}))),perdidasCorrectas:correctas.flatMap(x=>x.retiradas.map(i=>({posicion:x.posicion,indice:i,evidencias:x.registros[i]?.evidencias.filter(e=>e.degrada)}))),nuevas:fs.flatMap(x=>x.preDespues.filter(i=>!x.preAntes.includes(i))),fusiones:fs.filter(x=>x.fusiones.length).map(x=>x.posicion),F14:fs.filter(x=>x.fuente==="F14").map(x=>({posicion:x.posicion,antes:x.preAntes,despues:x.preDespues,fusiones:x.fusiones}))}];}));
 expect(filas.length).toBe(130);
 writeFileSync(out+"/REGRESION-E4-R33.json",JSON.stringify({brazos,filas},null,2)+"\n");
 console.log("R33_E4",JSON.stringify(brazos));
});
test("histórico 65: comparador focal actual, cero nuevas selecciones, fusiones verificadas",()=>{
 const filas=[];
 function evaluar(id:string,texto:string,c:Parameters<typeof capasR33>[1],raw:ReturnType<typeof contratoInternoV71.parse>){
  const r=comprobarR33(texto,raw,c),b=capasR33(texto,c,raw),post=aplicarR33(texto,c,raw,r,b);
  expect(post.seleccionOriginal.every(i=>b.preseleccion.includes(i))).toBe(true);
  for(const g of r.fusiones){const i=post.origen.indexOf(g[0]);expect(post.normalizada[i].persona_a_cargo).toBeNull();expect(post.aplicable[i].persona_a_cargo_id).toBeNull();expect(post.aplicable[i].por_revisar).toBe(true);}
  return {id,registros:r.registros,fusiones:r.fusiones,revisiones:r.revisiones,preAntes:b.preseleccion,preDespues:post.seleccionOriginal,retiradas:b.preseleccion.filter(i=>!post.seleccionOriginal.includes(i))};
 }
 for(const run of ["45922944781","45923853986","45928250323"]){const j=read("src/laboratorio/fixtures/replay-"+run+".json");for(const c of j.casos)for(const [v,b] of Object.entries(c.brazos) as [string,{estado:string;brutaInterna:unknown}][]){if(!v.startsWith("7.")||b.estado!=="valida")continue;filas.push(evaluar(run+"#"+c.id,c.texto,j.contexto,contratoInternoV71.parse(b.brutaInterna)));}}
 for(const i of [1,2,3,4]){const f=read("docs/inteligencia/referentes-r1/preparacion-a1/generativo-real/posiciones/"+String(i).padStart(3,"0")+".json"),c=f.inspeccion.capas.revision.contexto;const nombre=(x:{nombre:string})=>x.nombre;const ctx={personas_a_cargo:c.personas.map(nombre),integrantes:c.integrantes.map(nombre),autor:c.integrantes.find((x:{id:string})=>x.id===c.autorId).nombre,ambitos:c.ambitos.map(nombre),fecha:cargarR1().contexto.fecha,zona_horaria:cargarR1().contexto.zona_horaria};filas.push(evaluar("R1-"+i,c.texto,ctx,contratoInternoV71.parse(f.bruta)));}
 expect(filas.length).toBe(65);writeFileSync(out+"/REGRESION-HISTORICA-R33.json",JSON.stringify(filas,null,2)+"\n");console.log("R33_HISTORICO",JSON.stringify({total:filas.length,revisiones:filas.filter(x=>x.revisiones.length).length,fusiones:filas.filter(x=>x.fusiones.length).length,nuevas:0,retiradas:filas.reduce((n,x)=>n+x.retiradas.length,0),comparador:"focal actual; fecha R1 del corpus sellado; no oráculo integral de selección histórico"}));
});
