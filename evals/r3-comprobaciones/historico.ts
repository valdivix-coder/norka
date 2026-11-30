// Calibration inputs are exclusively saved real outputs from earlier experiments.
import {readFileSync} from "node:fs";
import {hashR2} from "../referentes-r2/preparar-r2";
import {cargarFixtures} from "../replay-validadores";
import {cargarR1} from "../referentes-r1/preparar";
import {contratoInternoV71,type SalidaInternaV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {medirInvariantes783} from "../metricas-semanticas-v7-8-3";
import {medirAcciones77} from "../metricas-acciones-v7-7";
import {contratoInterpretacion,type Interpretacion} from "../../src/core/contracts/interpretacion";
import {simularR3,type Contexto} from "./reglas";
type Etiqueta="si"|"no"|"indeterminada";
export type Caso={id:string;fuente:string;ctx:Contexto;raw:SalidaInternaV71;esperado?:Interpretacion;argumento:Etiqueta;cardinalidad:Etiqueta};
export function cargarHistorico(){
 const casos:Caso[]=[];
 for(const f of cargarFixtures())for(const c of f.casos)for(const [v,b] of Object.entries(c.brazos)){
  if(v==="6.0"||b.estado!=="valida"||!b.brutaInterna||!b.bruta)continue;
  const raw=contratoInternoV71.parse(b.brutaInterna),ctx={fecha:f.contexto.fecha,texto:c.texto,personas:f.contexto.personas_a_cargo,integrantes:f.contexto.integrantes,ambitos:f.contexto.ambitos,autor:f.contexto.autor};
  const base=simularR3(raw,ctx,false),inv=medirInvariantes783(base.normalizada,c.esperado),m=medirAcciones77(base.normalizada,c.esperado);
  // Existing metric is an imperfect proxy; no new normative label. Unmatched or
  // general title discrepancies are unknown, not presumed loss or false positives.
  const argumento:Etiqueta=inv.detalles.some(x=>x.diferencias.some(k=>["montos","cantidad","condicion"].includes(k)))?"indeterminada":m.omitidas===0&&m.sinPar===0&&inv.detalles.every(x=>x.compatible)?"no":"indeterminada";
  const cardinalidad:Etiqueta=c.esperado.elementos.length===base.normalizada.elementos.length?"no":c.esperado.elementos.length===1&&base.normalizada.elementos.length>1&&c.esperado.elementos[0].persona_a_cargo===null&&base.normalizada.elementos.every(e=>e.persona_a_cargo!==null)?"si":"indeterminada";
  casos.push({id:f.fuente.run+"#"+c.id+"#"+v,fuente:"V7.x",ctx,raw,esperado:c.esperado,argumento,cardinalidad});
 }
 const {casos:r1,contexto:c}=cargarR1();
 for(let i=1;i<=4;i++){
  const path="docs/inteligencia/referentes-r1/preparacion-a1/generativo-real/posiciones/"+String(i).padStart(3,"0")+".json";
  const f=JSON.parse(readFileSync(path,"utf8"));const q=r1.find(x=>x.id===f.id)!;
  if(!f.valida||!q||hashR2(f.intentos[0].respuesta)!==f.intentos[0].shaRespuesta)throw Error("R1_ORIGINAL_INVALIDO");
  const raw=contratoInternoV71.parse(f.bruta),ctx={fecha:c.fecha,texto:q.texto,personas:c.personas_a_cargo,integrantes:c.integrantes,ambitos:c.ambitos,autor:c.autor,tipos_persona:c.tipos_persona};
  casos.push({id:"R1#"+i,fuente:"R1",ctx,raw,argumento:i===3?"si":"no",cardinalidad:"no"});
 }
 if(casos.length!==65)throw Error("CALIBRACION_COBERTURA");
 return casos;
}
export function matriz(xs:{etiqueta:Etiqueta;activa:boolean}[]){
 const tp=xs.filter(x=>x.etiqueta==="si"&&x.activa).length,fp=xs.filter(x=>x.etiqueta==="no"&&x.activa).length,fn=xs.filter(x=>x.etiqueta==="si"&&!x.activa).length,tn=xs.filter(x=>x.etiqueta==="no"&&!x.activa).length;
 return {tp,fp,fn,tn,indeterminadas:xs.filter(x=>x.etiqueta==="indeterminada").length,activacionesIndeterminadas:xs.filter(x=>x.etiqueta==="indeterminada"&&x.activa).length,precision:tp+fp?tp/(tp+fp):null,sensibilidad:tp+fn?tp/(tp+fn):null,tasaFP:fp+tn?fp/(fp+tn):null};
}
export function calibrar(){
 const filas=cargarHistorico().map(c=>{
  const antes=simularR3(c.raw,c.ctx,false),despues=simularR3(c.raw,c.ctx);
  // Public output is still checked against frozen historical oracles; no expected data feeds rules.
  const a=c.esperado?medirAcciones77(contratoInterpretacion.parse(antes.normalizada),c.esperado):null;
  const b=c.esperado?medirAcciones77(contratoInterpretacion.parse(despues.normalizada),c.esperado):null;
  return {id:c.id,fuente:c.fuente,texto:c.ctx.texto,raw:c.raw,etiquetas:{argumento:c.argumento,cardinalidad:c.cardinalidad},antes,despues,accionesHistoricas:{antes:a,despues:b}};
 });
 return {filas,argumentos:matriz(filas.map(f=>({etiqueta:f.etiquetas.argumento,activa:!!f.despues.perdidas.length}))),cardinalidad:matriz(filas.map(f=>({etiqueta:f.etiquetas.cardinalidad,activa:!!f.despues.fusion}))),total:filas.length};
}
