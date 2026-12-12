"use server";
import {cambiosResultados,type CambiosResultados} from "../../core/contracts/resultados-interpretados";
import {gestionarResultadosInterpretados} from "../../data/resultados-interpretados-supabase";
import {ErrorEdicionCaptura} from "../../data/capturas-supabase";
import {esUuid} from "../../core/usecases/personas-reales";
import {entenderLocal} from "../../core/usecases/entender-cl";
import {aplicarAjustesPrevios,contextoLocal,fichasDesdeObjetos,type AjustePrevio,type FichaEntendida,type ResultadoAjuste} from "../../core/usecases/comprension";
import {ErrorComprension,leerContextoComprension,leerCapturaComprension,aplicarComprensionLocal,ajustarResultado,olvidarPistas} from "../../data/comprension-supabase";
import {cuentaActual} from "../../lib/familia/cuenta";
import {configuracion} from "../../lib/entrada/servidor";

const objeto=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==="object"&&!Array.isArray(v);
function entradaEntender(d:unknown):d is {capturaId:string;titulosVistos:string[];ajustes:AjustePrevio[]}{
  if(!objeto(d)||!esUuid(d.capturaId)||!Array.isArray(d.titulosVistos)||d.titulosVistos.length>10||d.titulosVistos.some(t=>typeof t!=="string"||t.length>200)||!Array.isArray(d.ajustes)||d.ajustes.length>20)return false;
  return d.ajustes.every(a=>objeto(a)&&Object.keys(a).length===3&&["indice","campo","valor"].every(k=>Object.hasOwn(a,k))&&
    Number.isInteger(a.indice)&&Number(a.indice)>=0&&Number(a.indice)<=9&&typeof a.campo==="string"&&["persona_a_cargo_id","ambito_id","plazo_fecha","plazo_hora"].includes(a.campo)&&
    (a.valor===null||typeof a.valor==="string"&&a.valor.length<=40));
}
export async function entenderCapturaAccion(familiaId:string,cuentaEsperada:string,dato:{capturaId:string;titulosVistos:string[];ajustes:AjustePrevio[]}):Promise<{ok:true;estado:"aplicada";fichas:FichaEntendida[]}|{ok:true;estado:"sin_cambios"}|{ok:false;motivo:"sesion"|"no_disponible"|"conexion"}>{
  try{
    if(!esUuid(familiaId)||!entradaEntender(dato))return {ok:false,motivo:"no_disponible"};
    const cuentaId=await cuentaActual();if(!esUuid(cuentaId)||cuentaId!==cuentaEsperada)return {ok:false,motivo:"sesion"};
    if(process.env.COMPRENSION_LOCAL==="0")return {ok:true,estado:"sin_cambios"};
    const c={...configuracion(),familiaId,cuentaId},ctx=await leerContextoComprension(c);
    const captura=await leerCapturaComprension(c,dato.capturaId,ctx.autorId);
    if(!captura)return {ok:false,motivo:"no_disponible"};
    if(captura.estado==="interpretada")return {ok:true,estado:"sin_cambios"};
    const plan=aplicarAjustesPrevios(entenderLocal(contextoLocal(ctx,captura.texto_original)).elementos,dato.ajustes,ctx,dato.titulosVistos);
    try{
      const r=await aplicarComprensionLocal(c,dato.capturaId,plan);
      return r.estado==="ya_aplicada"?{ok:true,estado:"sin_cambios"}:{ok:true,estado:"aplicada",fichas:fichasDesdeObjetos(dato.capturaId,plan,r.objetos)};
    }catch(e){if(e instanceof ErrorComprension&&e.motivo==="no_disponible")return {ok:true,estado:"sin_cambios"};throw e;}
  }catch(e){
    const motivo=e instanceof ErrorComprension&&e.motivo==="no_disponible"?"no_disponible":"conexion";
    console.warn("comprension_entender",motivo);return {ok:false,motivo};
  }
}
function entradaAjuste(d:unknown):d is {tipo:"tarea"|"responsabilidad";id:string;revision:number;datos:Record<string,unknown>;palabras:string[]}{
  if(!objeto(d)||!esUuid(d.id)||!Number.isSafeInteger(d.revision)||Number(d.revision)<0||(d.tipo!=="tarea"&&d.tipo!=="responsabilidad")||!objeto(d.datos)||!Array.isArray(d.palabras)||d.palabras.length>6||d.palabras.some(p=>typeof p!=="string"||!/^[a-z0-9]{4,24}$/.test(p)))return false;
  const campos=d.tipo==="tarea"?["persona_a_cargo_id","ambito_id","plazo_fecha","plazo_hora","recurrencia"]:["persona_a_cargo_id","ambito_id"];
  return Object.keys(d.datos).length>0&&Object.keys(d.datos).every(k=>campos.includes(k));
}
export async function ajustarResultadoAccion(familiaId:string,cuentaEsperada:string,dato:{tipo:"tarea"|"responsabilidad";id:string;revision:number;datos:Record<string,unknown>;palabras:string[]}):Promise<{ok:true;resultado:ResultadoAjuste;aprendido:boolean}|{ok:false;motivo:"sesion"|"conflicto"|"no_disponible"|"datos"|"conexion"}>{
  try{
    if(!esUuid(familiaId)||!entradaAjuste(dato))return {ok:false,motivo:"datos"};
    const cuentaId=await cuentaActual();if(!esUuid(cuentaId)||cuentaId!==cuentaEsperada)return {ok:false,motivo:"sesion"};
    const resultado=await ajustarResultado({...configuracion(),familiaId,cuentaId},dato);
    return {ok:true,resultado,aprendido:Object.hasOwn(dato.datos,"ambito_id")&&dato.palabras.length>0};
  }catch(e){
    const m=e instanceof ErrorComprension?e.motivo:"conexion";
    const motivo=m.startsWith("apodo_")?"datos":m as "conflicto"|"no_disponible"|"datos"|"conexion";
    console.warn("comprension_ajuste",motivo);return {ok:false,motivo};
  }
}
export async function olvidarPistasAccion(familiaId:string,cuentaEsperada:string):Promise<{ok:true;borradas:number}|{ok:false;motivo:"sesion"|"conexion"}>{
  try{
    if(!esUuid(familiaId))return {ok:false,motivo:"conexion"};
    const cuentaId=await cuentaActual();if(!esUuid(cuentaId)||cuentaId!==cuentaEsperada)return {ok:false,motivo:"sesion"};
    return {ok:true,borradas:await olvidarPistas({...configuracion(),familiaId,cuentaId})};
  }catch{return {ok:false,motivo:"conexion"};}
}

async function gestionarEntendidas(familiaId:string,cuentaEsperada:string,entrada:unknown){
  try{
    if(!esUuid(familiaId))return {ok:false as const,motivo:"datos" as const};
    const cuentaId=await cuentaActual();if(!esUuid(cuentaId)||cuentaId!==cuentaEsperada)return {ok:false as const,motivo:"sesion" as const};
    const d=cambiosResultados.safeParse(entrada);if(!d.success)return {ok:false as const,motivo:"datos" as const};
    const resultado=await gestionarResultadosInterpretados({...configuracion(),familiaId,cuentaId},d.data);
    return {ok:true as const,resultado};
  }catch(e){return {ok:false as const,motivo:e instanceof ErrorEdicionCaptura&&e.motivo==="conflicto"?"conflicto" as const:"conexion" as const};}
}
export async function deshacerEntendidasAccion(familiaId:string,cuentaEsperada:string,dato:{capturaId:string;cambios:CambiosResultados["cambios"]}){
  return gestionarEntendidas(familiaId,cuentaEsperada,{capturaId:dato?.capturaId,deshacer:true,cambios:dato?.cambios});
}
export async function editarEntendidaAccion(familiaId:string,cuentaEsperada:string,dato:{capturaId:string;cambio:CambiosResultados["cambios"][number]}){
  return gestionarEntendidas(familiaId,cuentaEsperada,{capturaId:dato?.capturaId,deshacer:false,cambios:[dato?.cambio]});
}
