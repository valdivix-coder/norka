import type {ContextoComprension,OpcionPersona,OpcionIntegrante,OpcionAmbito,ResultadoAjuste} from "../core/usecases/comprension";
import type {PistaLocal} from "../core/usecases/entender-cl";
import type {ElementoAplicable} from "../core/usecases/interpretacion";
import {colorPersona,esUuid} from "../core/usecases/personas-reales";
import {ambitoEnHoy} from "../lib/familia/hoy-presentacion";
import {revisionCaptura} from "./capturas-supabase";

export type ConfigComprension={url:string;claveServicio:string;familiaId:string;cuentaId:string;solicitar?:typeof fetch};
type Motivo="conflicto"|"no_disponible"|"datos"|"apodo_es_nombre"|"apodo_en_uso"|"apodo_invalido"|"apodo_repetido"|"conexion";
export class ErrorComprension extends Error {constructor(public readonly motivo:Motivo){super("COMPRENSION_"+motivo);}}
const mensajes:Record<string,Motivo>={CONFLICTO_REVISION:"conflicto",
  REGISTRO_AUSENTE:"no_disponible",SOLO_AUTOR:"no_disponible",OBJETO_CERRADO:"no_disponible",CAPTURA_NO_DISPONIBLE:"no_disponible",CAPTURA_MODIFICADA:"no_disponible",CAPTURA_EN_PROCESO:"no_disponible",CAPTURA_CONFLICTO:"no_disponible",CAPTURA_INVALIDA:"no_disponible",FUERA_DE_FAMILIA:"no_disponible",
  DATOS_INVALIDOS:"datos",PLAN_INVALIDO:"datos",PERSONA_INVALIDA:"datos",AMBITO_INVALIDO:"datos",DESTINATARIO_INVALIDO:"datos",RESPONSABILIDAD_INVALIDA:"datos",SOLO_PROPIOS:"datos",
  APODO_ES_NOMBRE:"apodo_es_nombre",APODO_EN_USO:"apodo_en_uso",APODO_INVALIDO:"apodo_invalido",APODO_REPETIDO:"apodo_repetido"};
function validar(c:ConfigComprension){
  try{if(typeof window!=="undefined"||new URL(c.url).protocol!=="https:"||!c.claveServicio||!esUuid(c.familiaId)||!esUuid(c.cuentaId))throw new Error();}
  catch{throw new ErrorComprension("conexion");}
}
async function pedir(c:ConfigComprension,ruta:string,filtros:Record<string,string>,cuerpo?:Record<string,unknown>):Promise<unknown>{
  validar(c);
  try{
    const u=new URL("/rest/v1/"+ruta,c.url);u.search=new URLSearchParams(filtros).toString();
    const r=await(c.solicitar??fetch)(u,{method:cuerpo===undefined?"GET":"POST",cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000),
      headers:{apikey:c.claveServicio,"Content-Type":"application/json"},body:cuerpo===undefined?undefined:JSON.stringify(cuerpo)});
    if(!r.ok){
      let mensaje:unknown;try{mensaje=(await r.json() as {message?:unknown})?.message;}catch{/* no propagar cuerpos */}
      throw new ErrorComprension(typeof mensaje==="string"&&Object.hasOwn(mensajes,mensaje)?mensajes[mensaje]:"conexion");
    }
    return await r.json();
  }catch(e){throw e instanceof ErrorComprension?e:new ErrorComprension("conexion");}
}
async function filas<T>(c:ConfigComprension,tabla:string,filtros:Record<string,string>):Promise<T[]>{
  const v=await pedir(c,tabla,{...filtros,familia_id:"eq."+c.familiaId});
  if(!Array.isArray(v)||v.some(f=>!f||typeof f!=="object"||f.familia_id!==c.familiaId))throw new ErrorComprension("conexion");
  return v as T[];
}
type Integrante={id:string;cuenta_id:string;color:string;icono:string;cuentas:{nombre:string}|null};
type Persona={id:string;nombre:string;tipo:OpcionPersona["tipo"];color:string;icono:string};
type Ambito={id:string;nombre:string;nombre_base:OpcionAmbito["nombre_base"];exige_plazo:boolean;color:string;icono:string};
type Apodo={persona_a_cargo_id:string|null;integrante_id:string|null;texto:string};
export async function leerContextoComprension(c:ConfigComprension):Promise<ContextoComprension>{
  const integrantes=await filas<Integrante>(c,"integrantes",{select:"id,familia_id,cuenta_id,color,icono,cuentas(nombre)",estado:"eq.activo",order:"creado_en.asc"});
  const autor=integrantes.find(i=>i.cuenta_id===c.cuentaId);
  if(!autor)throw new ErrorComprension("no_disponible");
  const [personas,ambitos,pistas,apodos]=await Promise.all([
    filas<Persona>(c,"personas_a_cargo",{select:"id,familia_id,nombre,tipo,color,icono",archivada_en:"is.null",order:"creado_en.asc"}),
    filas<Ambito>(c,"ambitos",{select:"id,familia_id,nombre,nombre_base,exige_plazo,color,icono",archivada:"eq.false",order:"orden.asc"}),
    filas<PistaLocal>(c,"pistas_ambito",{select:"familia_id,palabra,ambito_id,veces",order:"veces.desc",limit:"500"}),
    filas<Apodo>(c,"apodos",{select:"familia_id,persona_a_cargo_id,integrante_id,texto",limit:"200"})]);
  if(integrantes.some(i=>!esUuid(i.id)||typeof i.cuentas?.nombre!=="string")||personas.some(p=>!esUuid(p.id)||typeof p.nombre!=="string")||ambitos.some(a=>!esUuid(a.id)||typeof a.nombre!=="string"))throw new ErrorComprension("conexion");
  const opcionesIntegrantes:OpcionIntegrante[]=integrantes.map(i=>({id:i.id,nombre:i.cuentas!.nombre,color:/^persona-[1-8]$/.test(i.color)?"var(--"+i.color+")":"var(--persona-1)",icono:i.icono,
    apodos:apodos.filter(a=>a.integrante_id===i.id).map(a=>a.texto),yo:i.cuenta_id===c.cuentaId}));
  return {cuentaId:c.cuentaId,autorId:autor.id,
    hoy:new Intl.DateTimeFormat("en-CA",{timeZone:"America/Santiago",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date()),
    integrantes:opcionesIntegrantes,personas:personas.map(p=>({id:p.id,nombre:p.nombre,tipo:p.tipo,color:colorPersona(p.color,p.tipo),icono:p.icono,apodos:apodos.filter(a=>a.persona_a_cargo_id===p.id).map(a=>a.texto)})),
    ambitos:ambitos.map(a=>{const v=ambitoEnHoy(a);return {id:a.id,nombre:a.nombre,nombre_base:a.nombre_base,exige_plazo:a.exige_plazo,color:v.color,icono:v.icono};}),
    pistas:pistas.map(({palabra,ambito_id,veces})=>({palabra,ambito_id,veces}))};
}
// Lectura exacta del paso 3 de entenderCapturaAccion, siempre dentro del adaptador.
export async function leerCapturaComprension(c:ConfigComprension,capturaId:string,autorId:string){
  if(!esUuid(capturaId)||!esUuid(autorId))throw new ErrorComprension("no_disponible");
  const r=await filas<{id:string;autor_id:string;texto_original:string;estado:string}>(c,"capturas",{select:"id,familia_id,autor_id,texto_original,estado",id:"eq."+capturaId,autor_id:"eq."+autorId});
  if(r.length===0)return null;
  if(r.length!==1||r[0].id!==capturaId||r[0].autor_id!==autorId||typeof r[0].texto_original!=="string"||typeof r[0].estado!=="string")throw new ErrorComprension("conexion");
  return {id:r[0].id,autor_id:r[0].autor_id,texto_original:r[0].texto_original,estado:r[0].estado};
}
const uuidNulo=(v:unknown)=>v===null||esUuid(v);
type Objeto={tarea_id:string|null;responsabilidad_id:string|null;propuesta_id:string|null};
// ejecutor_id solo puede ser quien capturó (0023 lo comprueba de nuevo en la base).
export async function aplicarComprensionLocal(c:ConfigComprension,capturaId:string,plan:readonly (Omit<ElementoAplicable,"ejecutor_id">&{ejecutor_id:string|null})[]):Promise<{estado:"aplicada";objetos:Objeto[]}|{estado:"ya_aplicada"}>{
  if(!esUuid(capturaId))throw new ErrorComprension("datos");
  const p_plan=plan.map(({tipo,titulo,persona_a_cargo_id,ambito_id,plazo_fecha,plazo_hora,recurrencia,dirigida_a_id,ejecutor_id,por_revisar})=>
    ({tipo,titulo,persona_a_cargo_id,ambito_id,plazo_fecha,plazo_hora,recurrencia,dirigida_a_id,ejecutor_id,por_revisar}));
  const r=await pedir(c,"rpc/aplicar_comprension_local",{},{p_familia:c.familiaId,p_cuenta:c.cuentaId,p_captura:capturaId,p_plan}) as {estado?:unknown;objetos?:Objeto[]}|null;
  if(r?.estado==="ya_aplicada")return {estado:"ya_aplicada"};
  if(r?.estado!=="aplicada"||!Array.isArray(r.objetos)||r.objetos.length!==plan.length||r.objetos.some(o=>!o||!uuidNulo(o.tarea_id)||!uuidNulo(o.responsabilidad_id)||!uuidNulo(o.propuesta_id)||(o.tarea_id===null)===(o.responsabilidad_id===null)))throw new ErrorComprension("conexion");
  return {estado:"aplicada",objetos:r.objetos.map(({tarea_id,responsabilidad_id,propuesta_id})=>({tarea_id,responsabilidad_id,propuesta_id}))};
}
export async function ajustarResultado(c:ConfigComprension,d:{tipo:"tarea"|"responsabilidad";id:string;revision:number;datos:Record<string,unknown>;palabras:string[]}):Promise<ResultadoAjuste>{
  const r=await pedir(c,"rpc/ajustar_resultado",{},{p_familia:c.familiaId,p_cuenta:c.cuentaId,p_tipo:d.tipo,p_id:d.id,p_revision:d.revision,p_datos:d.datos,p_palabras:d.palabras}) as ResultadoAjuste|null;
  try{
    if(!r||!esUuid(r.id)||!["tarea","responsabilidad"].includes(r.tipo)||!uuidNulo(r.persona_a_cargo_id)||!uuidNulo(r.ambito_id)||typeof r.por_revisar!=="boolean"||!Array.isArray(r.faltan)||r.faltan.some(x=>!["persona","ambito","fecha"].includes(x))||
      (r.reemplaza!==undefined&&!esUuid(r.reemplaza))||(r.plazo_fecha!==undefined&&r.plazo_fecha!==null&&!/^\d{4}-\d{2}-\d{2}$/.test(r.plazo_fecha))||(r.plazo_hora!==undefined&&r.plazo_hora!==null&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.plazo_hora)))throw new Error();
    return {id:r.id,tipo:r.tipo,revision:revisionCaptura(r.revision),persona_a_cargo_id:r.persona_a_cargo_id,ambito_id:r.ambito_id,por_revisar:r.por_revisar,faltan:r.faltan,
      ...(r.plazo_fecha!==undefined?{plazo_fecha:r.plazo_fecha}:{}),...(r.plazo_hora!==undefined?{plazo_hora:r.plazo_hora}:{}),...(r.reemplaza!==undefined?{reemplaza:r.reemplaza}:{})};
  }catch{throw new ErrorComprension("conexion");}
}
export async function olvidarPistas(c:ConfigComprension):Promise<number>{
  const n=await pedir(c,"rpc/olvidar_pistas",{},{p_familia:c.familiaId,p_cuenta:c.cuentaId});
  if(typeof n!=="number"||!Number.isSafeInteger(n)||n<0)throw new ErrorComprension("conexion");return n;
}
export async function guardarApodos(c:ConfigComprension,d:{personaId:string|null;integranteId:string|null;apodos:string[]}):Promise<string[]>{
  const r=await pedir(c,"rpc/guardar_apodos",{},{p_familia:c.familiaId,p_cuenta:c.cuentaId,p_persona:d.personaId,p_integrante:d.integranteId,p_apodos:d.apodos});
  if(!Array.isArray(r)||r.length>5||r.some(x=>typeof x!=="string"))throw new ErrorComprension("conexion");return r;
}
