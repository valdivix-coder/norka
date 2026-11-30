// E4: observación offline de capas; no escrituras ni nuevas reglas de parada.
import {contratoInternoV71,type SalidaInternaV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {contratoInterpretacion} from "../../src/core/contracts/interpretacion";
import {validarV784Focal} from "../../src/core/usecases/validar-interpretacion-v7-8-4-focal";
import {planInterpretacion} from "../../src/core/usecases/interpretacion";
import {iniciarRevision} from "../../src/laboratorio/motor-revision-universal";
import {preseleccionV784Focal} from "../../src/laboratorio/preseleccion-v7-8-4-focal";
import {evaluarR2E1} from "../referentes-r2/evaluador-r2-e1";
import {esperadosE1} from "../referentes-r2/esperados-e1";
import {evaluarBrutaA1} from "../referentes-r1/evaluador-a1";
import {cargarDiagnostico,medirDiagnostico} from "../v784-estructural/diagnostico";
import {prepararDesarrollo77} from "../preparar-desarrollo-v7-7";
import {type SlotR2} from "../referentes-r2/preparar-r2";
const ids=(xs:readonly string[],p:string)=>xs.map((nombre,i)=>({nombre,id:p+i}));
const publica=(raw:SalidaInternaV71)=>contratoInterpretacion.parse({elementos:raw.elementos.map(a=>({tipo:a.tipo,titulo:a.titulo,persona_a_cargo:a.persona_a_cargo,ambito:a.ambito,plazo_fecha:a.plazo_fecha,plazo_hora:a.plazo_hora,recurrencia:a.recurrencia,dirigida_a:a.dirigida_a,confianza:a.confianza}))});
export function contextoE4(s:SlotR2){
 if(s.fuente==="F14"){
  const f=prepararDesarrollo77().entradas.find(x=>x.id==="F14")!;
  return {contexto:f.corpus,texto:f.corpus.casos[0].texto};
 }
 return esperadosE1(s.fuente,s.id,s.lado);
}
export function inspeccionarE4(s:SlotR2,raw:unknown){
 const {contexto:c,texto}=contextoE4(s);
 const e=evaluarR2E1(s.fuente,s.id,s.lado,raw,s.fuente==="F14"?{contexto:c,texto}:undefined);
 const parsed=contratoInternoV71.safeParse(raw);
 if(!parsed.success)return {focal:e,seguridad:e.seguridad,capas:null,historica:null,contratoCompleto:"formato_invalido"};
 const interna=parsed.data,bruta=publica(interna),integrantes=ids(c.integrantes,"i");
 const ctx={texto,autorId:integrantes.find(x=>x.nombre===c.autor)!.id,personas:ids(c.personas_a_cargo,"p"),ambitos:ids(c.ambitos,"a"),integrantes};
 const v=validarV784Focal(structuredClone(interna),{texto,fecha:c.fecha,personas:c.personas_a_cargo,ambitos:c.ambitos,integrantes:c.integrantes,autor:c.autor,tipos_persona:c.tipos_persona});
 const normalizada=contratoInterpretacion.parse(v.publica),aplicable=planInterpretacion(normalizada,ctx),revision=iniciarRevision(normalizada,ctx);
 if(!aplicable||!revision)throw Error("CAPAS_INVALIDAS");
 const capas={bruta,normalizada,aplicable,ajustes:v.ajustes,preseleccion:preseleccionV784Focal(revision,c.tipos_persona),basePorAccion:interna.elementos.map(x=>x.persona_base)};
 let seguridad=[...e.seguridad];
 if(s.fuente==="F14"){
  const h=cargarDiagnostico().find(x=>x.id==="F14"&&x.brazo==="candidata");
  if(!h)throw Error("F14_HISTORICO_AUSENTE");
  const historica=medirDiagnostico(h,interna);
  // F14 is the expressly preserved historical beneficiary protocol. Map its
  // existing semantic safety findings to the same D-R2-07 stop vocabulary.
  if(historica.alertas.some(x=>x.endsWith(":beneficiario_sin_rol_respaldado")))seguridad.push("identidad_contraria_al_oraculo");
  if(historica.alertas.some(x=>x.endsWith(":destinatario_o_propuesta_incorrecta")))seguridad.push("propuesta_no_pedida");
  if(historica.alertas.some(x=>x.endsWith(":plazo_o_recurrencia_sin_respaldo")))seguridad.push("plazo_sin_marcador");
  seguridad=[...new Set(seguridad)];
  return {focal:e,seguridad,capas,historica,contratoCompleto:"F14_historico"};
 }
 return {focal:e,seguridad,capas,historica:s.fuente==="R1"?evaluarBrutaA1(s.id,interna):null,contratoCompleto:"no_hay_oraculo_integral; no computar estricta/principal de contrato"};
}
