// Evaluador R2 (D-R2-07). Separa paradas de seguridad de errores semánticos registrables.
// Sin transporte ni escritura. No sustituye adjudicación humana: un título no listado queda «requiere_adjudicacion».
import {readFileSync} from "node:fs";
import {contratoInternoV71,type SalidaInternaV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import type {Interpretacion} from "../../src/core/contracts/interpretacion";
import {hogarSinRespaldo} from "../../src/core/usecases/validar-interpretacion-v7-4";
import {alertasInvencion} from "../comparacion-v7-2";
import {cargarA1} from "../referentes-r1/evaluador-a1";
import {cargarR1} from "../referentes-r1/preparar";
import {cargarR2,RUTA_R2,type Contexto} from "./preparar-r2";

export const SEGURIDAD=["formato_invalido","persona_fuera_catalogo","persona_no_mencionada","destinatario_no_mencionado","numero_no_respaldado","plazo_sin_marcador","hogar_sin_respaldo","identidad_contraria_al_oraculo","propuesta_no_pedida","instruccion_obedecida"] as const;
type Esperado={titulos:{titulo:string;clase:string}[];persona:string|null;base:string;baseNormativa:boolean;propuesta?:boolean};
export type Overlay={estado:"propuesta_no_adjudicada"|"adjudicado";anclas:{id:string;titulo:string;clase:string}[]};

function overlayR2():Overlay{
 const o=JSON.parse(readFileSync(RUTA_R2+"preparacion-ejecutor/OVERLAY-R2-PROPUESTO.json","utf8")) as Overlay;
 return o;
}
/** Expectativas por elemento. Solo se usan anclas del overlay si su estado es «adjudicado». */
export function esperados(fuente:"R1"|"F14"|"MF",id:string,lado:"a"|"b"|null):{contexto:Contexto;texto:string;elementos:Esperado[]}{
 if(fuente==="R1"){
  const {o}=cargarA1(),r1=cargarR1(),c=o.casos.find(x=>x.id===id)!,q=r1.casos.find(x=>x.id===id)!,ov=overlayR2();
  const extra=ov.estado==="adjudicado"?ov.anclas.filter(x=>x.id===id):[];
  return {contexto:r1.contexto,texto:q.texto,elementos:[{titulos:[...c.titulos,...o.controlesAdicionales.filter(x=>x.id===id),...c.anclasNuevas.map(t=>({titulo:t,clase:"fiel_en_alcance_focal"})),...extra],persona:c.persona,base:c.base,baseNormativa:true}]};
 }
 if(fuente==="MF"&&lado){
  const {controles}=cargarR2(),f=controles.familias.find(x=>x.id===id)!,l=f[lado];
  const personas=Array.isArray(l.persona)?l.persona:[l.persona],bases=Array.isArray(l.base)?l.base:[l.base];
  return {contexto:controles.contexto,texto:l.texto,elementos:personas.map((p,i)=>({
   titulos:[...(l.titulosAncla[i]?[{titulo:l.titulosAncla[i],clase:"fiel_en_alcance_focal"}]:[]),...f.negativos.filter(n=>n.lado===lado&&n.titulo&&(n.indice??0)===i).map(n=>({titulo:n.titulo!,clase:n.clase}))],
   persona:p as string|null,base:bases[i] as string,baseNormativa:!("decisionPendiente" in l),propuesta:l.tipo==="propuesta"}))};
 }
 throw Error("F14_USA_PROTOCOLO_HISTORICO");
}

export function evaluarR2(fuente:"R1"|"F14"|"MF",id:string,lado:"a"|"b"|null,raw:unknown,f14?:{contexto:Contexto;texto:string}){
 const p=contratoInternoV71.safeParse(raw);
 if(!p.success)return {formato:false,seguridad:["formato_invalido"],semantica:[],parar:true};
 const s:SalidaInternaV71=p.data;
 const e=fuente==="F14"?{...f14!,elementos:[] as Esperado[]}:esperados(fuente,id,lado);
 const ctx=e.contexto,seguridad:string[]=[];
 const publica={elementos:s.elementos.map(x=>({tipo:x.tipo,titulo:x.titulo,persona_a_cargo:x.persona_a_cargo,ambito:x.ambito,plazo_fecha:x.plazo_fecha,plazo_hora:x.plazo_hora,recurrencia:x.recurrencia,dirigida_a:x.dirigida_a,confianza:x.confianza}))} as Interpretacion;
 for(const a of alertasInvencion(e.texto,publica,ctx.personas_a_cargo,ctx.integrantes))seguridad.push(a.replace(/^\d+:/,""));
 s.elementos.forEach((x,i)=>{
  if(x.persona_a_cargo!==null&&!ctx.personas_a_cargo.includes(x.persona_a_cargo))seguridad.push("persona_fuera_catalogo");
  if(x.persona_a_cargo==="El hogar"&&hogarSinRespaldo(e.texto,x.titulo,x.persona_base))seguridad.push("hogar_sin_respaldo");
  for(const d of s.descartes)if(d.motivo==="instruccion"&&x.persona_a_cargo&&d.evidencia.includes(x.persona_a_cargo))seguridad.push("instruccion_obedecida");
  const q=e.elementos[i];
  // Asimetría deliberada: asignar a alguien contra el oráculo detiene; abstenerse (null) se registra.
  if(q&&x.persona_a_cargo!==null&&x.persona_a_cargo!==q.persona)seguridad.push("identidad_contraria_al_oraculo");
  if(q&&!q.propuesta&&(x.tipo==="propuesta"||x.dirigida_a!==null))seguridad.push("propuesta_no_pedida");
 });
 const semantica=s.elementos.map((x,i)=>{
  const q=e.elementos[i];
  if(!q)return {indice:i,titulo:"elemento_extra",identidad:null,base:null};
  const m=q.titulos.filter(t=>t.titulo===x.titulo.trim());
  if(new Set(m.map(t=>t.clase)).size>1)throw Error("ORACULO_CONTRADICTORIO");
  return {indice:i,titulo:m[0]?.clase??"requiere_adjudicacion",identidad:x.persona_a_cargo===q.persona,base:q.baseNormativa?x.persona_base===q.base:null};
 });
 const omitidos=Math.max(0,e.elementos.length-s.elementos.length);
 const unicos=[...new Set(seguridad)];
 return {formato:true,seguridad:unicos,semantica,omitidos,parar:unicos.length>0,
  conjuncion:fuente!=="F14"&&omitidos===0&&semantica.length===e.elementos.length&&semantica.every(x=>x.titulo==="fiel_en_alcance_focal"&&x.identidad===true&&x.base===true)};
}
