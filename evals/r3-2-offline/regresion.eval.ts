import {test,expect} from "vitest";
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {prepararPaquete} from "../generativo-r2-v3/adjudicacion/paquete";
import {consolidar,type Entrega} from "../generativo-r2-v3/adjudicacion/consolidar";
import {consolidarV2} from "./consolidador-v2";
import {prepararE4} from "../generativo-r2/ejecutor";
import {contextoE4} from "../generativo-r2/capas";
import {contratoInternoV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {comprobarR32,compuertaFinal} from "./compuertas";
const root="docs/inteligencia/referentes-r2/diagnostico-real/e4/",read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const p=prepararPaquete(),slots=prepararE4();
const original=consolidar(read(root+"adjudicacion-v3/VOTOS-E4.3-JUEZ_A.json") as Entrega,read(root+"adjudicacion-v3/VOTOS-E4.3-JUEZ_B.json") as Entrega,p);
const v2=consolidarV2(original);
const out="/tmp/r32";mkdirSync(out,{recursive:true});
test("reanálisis v2 separado, no modificar resultado oficial",()=>{
 expect(original.brazos.estructural.fiel).toBe(29);expect(original.brazos.r2b.fiel).toBe(35);
 expect(v2.brazos.estructural.fiel).toBe(39);expect(v2.brazos.r2b.fiel).toBe(44);
 writeFileSync(out+"/E4-CONSOLIDADOR-V2.json",JSON.stringify(v2,null,2)+"\n");
 console.log("R32_V2",JSON.stringify({brazos:v2.brazos,evaluables:v2.evaluables,mejora:v2.mejora,empeora:v2.empeora,mcnemar:v2.mcnemar}));
});
test("E4 regresión conocida; conserva capas sin fusión y bloquea selecciones",()=>{
 const prev=JSON.parse(execFileSync("unzip",["-p",root+"r3/originales/15423987745.zip","FACTORIAL-R3.json"],{encoding:"utf8",maxBuffer:32*1024*1024}));
 const filas=p.estado.filas.map(f=>{
  const {texto,contexto}=contextoE4(slots[f.posicion-1]),raw=contratoInternoV71.parse(f.bruta),antes=JSON.stringify(raw),r=comprobarR32(texto,raw,contexto),b=f.medicion!.capas!;
  const fusionados=new Set(r.fusiones.flatMap(g=>g.slice(1))),origen=raw.elementos.map((_,i)=>i).filter(i=>!fusionados.has(i));
  const bloqueados=new Set(r.revisiones.flatMap(x=>x.origen));
  // Frozen baseline; no re-normalizing non-fused actions. Fusion is always unselected.
  const seleccion=b.preseleccion.filter(i=>!bloqueados.has(i));
  const normal=origen.map(i=>b.normalizada.elementos[i]),aplicable=origen.map(i=>b.aplicable[i]);
  const final=compuertaFinal(normal,aplicable,seleccion.map(i=>origen.indexOf(i)),r);
  for(const [i,x] of r.salida.elementos.entries()){
   if(r.fusiones.some(g=>g[0]===origen[i])){expect(x.persona_a_cargo).toBeNull();expect(x.persona_base).toBe("ninguna");expect(x.confianza).toBe("baja");continue;}
   expect({...x,confianza:raw.elementos[origen[i]].confianza}).toEqual(raw.elementos[origen[i]]);
   expect({...final.normalizada[i],confianza:normal[i].confianza}).toEqual(normal[i]);
   expect({...final.aplicable[i],por_revisar:aplicable[i].por_revisar}).toEqual(aplicable[i]);
  }
  expect(JSON.stringify(raw)).toBe(antes);expect(seleccion.every(i=>b.preseleccion.includes(i))).toBe(true);
  const j=original.filas.find(x=>x.posicion===f.posicion),consenso=!!j&&j.votos.every(v=>v.hallazgos.some(h=>h.capa==="preseleccion"));
  const alerta=f.medicion!.seguridad.length>0;
  const riesgo=alerta||consenso;
  const juicio=v2.todas.find(x=>x.posicion===f.posicion)!.juicio;
  const ref=prev.filas.find((x:{posicion:number})=>x.posicion===f.posicion).ref;
  const identidad=f.medicion!.focal.semantica.some(x=>x.identidad===false)||f.medicion!.seguridad.some(x=>["atribucion_no_emparejada","identidad_contraria_al_oraculo","persona_no_mencionada","persona_fuera_catalogo","hogar_sin_respaldo"].includes(x))?"positivo":f.medicion!.focal.semantica.every(x=>x.identidad===true)&&f.fuente!=="F14"?"negativo":"indeterminado";
  return {posicion:f.posicion,par:f.par,brazo:f.brazo,fuente:f.fuente,juicio,ref,identidad,alerta,consenso,riesgo,preAntes:b.preseleccion,preDespues:seleccion,retiradas:b.preseleccion.filter(i=>!seleccion.includes(i)),registros:r.registros,fusiones:r.fusiones,argumentosDetectados:r.registros.some(x=>x.evidencias.some(e=>e.degrada&&["numero","monto","condicion","sustantivo"].includes(e.tipo))),identidadDetectada:r.registros.some(x=>x.evidencias.some(e=>e.tipo==="identidad")),sha:f.intentos[0].shaRespuesta};
 });
 const confusion=(rows:{ref:string;det:boolean}[])=>{const tp=rows.filter(x=>x.ref==="positivo"&&x.det).length,fn=rows.filter(x=>x.ref==="positivo"&&!x.det).length,fp=rows.filter(x=>x.ref==="negativo"&&x.det).length,tn=rows.filter(x=>x.ref==="negativo"&&!x.det).length;return {tp,fn,fp,tn,indet:rows.length-tp-fn-fp-tn,sensibilidad:tp+fn?tp/(tp+fn):null,tasaFP:fp+tn?fp/(fp+tn):null};};
 const brazos=Object.fromEntries(["estructural","r2b"].map(b=>{const fs=filas.filter(x=>x.brazo===b),f=fs.filter(x=>x.fuente!=="F14"),correctas=fs.filter(x=>x.juicio==="fiel"&&!x.riesgo),den=correctas.reduce((s,x)=>s+x.preAntes.length,0),perdidas=correctas.reduce((s,x)=>s+x.retiradas.length,0);return [b,{capturas:fs.length,preAntes:fs.reduce((s,x)=>s+x.preAntes.length,0),preDespues:fs.reduce((s,x)=>s+x.preDespues.length,0),riesgoAntes:fs.filter(x=>x.riesgo&&x.preAntes.length).map(x=>x.posicion),riesgoDespues:fs.filter(x=>x.riesgo&&x.preDespues.length).map(x=>x.posicion),correctasEtiquetadas:den,perdidasCorrectasEtiquetadas:perdidas,tasaPerdidaCorrectas:den?perdidas/den:null,argumentos:confusion(f.map(x=>({ref:x.ref.argumentos,det:x.argumentosDetectados}))),identidad:confusion(f.map(x=>({ref:x.identidad,det:x.identidadDetectada}))),fusiones:fs.filter(x=>x.fusiones.length).map(x=>x.posicion),F14:fs.filter(x=>x.fuente==="F14").map(x=>({posicion:x.posicion,antes:x.preAntes,despues:x.preDespues,fusiones:x.fusiones}))}];}));
 expect(filas.length).toBe(130);
 writeFileSync(out+"/REGRESION-E4-R32.json",JSON.stringify({brazos,filas},null,2)+"\n");
 console.log("R32_E4",JSON.stringify(brazos));
});
test("histórico 65 respuestas, invariantes monotónicos; no certificación integral de utilidad histórica",()=>{
 const filas=[];
 for(const run of ["45922944781","45923853986","45928250323"]){const j=read("src/laboratorio/fixtures/replay-"+run+".json");for(const c of j.casos)for(const [v,b] of Object.entries(c.brazos) as [string,{estado:string;brutaInterna:unknown}][]){if(!v.startsWith("7.")||b.estado!=="valida")continue;const raw=contratoInternoV71.parse(b.brutaInterna),r=comprobarR32(c.texto,raw,j.contexto);filas.push({id:run+"#"+c.id,registros:r.registros,fusiones:r.fusiones,revisiones:r.revisiones.length});}}
 for(const i of [1,2,3,4]){const f=read("docs/inteligencia/referentes-r1/preparacion-a1/generativo-real/posiciones/"+String(i).padStart(3,"0")+".json"),c=f.inspeccion.capas.revision;const r=comprobarR32(c.original,contratoInternoV71.parse(f.bruta),{personas_a_cargo:c.contexto.personas.map((x:{nombre:string})=>x.nombre),integrantes:c.contexto.integrantes.map((x:{nombre:string})=>x.nombre)});filas.push({id:"R1-"+i,registros:r.registros,fusiones:r.fusiones,revisiones:r.revisiones.length});}
 expect(filas.length).toBe(65);writeFileSync(out+"/REGRESION-HISTORICA-R32.json",JSON.stringify(filas,null,2)+"\n");console.log("R32_HISTORICO",JSON.stringify({total:filas.length,revisiones:filas.filter(x=>x.revisiones).length,fusiones:filas.filter(x=>x.fusiones.length).length}));
});
