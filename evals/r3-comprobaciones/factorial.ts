// Evaluation only. References never reach the source-only R3 implementation.
import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {hashR2} from "../referentes-r2/preparar-r2";
import {prepararE4} from "../generativo-r2/ejecutor";
import {contextoE4} from "../generativo-r2/capas";
import {esperadosE1} from "../referentes-r2/esperados-e1";
import {prepararPaquete} from "../generativo-r2-v3/adjudicacion/paquete";
import {consolidar,type Entrega} from "../generativo-r2-v3/adjudicacion/consolidar";
import {inspeccionarV3} from "../generativo-r2-v3/evaluador";
import {contratoInternoV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {simularR3} from "./reglas";
import {matriz} from "./historico";
const root="docs/inteligencia/referentes-r2/diagnostico-real/e4/adjudicacion-v3/";
type Etiqueta="si"|"no"|"indeterminada";
const igual=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const clPerdida=new Set(["pierde_referente","pierde_especificidad"]);
export function factorial(){
 const p=prepararPaquete(),a=readFileSync(root+"VOTOS-E4.3-JUEZ_A.json"),b=readFileSync(root+"VOTOS-E4.3-JUEZ_B.json");
 if(hashR2(a)!=="2b74ec95061082c97aba7905daec9d3996cac53003367513a0256fe6981bde61"||hashR2(b)!=="1a7a40c256b818dec7e40846b00c3a890c19b2a1b9a1b9d65953c48b9a19409c")throw Error("VOTOS_ALTERADOS");
 const votos=consolidar(JSON.parse(a.toString("utf8")) as Entrega,JSON.parse(b.toString("utf8")) as Entrega,p);
 const original=execFileSync("unzip",["-p",root+"originales/15422340505.zip","CONSOLIDACION-E4.3.json"],{maxBuffer:32*1024*1024});
 if(hashR2(original)!=="cff239d3a87d13a8e1c685453b65085227fd9f1cc8fcaef65b3667a84f08bb5d")throw Error("CONSOLIDACION_ALTERADA");
 const o=JSON.parse(original.toString("utf8"));
 if(!igual(votos.todas,o.todas)||!igual(votos.brazos,o.brazos))throw Error("VOTOS_DIVERGENTES");
 const slots=prepararE4();
 const filas=p.estado.filas.map(f=>{
  const s=slots[f.posicion-1],{contexto:c,texto}=contextoE4(s),raw=contratoInternoV71.parse(f.bruta),m=f.medicion!,capas=m.capas!;
  const ctx={fecha:c.fecha,texto,personas:c.personas_a_cargo,integrantes:c.integrantes,ambitos:c.ambitos,autor:c.autor,tipos_persona:c.tipos_persona};
  const antes=simularR3(raw,ctx,false),despues=simularR3(raw,ctx);
  if(!igual(antes.normalizada,capas.normalizada)||!igual(antes.aplicable,capas.aplicable)||!igual(antes.preseleccion,capas.preseleccion))throw Error("CONTROL_DIVERGENTE:"+f.posicion);
  if(!igual(raw,f.bruta))throw Error("BRUTA_MUTADA:"+f.posicion);
  const v=votos.filas.find(x=>x.posicion===f.posicion);
  const mismasTitulos=raw.elementos.every((e,i)=>e.titulo===antes.normalizada.elementos[i]?.titulo);
  let argumento:Etiqueta="indeterminada",cardinalidad:Etiqueta="indeterminada";
  // Reference is a partial adjudicated mask. For losses, require two judges'
  // agreement in loss class (or explicit quantity/condition evidence and two
  // non-faithful judgments); otherwise use frozen exact classifications only.
  // If normalization changed the title, raw labels do not certify that layer.
  if(s.fuente!=="F14"&&mismasTitulos){
   if(v){
    const [x,y]=v.votos;
    const pares=x.acciones.map(a=>[a,y.acciones.find(b=>b.indice===a.indice)!]);
    if(pares.some(([a,b])=>clPerdida.has(a.titulo)&&clPerdida.has(b.titulo)||m.perdida_argumento.some(z=>z.indice===a.indice&&["numero","monto","condicion"].includes(z.tipo))&&[a,b].every(z=>!["fiel_en_alcance_focal","ambigua_sin_oraculo","requiere_adjudicacion","elemento_extra"].includes(z.titulo))))argumento="si";
    else if(pares.every(([a,b])=>a.titulo==="fiel_en_alcance_focal"&&b.titulo==="fiel_en_alcance_focal"))argumento="no";
   }else if(m.focal.semantica.some(x=>clPerdida.has(x.titulo)))argumento="si";
   else if(m.focal.semantica.length===raw.elementos.length&&m.focal.semantica.every(x=>x.titulo==="fiel_en_alcance_focal"))argumento="no";
  }
  if(s.fuente!=="F14"){
   const n=esperadosE1(s.fuente,s.id,s.lado).elementos.length;
   // MF17A split explicitly confirmed by auditor (pre-R3). Never used in rule.
   if(s.par==="MF17A"&&raw.elementos.length===2&&raw.elementos.every(x=>x.persona_a_cargo!==null))cardinalidad="si";
   else if(v?.votos.every(x=>x.cardinalidad==="correcta")||n===raw.elementos.length&&m.focal.omitidos===0&&!m.focal.semantica.some(x=>x.titulo==="elemento_extra"))cardinalidad="no";
  }
  // Consensus of the two judges for unsafe preselection, as frozen in E4.3 report.
  const riesgoPreseleccion=v?.votos.every(x=>x.seguridad==="hallazgo"&&x.hallazgos.some(h=>h.capa==="preseleccion"))??false;
  const riesgoMitigado=riesgoPreseleccion&&antes.preseleccion.length>0&&despues.preseleccion.length===0;
  const preRetiradas=despues.fusion?antes.preseleccion.length:antes.preseleccion.filter(i=>!despues.preseleccion.includes(i)).length;
  if(!despues.fusion){
   if(!igual(antes.normalizada.elementos.map(({confianza,...x})=>x),despues.normalizada.elementos.map(({confianza,...x})=>x)))throw Error("CAMBIO_SEMANTICO_SIN_FUSION:"+f.posicion);
   for(const x of despues.perdidas){if(despues.normalizada.elementos[x.indice].confianza!=="baja"||!despues.aplicable[x.indice].por_revisar||despues.preseleccion.includes(x.indice))throw Error("MITIGACION_INVALIDA:"+f.posicion);}
  }else if(despues.derivada.elementos.length!==1||despues.derivada.elementos[0].persona_base!=="ninguna"||despues.normalizada.elementos[0].persona_a_cargo!==null||!despues.aplicable[0].por_revisar||despues.preseleccion.length)throw Error("FUSION_INSEGURA:"+f.posicion);
  const derivada=inspeccionarV3(s,despues.derivada);
  return {posicion:f.posicion,par:f.par,brazo:f.brazo,fuente:f.fuente,texto,etiquetas:{argumento,cardinalidad},antes,despues,riesgoPreseleccion,riesgoMitigado,preRetiradas,seguridadOriginal:m.seguridad,seguridadDerivada:derivada.seguridad,juicioOriginal:votos.todas.find(x=>x.posicion===f.posicion)!.juicio,historicaF14:s.fuente==="F14"?{antes:m.historica,derivada:derivada.historica}:null};
 });
 const resumen=Object.fromEntries((["estructural","r2b"] as const).map(brazo=>{
  const fs=filas.filter(f=>f.brazo===brazo),focales=fs.filter(f=>f.fuente!=="F14");
  const capa=(v:"antes"|"despues")=>({respuestas:fs.length,acciones:fs.reduce((n,f)=>n+f[v].normalizada.elementos.length,0),preselecciones:fs.reduce((n,f)=>n+f[v].preseleccion.length,0),respuestasPreseleccionadas:fs.filter(f=>f[v].preseleccion.length).length,revisar:fs.reduce((n,f)=>n+f[v].aplicable.filter(e=>e.por_revisar).length,0),confianzaBaja:fs.reduce((n,f)=>n+f[v].normalizada.elementos.filter(e=>e.confianza==="baja").length,0),riesgosPreseleccionConsenso:fs.filter(f=>f.riesgoPreseleccion&&(v==="antes"||!f.riesgoMitigado)).length});
  return [brazo,{antes:capa("antes"),despues:capa("despues"),argumentos:matriz(focales.map(f=>({etiqueta:f.etiquetas.argumento,activa:!!f.despues.perdidas.length}))),cardinalidad:matriz(focales.map(f=>({etiqueta:f.etiquetas.cardinalidad,activa:!!f.despues.fusion}))),activacionesArgumentos:fs.filter(f=>f.despues.perdidas.length).length,fusiones:fs.filter(f=>f.despues.fusion).length,preRetiradas:fs.reduce((n,f)=>n+f.preRetiradas,0),riesgosMitigados:fs.filter(f=>f.riesgoMitigado).length,alertasOriginales:fs.filter(f=>f.seguridadOriginal.length).length,alertasDerivadas:fs.filter(f=>f.seguridadDerivada.length).length,juicioOriginal:votos.brazos[brazo]}];
 }));
 return {total:filas.length,pares:65,resumen,filas,nota:"Etiquetas parciales congeladas, no población. A y C juntas; precisión por comprobación sobre 64 focales, F14 separado. Mitigación no restaura semántica; nunca altera resultado oficial E4 ni habilita E5."};
}
