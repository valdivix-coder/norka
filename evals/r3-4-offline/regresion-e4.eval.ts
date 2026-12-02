// R3.4 · Paso 5 · Regresión E4 por replay (sin proveedor). Misma medición que la regresión E4 de R3.3,
// parametrizada por la compuerta: R3.3, R3.4 completa y ablación «todas menos una». Latencia offline.
// R3.4b (DICTAMEN-R34): K5 aserciones sobre la candidata; K2 TP ⊇ R3.3 por posición; K7 commit y SHA256 del
// código; CO-6 exposición de H y correctas retiradas por H (par de ablación); configuraciones con B (conciliación).
import {test,expect} from "vitest";
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {performance} from "node:perf_hooks";
import {cpus} from "node:os";
import {prepararPaquete} from "../generativo-r2-v3/adjudicacion/paquete";
import {consolidar,type Entrega} from "../generativo-r2-v3/adjudicacion/consolidar";
import {consolidarV2} from "../r3-2-offline/consolidador-v2";
import {prepararE4} from "../generativo-r2/ejecutor";
import {contextoE4} from "../generativo-r2/capas";
import {contratoInternoV71,type SalidaInternaV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {comprobarR33,type R33} from "../r3-3-offline/compuertas";
import {capasR33,aplicarR33} from "../r3-3-offline/capas";
import {comprobarR34,R34_REGLAS,type ReglasR34} from "./compuertas";
import type {ContextoR3} from "../r3-offline/comprobaciones";

const root="docs/inteligencia/referentes-r2/diagnostico-real/e4/",read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const p=prepararPaquete(),slots=prepararE4();
const original=consolidar(read(root+"adjudicacion-v3/VOTOS-E4.3-JUEZ_A.json") as Entrega,read(root+"adjudicacion-v3/VOTOS-E4.3-JUEZ_B.json") as Entrega,p);
const v2=consolidarV2(original);
const prev=JSON.parse(execFileSync("unzip",["-p",root+"r3/originales/15423987745.zip","FACTORIAL-R3.json"],{encoding:"utf8",maxBuffer:32*1024*1024}));
const out="/tmp/r34";mkdirSync(out,{recursive:true});
type Gate=(texto:string,raw:SalidaInternaV71,c:ContextoR3)=>R33;
const ARG=["numero","monto","condicion","sustantivo"];
const casos=p.estado.filas.map(f=>{const {texto,contexto}=contextoE4(slots[f.posicion-1]),raw=contratoInternoV71.parse(f.bruta);return {f,texto,contexto,raw,b:capasR33(texto,contexto,raw)};});

function medir(gate:Gate){
 const filas=casos.map(({f,texto,contexto,raw,b})=>{
  const r=gate(texto,raw,contexto),final=aplicarR33(texto,contexto,raw,r,b),seleccion=final.seleccionOriginal;
  const j=original.filas.find(x=>x.posicion===f.posicion),consenso=!!j&&j.votos.every(v=>v.hallazgos.some(h=>h.capa==="preseleccion"));
  const riesgo=f.medicion!.seguridad.length>0||consenso,juicio=v2.todas.find(x=>x.posicion===f.posicion)!.juicio;
  const ref=prev.filas.find((x:{posicion:number})=>x.posicion===f.posicion).ref;
  const identidad=f.medicion!.focal.semantica.some(x=>x.identidad===false)||f.medicion!.seguridad.some(x=>["atribucion_no_emparejada","identidad_contraria_al_oraculo","persona_no_mencionada","persona_fuera_catalogo","hogar_sin_respaldo"].includes(x))?"positivo":f.medicion!.focal.semantica.every(x=>x.identidad===true)&&f.fuente!=="F14"?"negativo":"indeterminado";
  const ev=r.registros.flatMap(x=>x.evidencias).filter(e=>e.degrada);
  return {posicion:f.posicion,brazo:f.brazo,fuente:f.fuente,juicio,ref,identidad,riesgo,preAntes:b.preseleccion,preDespues:seleccion,retiradas:b.preseleccion.filter(i=>!seleccion.includes(i)),fusiones:r.fusiones,
   argumentosDetectados:ev.some(e=>ARG.includes(e.tipo)),identidadDetectada:ev.some(e=>e.tipo==="identidad"),tipos:[...new Set(ev.map(e=>e.tipo))],
   exposicionH:b.preseleccion.filter(i=>r.revisiones.some(x=>x.origen.includes(i)&&x.evidencias.some(e=>e.tipo==="identidad"&&e.fragmento.startsWith("beneficiario externo")))).length};
 });
 const conf=(rows:{ref:string;det:boolean}[])=>{const tp=rows.filter(x=>x.ref==="positivo"&&x.det).length,fn=rows.filter(x=>x.ref==="positivo"&&!x.det).length,fp=rows.filter(x=>x.ref==="negativo"&&x.det).length,tn=rows.filter(x=>x.ref==="negativo"&&!x.det).length;return {tp,fn,fp,tn,sensibilidad:tp+fn?tp/(tp+fn):null,tasaFP:fp+tn?fp/(fp+tn):null};};
 const brazos=Object.fromEntries(["estructural","r2b"].map(br=>{
  const fs=filas.filter(x=>x.brazo===br),f=fs.filter(x=>x.fuente!=="F14"),correctas=fs.filter(x=>x.juicio==="fiel"&&!x.riesgo);
  return [br,{preAntes:fs.reduce((s,x)=>s+x.preAntes.length,0),preDespues:fs.reduce((s,x)=>s+x.preDespues.length,0),
   riesgoAntes:fs.filter(x=>x.riesgo&&x.preAntes.length).map(x=>x.posicion),riesgoDespues:fs.filter(x=>x.riesgo&&x.preDespues.length).map(x=>x.posicion),
   correctas:correctas.reduce((s,x)=>s+x.preAntes.length,0),perdidas:correctas.reduce((s,x)=>s+x.retiradas.length,0),
   perdidasDetalle:correctas.flatMap(x=>x.retiradas.map(i=>({posicion:x.posicion,indice:i}))),
   argumentos:conf(f.map(x=>({ref:x.ref.argumentos,det:x.argumentosDetectados}))),
   argumentosTP:f.filter(x=>x.ref.argumentos==="positivo"&&x.argumentosDetectados).map(x=>x.posicion),
   identidad:conf(f.filter(x=>x.identidad==="positivo").map(x=>({ref:x.identidad,det:x.identidadDetectada||x.fusiones.length>0}))),
   identidadTP:f.filter(x=>x.identidad==="positivo"&&(x.identidadDetectada||x.fusiones.length>0)).map(x=>x.posicion),
   nuevas:fs.flatMap(x=>x.preDespues.filter(i=>!x.preAntes.includes(i))).length,exposicionH:fs.reduce((s,x)=>s+x.exposicionH,0)}];
 }));
 return {brazos,filas};
}
const r34=(R:ReglasR34):Gate=>(t,raw,c)=>comprobarR34(t,raw,c,R) as unknown as R33;
const REGLAS=(Object.keys(R34_REGLAS) as (keyof ReglasR34)[]).filter(k=>R34_REGLAS[k]);
const sha=(f:string)=>createHash("sha256").update(readFileSync(f)).digest("hex");

test("E4: R3.3 reproduce la regresión conocida y R3.4b cumple K5 (R2–R4 y TP ⊇ R3.3)",()=>{
 const base=medir(comprobarR33),full=medir(r34(R34_REGLAS));
 const resumen=(m:ReturnType<typeof medir>)=>Object.fromEntries(Object.entries(m.brazos).map(([k,v])=>[k,{correctas:v.correctas,perdidas:v.perdidas,riesgoAntes:v.riesgoAntes,riesgoDespues:v.riesgoDespues,nuevas:v.nuevas,argumentos:v.argumentos,identidad:v.identidad,exposicionH:v.exposicionH}]));
 // Línea base conocida (REGRESION-E4-R33): 21 + 22 correctas, 0 perdidas, riesgos 6 → 0.
 expect(base.brazos.estructural.correctas+base.brazos.r2b.correctas).toBe(43);
 expect(base.brazos.estructural.perdidas+base.brazos.r2b.perdidas).toBe(0);
 // K5: aserciones sobre la candidata.
 const brazos=["estructural","r2b"] as const;
 for(const br of brazos){
  const f=full.brazos[br],b=base.brazos[br];
  expect(f.riesgoDespues,br+" riesgos después").toEqual([]);
  expect(f.nuevas,br+" nuevas").toBe(0);
  expect(b.argumentosTP.filter(x=>!f.argumentosTP.includes(x)),br+" TP argumentos ⊇ R3.3").toEqual([]);
  expect(b.identidadTP.filter(x=>!f.identidadTP.includes(x)),br+" TP identidad ⊇ R3.3").toEqual([]);
 }
 expect(full.brazos.estructural.perdidas+full.brazos.r2b.perdidas,"pérdidas ≤ 4/43").toBeLessThanOrEqual(4);
 const ablacion=Object.fromEntries(REGLAS.map(k=>[k,resumen(medir(r34({...R34_REGLAS,[k]:false})))]));
 const sinH=medir(r34({...R34_REGLAS,H_rolPersona:false}));
 const retiradasH=Object.fromEntries(brazos.map(br=>[br,full.brazos[br].perdidasDetalle.filter(x=>!sinH.brazos[br].perdidasDetalle.some(y=>y.posicion===x.posicion&&y.indice===x.indice)).length]));
 const configuraciones={conB:resumen(medir(r34({...R34_REGLAS,B_argumentoAjeno:true}))),sinA:resumen(medir(r34({...R34_REGLAS,A_modoCompartido:false}))),sinAconB:resumen(medir(r34({...R34_REGLAS,A_modoCompartido:false,B_argumentoAjeno:true})))};
 // Latencia: 5 pasadas por captura, p95 por llamada.
 const tiempos:number[]=[];for(let k=0;k<5;k++)for(const c of casos){const t0=performance.now();comprobarR34(c.texto,c.raw,c.contexto);tiempos.push(performance.now()-t0);}
 tiempos.sort((a,b)=>a-b);const pct=(q:number)=>tiempos[Math.min(tiempos.length-1,Math.floor(q*tiempos.length))];
 const latencia={llamadas:tiempos.length,p50:pct(0.5),p95:pct(0.95),max:tiempos[tiempos.length-1],cpu:cpus()[0]?.model??"desconocida",nucleos:cpus().length,node:process.version};
 const salida={r33:resumen(base),r34:resumen(full),r34Detalle:Object.fromEntries(Object.entries(full.brazos).map(([k,v])=>[k,{perdidasDetalle:v.perdidasDetalle,argumentosTP:v.argumentosTP,identidadTP:v.identidadTP}])),
  r33Detalle:Object.fromEntries(Object.entries(base.brazos).map(([k,v])=>[k,{argumentosTP:v.argumentosTP,identidadTP:v.identidadTP}])),ablacionTodasMenosUna:ablacion,configuraciones,correctasRetiradasPorH:retiradasH,latencia,
  trazabilidad:{commit:execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),compuertasSha256:sha("evals/r3-4-offline/compuertas.ts"),arnesSha256:sha("evals/r3-4-offline/regresion-e4.eval.ts"),reglas:R34_REGLAS}};
 writeFileSync(out+"/REGRESION-E4-R34.json",JSON.stringify(salida,null,1)+"\n");
 console.log("R34_E4",JSON.stringify(salida));
});
