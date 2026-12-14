import type { AmbitoBase, PistaLocal, ContextoLocal, ElementoLocal, Duda } from "./entender-cl";
import type { ElementoAplicable } from "./interpretacion";
export type Recurrencia = NonNullable<ElementoLocal["repeticion"]>;
export type OpcionPersona = {id:string;nombre:string;tipo:"hija_hijo"|"mascota"|"adulto_dependiente"|"hogar";color:string;icono:string;apodos:string[]};
export type OpcionIntegrante = {id:string;nombre:string;color:string;icono:string;apodos:string[];yo:boolean};
export type OpcionAmbito = {id:string;nombre:string;nombre_base:AmbitoBase|null;exige_plazo:boolean;color:string;icono:"salud"|"colegio"|"pagos"|"crianza"|"puerta"|"mascota"|"tramites"|"compras"|null};
export type ContextoComprension = {cuentaId:string;autorId:string;hoy:string;personas:OpcionPersona[];integrantes:OpcionIntegrante[];ambitos:OpcionAmbito[];pistas:PistaLocal[]};
export type ResultadoAjuste = {id:string;tipo:"tarea"|"responsabilidad";revision:number;persona_a_cargo_id:string|null;ambito_id:string|null;plazo_fecha?:string|null;plazo_hora?:string|null;por_revisar:boolean;faltan:("persona"|"ambito"|"fecha")[];reemplaza?:string};
export type FichaEntendida = {indice:number;captura_id:string;tipo:ElementoAplicable["tipo"];id:string;tipoObjeto:"tarea"|"responsabilidad";revision:number;
  titulo:string;persona_a_cargo_id:string|null;ambito_id:string|null;plazo_fecha:string|null;plazo_hora:string|null;dirigida_a_id:string|null;propuesta_id:string|null;
  /** 8.1: quién lo hace (solo quien capturó, si habló en primera persona). persona_a_cargo_id es a quién beneficia. */
  ejecutor_id?:string|null;
  dudas:Duda[];alternativas_fecha:string[];alternativas_hora:string[];recurrencia:Recurrencia|null;repeticion:Recurrencia|null;apodo_candidato:string|null;monto:number|null};
export type AjustePrevio = {indice:number;campo:"persona_a_cargo_id"|"ambito_id"|"plazo_fecha"|"plazo_hora";valor:string|null};

export function contextoLocal(c:ContextoComprension,texto:string):ContextoLocal {
  return {texto,autorId:c.autorId,hoy:c.hoy,pistas:c.pistas,
    personas:c.personas.map(({id,nombre,tipo,apodos})=>({id,nombre,tipo,apodos})),
    integrantes:c.integrantes.map(({id,nombre,apodos})=>({id,nombre,apodos})),
    ambitos:c.ambitos.map(({id,nombre,nombre_base,exige_plazo})=>({id,nombre,nombre_base,exige_plazo}))};
}
const dudaCampo:Record<AjustePrevio["campo"],Duda> = {persona_a_cargo_id:"persona",ambito_id:"ambito",plazo_fecha:"fecha",plazo_hora:"hora"};
export function aplicarAjustesPrevios(plan:ElementoLocal[],ajustes:readonly AjustePrevio[],c:ContextoComprension,titulosVistos:readonly string[]):ElementoLocal[] {
  if(titulosVistos.length!==plan.length||titulosVistos.some((t,i)=>t!==plan[i].titulo))return plan;
  const salida=plan.map(e=>({...e,dudas:[...e.dudas]}));
  for(const a of ajustes){
    const e=salida[a.indice];if(!e)continue;
    const valido=a.campo==="persona_a_cargo_id"?c.personas.some(p=>p.id===a.valor):
      a.campo==="ambito_id"?c.ambitos.some(b=>b.id===a.valor):
      a.campo==="plazo_fecha"?a.valor===null||/^\d{4}-\d{2}-\d{2}$/.test(a.valor):
      a.campo==="plazo_hora"&&e.plazo_fecha!==null&&a.valor!==null&&/^([01]\d|2[0-3]):[0-5]\d$/.test(a.valor);
    if(!valido)continue;
    e[a.campo]=a.valor;e.dudas=e.dudas.filter(d=>d!==dudaCampo[a.campo]);
    // 0005: una hora nunca puede quedar sin fecha al quitar el plazo.
    if(a.campo==="plazo_fecha"&&a.valor===null)e.plazo_hora=null;
  }
  return salida.map(e=>{
    e.dudas=e.dudas.filter(d=>!(d==="persona"&&e.persona_a_cargo_id!==null)&&!(d==="ambito"&&e.ambito_id!==null)&&!(d==="fecha"&&e.plazo_fecha!==null)&&!(d==="hora"&&e.plazo_hora!==null));
    if(c.ambitos.find(a=>a.id===e.ambito_id)?.exige_plazo&&!e.plazo_fecha&&!e.dudas.includes("fecha"))e.dudas.push("fecha");
    e.por_revisar=e.persona_a_cargo_id===null||e.ambito_id===null||e.dudas.includes("fecha");
    if(e.tipo==="tarea"&&e.repeticion&&e.persona_a_cargo_id&&e.ambito_id){
      e.tipo="responsabilidad";e.recurrencia=e.repeticion as NonNullable<ElementoAplicable["recurrencia"]>;e.repeticion=null;e.plazo_fecha=null;e.plazo_hora=null;e.dudas=[];e.por_revisar=false;
    }
    return e;
  });
}
// Adenda A1 (S-10 de V8-4): «recurrencia» es la frecuencia ya guardada de una responsabilidad; «repeticion», la de una tarea que todavía no la tiene.
function copiaRecurrencia(r:ElementoAplicable["recurrencia"]|Recurrencia|null):Recurrencia|null {
  return r?{tipo:r.tipo,cada:r.cada,dias:[...r.dias]}:null;
}
export function frecuenciaDeFicha(f:Pick<FichaEntendida,"recurrencia"|"repeticion">):Recurrencia|null {
  return f.recurrencia??f.repeticion;
}
export function datosAjuste(f:FichaEntendida,campo:AjustePrevio["campo"],valor:string|null):Record<string,unknown> {
  const datos:Record<string,unknown>={[campo]:valor};
  if(f.tipoObjeto==="tarea"&&f.propuesta_id===null&&f.repeticion!==null&&(campo==="persona_a_cargo_id"||campo==="ambito_id")){
    const persona=campo==="persona_a_cargo_id"?valor:f.persona_a_cargo_id,ambito=campo==="ambito_id"?valor:f.ambito_id;
    if(persona!==null&&ambito!==null)datos.recurrencia=copiaRecurrencia(f.repeticion);
  }
  return datos;
}
export function fichaTrasAjuste(f:FichaEntendida,datos:Readonly<Record<string,unknown>>,r:ResultadoAjuste):FichaEntendida {
  const plazo_fecha="plazo_fecha" in r?r.plazo_fecha??null:f.plazo_fecha,plazo_hora="plazo_hora" in r?r.plazo_hora??null:f.plazo_hora;
  const dudas:Duda[]=[...r.faltan];
  if(f.dudas.includes("hora")&&plazo_fecha!==null&&plazo_hora===null)dudas.push("hora");
  const base:FichaEntendida={...f,revision:r.revision,persona_a_cargo_id:r.persona_a_cargo_id,ambito_id:r.ambito_id,plazo_fecha,plazo_hora,dudas};
  if(!r.reemplaza)return base;
  const enviada=datos.recurrencia as Recurrencia|undefined;
  return {...base,id:r.id,tipo:"responsabilidad",tipoObjeto:"responsabilidad",recurrencia:copiaRecurrencia(enviada??f.repeticion),repeticion:null,plazo_fecha:null,plazo_hora:null,dudas:[]};
}
type Objetos = {tarea_id:string|null;responsabilidad_id:string|null;propuesta_id:string|null};
function ficha(indice:number,captura_id:string,e:ElementoLocal,id:string,tipoObjeto:"tarea"|"responsabilidad",propuesta_id:string|null):FichaEntendida {
  return {indice,captura_id,id,tipoObjeto,revision:0,propuesta_id,tipo:e.tipo,titulo:e.titulo,persona_a_cargo_id:e.persona_a_cargo_id,ambito_id:e.ambito_id,
    plazo_fecha:e.plazo_fecha,plazo_hora:e.plazo_hora,dirigida_a_id:e.dirigida_a_id,ejecutor_id:e.ejecutor_id,dudas:[...e.dudas],alternativas_fecha:[...e.alternativas_fecha],
    alternativas_hora:[...e.alternativas_hora],recurrencia:copiaRecurrencia(e.recurrencia),repeticion:copiaRecurrencia(e.repeticion),apodo_candidato:e.apodo_candidato,monto:e.monto};
}
export function fichasDesdeObjetos(capturaId:string,plan:readonly ElementoLocal[],objetos:readonly Objetos[]):FichaEntendida[] {
  if(plan.length!==objetos.length)throw new Error("FICHAS_DESALINEADAS");
  return plan.map((e,i)=>{const o=objetos[i],id=o.tarea_id??o.responsabilidad_id;if(!id)throw new Error("FICHAS_DESALINEADAS");return ficha(i,capturaId,e,id,o.tarea_id?"tarea":"responsabilidad",o.propuesta_id);});
}
export function fichasPrevias(plan:readonly ElementoLocal[]):FichaEntendida[] {
  return plan.map((e,i)=>ficha(i,"",e,"previa-"+i,"tarea",null));
}
export function cambiosDeshacer(fichas:readonly FichaEntendida[]):{id:string;tipo:"tarea"|"responsabilidad";revision:number;revision_propuesta:number|null;titulo:null}[] {
  return fichas.map(f=>({id:f.id,tipo:f.tipoObjeto,revision:f.revision,revision_propuesta:f.propuesta_id?0:null,titulo:null}));
}
export function preguntaDe(f:Pick<FichaEntendida,"dudas">):Duda|null {
  return (["persona","ambito","fecha","hora"] as const).find(d=>f.dudas.includes(d))??null;
}
