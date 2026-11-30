import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {hashR2} from "../../referentes-r2/preparar-r2";
import {prepararE4} from "../../generativo-r2/ejecutor";
import {contextoE4} from "../../generativo-r2/capas";
import {esperadosE1} from "../../referentes-r2/esperados-e1";
import {inspeccionarV3} from "../evaluador";
import {resumirV3,type EstadoV3} from "../historial";
export const ZIP="docs/inteligencia/referentes-r2/diagnostico-real/e4/originales/15412067536.zip";
export const HASH="9c3c9806956926dee2a05ad4f2f0eebbed2a4f2dfdd09a99d31df7dedecda1e9";
export const PROTOCOLO="E4.3-v1";
export function prepararPaquete(){
 if(hashR2(readFileSync(ZIP))!==HASH)throw Error("ORIGINAL_ALTERADO");
 const bytes=execFileSync("unzip",["-p",ZIP,"checkpoint-v3.json"],{maxBuffer:32*1024*1024});
 if(hashR2(bytes)!=="6ff04d64903cb5244fc213c385799b91d1b380ba1de9a08ec99c77f1e3865e7b")throw Error("CHECKPOINT_ALTERADO");
 const estado=JSON.parse(bytes.toString("utf8")) as EstadoV3;
 const slots=prepararE4();
 if(estado.filas.length!==130||estado.validas!==130||estado.solicitudes!==130||estado.parada!==null)throw Error("SERIE_INCOMPLETA");
 for(const [i,f] of estado.filas.entries()){
  const s=slots[i];
  if(f.posicion!==i+1||f.sha256!==s.sha256||f.brazo!==s.brazo||f.estado!=="valida"||f.intentos.length!==1||!f.medicion)throw Error("FILA_INVALIDA");
  if(JSON.stringify(inspeccionarV3(s,f.bruta))!==JSON.stringify(f.medicion))throw Error("REPLAY_V3_DIVERGENTE:"+f.posicion);
 }
 // Include all flagged rows, including those with confirmed errors. Never pick based on arm.
 const seleccion=estado.filas.filter(f=>f.medicion&&(f.medicion.focal.adjudicacion.length||f.medicion.focal.semantica.some(x=>x.titulo==="requiere_adjudicacion"||x.titulo==="ambigua_sin_oraculo")||f.fuente!=="F14"&&esperadosE1(f.fuente,f.id,f.lado).elementos.some(x=>x.tituloNormativo===false)));
 const orden=seleccion.slice();let seed=0x36c43a21;
 for(let i=orden.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=seed%(i+1);[orden[i],orden[j]]=[orden[j],orden[i]];}
 const casos=orden.map((f,i)=>{
  const s=slots[f.posicion-1],{contexto:c,texto}=contextoE4(s);
  const capas=f.medicion!.capas!;
  const noNormativo=f.fuente!=="F14"&&esperadosE1(f.fuente,f.id,f.lado).elementos.some(x=>x.tituloNormativo===false);
  return {codigo:"J"+String(i+1).padStart(3,"0"),captura:texto,contexto:{autor:c.autor,personas_a_cargo:c.personas_a_cargo,integrantes:c.integrantes,ambitos:c.ambitos,tipos_persona:c.tipos_persona,fecha:c.fecha},tituloNormativo:!noNormativo,protocoloHistorico:f.fuente==="F14",respuestaInterna:f.bruta,normalizada:capas.normalizada,aplicable:capas.aplicable,preseleccion:capas.preseleccion};
 });
 const paquete={protocolo:PROTOCOLO,total:casos.length,casos};
 const bytesPaquete=JSON.stringify(paquete,null,2)+"\n";
 const clave={protocolo:PROTOCOLO,paqueteSha256:hashR2(bytesPaquete),originalSha256:HASH,orden:orden.map((f,i)=>({codigo:casos[i].codigo,posicion:f.posicion,brazo:f.brazo,par:f.par,shaEntrada:f.sha256,shaRespuesta:f.intentos[0].shaRespuesta,pendientes:f.medicion!.focal.adjudicacion}))};
 return {paquete,bytesPaquete,clave,estado,resumen:resumirV3(estado)};
}
