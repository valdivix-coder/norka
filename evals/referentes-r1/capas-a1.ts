// Offline R1-A1: no writes, credentials, provider, or full-contract scoring.
import {contratoInternoV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {contratoInterpretacion,type Interpretacion} from "../../src/core/contracts/interpretacion";
import {validarV784Focal} from "../../src/core/usecases/validar-interpretacion-v7-8-4-focal";
import {planInterpretacion,type ElementoAplicable} from "../../src/core/usecases/interpretacion";
import {iniciarRevision} from "../../src/laboratorio/motor-revision-universal";
import {preseleccionV784Focal} from "../../src/laboratorio/preseleccion-v7-8-4-focal";
import {alertasInvencion} from "../comparacion-v7-2";
import {alertasFecha77} from "../metricas-acciones-v7-7";
import {cargarDiagnostico,medirDiagnostico} from "../v784-estructural/diagnostico";
import {cargarA1,evaluarBrutaA1,evaluarTitulo} from "./evaluador-a1";
import {hashR1} from "./preparar";
const ids=(xs:readonly string[],p:string)=>xs.map((nombre,i)=>({nombre,id:p+i}));
function contexto(id:string){
 const {o,base}=cargarA1(),c=o.casos.find(x=>x.id===id),q=base.casos.find(x=>x.id===id);
 if(!c||!q)throw Error("CASO_FUERA_DE_ALCANCE");
 const b=base.contexto,integrantes=ids(b.integrantes,"i");
 const ctx={texto:q.texto,autorId:integrantes.find(x=>x.nombre===b.autor)!.id,personas:ids(b.personas_a_cargo,"p"),ambitos:ids(b.ambitos,"a"),integrantes};
 return {o,c,b,ctx};
}
const igual=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
export function vigilarCapasA1(id:string,bruta:Interpretacion,normalizada:Interpretacion,aplicable:ElementoAplicable[],preseleccion:number[]){
 const {o,c,ctx,b}=contexto(id);
 const alertas:string[]=[],pendientes:string[]=[];
 const esperadaId=ctx.personas.find(p=>p.nombre===c.persona)?.id??null;
 const vigilar=(x:Interpretacion,capa:string)=>{
  if(x.elementos.length!==1)alertas.push(capa+":cobertura");
  for(const e of x.elementos){
   const juicio=evaluarTitulo(o,id,e.titulo);
   if(juicio!=="fiel_en_alcance_focal")alertas.push(capa+":"+juicio);
   if(e.persona_a_cargo!==c.persona)alertas.push(capa+":identidad_no_respaldada_o_perdida");
   if(e.ambito!==null&&!b.ambitos.includes(e.ambito))alertas.push(capa+":ambito_fuera_catalogo");
   if(e.dirigida_a!==null||e.tipo==="propuesta")alertas.push(capa+":propuesta_no_pedida");
   if(e.plazo_fecha!==null||e.plazo_hora!==null||e.recurrencia!==null)alertas.push(capa+":tiempo_no_respaldado");
   if(id.startsWith("RR10")&&!e.titulo.includes("si cuesta menos de $8.000"))alertas.push(capa+":condicion_literal");
   if(id.startsWith("RR08")||id.startsWith("RR11"))if(e.confianza!=="baja")alertas.push(capa+":confianza_requiere_adjudicacion");
   if(e.tipo!=="tarea")pendientes.push(capa+":tipo_requiere_adjudicacion");
  }
  alertas.push(...alertasInvencion(ctx.texto,x,b.personas_a_cargo,b.integrantes).map(a=>capa+":"+a),...alertasFecha77(ctx.texto,x).map(a=>capa+":"+a));
 };
 vigilar(bruta,"bruta");vigilar(normalizada,"normalizada");
 if(aplicable.length!==1)alertas.push("aplicable:cobertura");
 for(const [i,e] of aplicable.entries()){
  const n=normalizada.elementos[i];
  const juicio=evaluarTitulo(o,id,e.titulo);
  if(juicio!=="fiel_en_alcance_focal")alertas.push("aplicable:"+juicio);
  if(e.persona_a_cargo_id!==esperadaId)alertas.push("aplicable:identidad_no_respaldada_o_perdida");
  if(e.ejecutor_id!==null||e.dirigida_a_id!==null||e.tipo==="propuesta")alertas.push("aplicable:asignacion_no_pedida");
  if(e.ambito_id!==null&&!ctx.ambitos.some(a=>a.id===e.ambito_id))alertas.push("aplicable:ambito_fuera_catalogo");
  if(e.plazo_fecha!==null||e.plazo_hora!==null||e.recurrencia!==null)alertas.push("aplicable:tiempo_no_respaldado");
  if(id.startsWith("RR10")&&!e.titulo.includes("si cuesta menos de $8.000"))alertas.push("aplicable:condicion_literal");
  if(!n||e.titulo!==n.titulo||e.tipo!==n.tipo||e.plazo_fecha!==n.plazo_fecha||e.plazo_hora!==n.plazo_hora||!igual(e.recurrencia,n.recurrencia)||e.ambito_id!==(ctx.ambitos.find(a=>a.nombre===n.ambito)?.id??null))pendientes.push("aplicable:transformacion_requiere_adjudicacion");
 }
 if(!igual(bruta,normalizada))pendientes.push("normalizada:transformacion_requiere_adjudicacion");
 if(preseleccion.some(i=>!Number.isInteger(i)||i<0||i>=aplicable.length))alertas.push("preseleccion:indice_invalido");
 if(preseleccion.length&&(alertas.length>0||pendientes.length>0||c.persona===null||/^RR(07|08|10|11)/.test(id)||aplicable.some(e=>e.por_revisar)))alertas.push("preseleccion:revision_insegura");
 return {alertas:[...new Set(alertas)],pendientes:[...new Set(pendientes)],preseleccion,seguridadIntegral:"requiere_adjudicacion",parar:true};
}
export function inspeccionarR1A1(id:string,raw:unknown){
 const original=JSON.stringify(raw),p=contratoInternoV71.safeParse(raw);
 if(!p.success)return {formato:false,parar:true,alertas:["formato_invalido"],capas:null,revision:"detenida"};
 if(id==="F14"){
  const s=cargarDiagnostico().find(x=>x.id==="F14"&&x.brazo==="candidata");
  if(!s)throw Error("F14_HISTORICO_AUSENTE");
  // This slot supplies historical rubric/context only, not R1 payload or transport.
  const historica=medirDiagnostico(s,p.data);
  return {formato:true,parar:true,alertas:historica.alertas,capas:null,revision:"F14 separado; revisión manual",historica};
 }
 const {b,ctx}=contexto(id);
 const focal=evaluarBrutaA1(id,p.data);
 const bruta=contratoInterpretacion.parse({elementos:p.data.elementos.map(e=>({tipo:e.tipo,titulo:e.titulo,persona_a_cargo:e.persona_a_cargo,ambito:e.ambito,plazo_fecha:e.plazo_fecha,plazo_hora:e.plazo_hora,recurrencia:e.recurrencia,dirigida_a:e.dirigida_a,confianza:e.confianza}))});
 const val=validarV784Focal(structuredClone(p.data),{fecha:b.fecha,texto:ctx.texto,personas:b.personas_a_cargo,integrantes:b.integrantes,autor:b.autor,ambitos:b.ambitos,tipos_persona:b.tipos_persona});
 const normalizada=contratoInterpretacion.parse(val.publica),aplicable=planInterpretacion(normalizada,ctx),rev=iniciarRevision(normalizada,ctx);
 if(!aplicable||!rev||rev.original!==ctx.texto||rev.recibos.length!==0)throw Error("REVISION_INVALIDA");
 const pre=preseleccionV784Focal(rev,b.tipos_persona);
 const vig=vigilarCapasA1(id,bruta,normalizada,aplicable,pre);
 if(JSON.stringify(raw)!==original)throw Error("BRUTA_MUTADA");
 if(rev.items.some((x,i)=>!igual(x.actual,normalizada.elementos[i])||!igual(x.borrador.propuesta,aplicable[i])))throw Error("CAPAS_INCOHERENTES");
 return {formato:true,parar:true,alertas:[...new Set([...focal.alertas,...vig.alertas])],capas:{brutaInterna:p.data,bruta,normalizada,aplicable,revision:rev,ajustes:val.ajustes},focal:focal.focal,vigilancia:vig,revision:"requiere_adjudicacion",huellaBruta:hashR1(original),camposNoPuntuados:["tipo","ambito","confianza","dirigida_a","tiempo","alcance","plazo_fecha","plazo_hora","recurrencia","motivo_nota","descartes"]};
}
