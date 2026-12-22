"use server";
// V8-8 · Modo examen. Guarda la frase y las respuestas que eligió la persona; no crea tareas ni llama a ninguna IA.
import {esUuid} from "../../core/usecases/personas-reales";
import {validarFraseExamen,type ErrorFrase} from "../../core/usecases/examen";
import {leerContextoComprension} from "../../data/comprension-supabase";
import {borrarFraseExamen,ErrorExamen,guardarFraseExamen,leerExamen,type EstadoExamen,type MotivoExamen} from "../../data/examen-supabase";
import {cuentaActual} from "../../lib/familia/cuenta";
import {configuracion} from "../../lib/entrada/servidor";

import {sellarExamen,leerSelloExamen,retirarExamen,type ConfirmacionesSello} from "../../data/examen-supabase";
import {VERSION_COMPRENSION_LOCAL} from "../../core/usecases/entender-cl";
import {medirExamen} from "../../core/usecases/medicion-examen";
import {copiasDesarrollo} from "../../lib/examen/anticopia";
type Fallo={ok:false;motivo:"sesion"|MotivoExamen|ErrorFrase};
async function preparar(familiaId:string,cuentaEsperada:string){
  if(!esUuid(familiaId))return null;
  const cuentaId=await cuentaActual();
  if(!esUuid(cuentaId)||cuentaId!==cuentaEsperada)return null;
  return {...configuracion(),familiaId,cuentaId};
}
const motivo=(e:unknown):MotivoExamen=>e instanceof ErrorExamen?e.motivo:"conexion";

export async function guardarFraseExamenAccion(familiaId:string,cuentaEsperada:string,dato:unknown):Promise<{ok:true;estado:EstadoExamen}|Fallo>{
  try{
    const c=await preparar(familiaId,cuentaEsperada);if(!c)return {ok:false,motivo:"sesion"};
    const ctx=await leerContextoComprension(c);
    const v=validarFraseExamen(dato,{autorId:ctx.autorId,personas:ctx.personas,integrantes:ctx.integrantes,ambitos:ctx.ambitos});
    if(!v.ok)return {ok:false,motivo:v.error};
    await guardarFraseExamen(c,v.frase);
    return {ok:true,estado:await leerExamen(c)};
  }catch(e){
    // Nunca la frase ni los nombres: solo la categoría.
    const m=motivo(e);if(m==="conexion")console.warn("examen_guardar",m);
    return {ok:false,motivo:m};
  }
}
export async function borrarFraseExamenAccion(familiaId:string,cuentaEsperada:string,id:unknown):Promise<{ok:true;estado:EstadoExamen}|Fallo>{
  try{
    const c=await preparar(familiaId,cuentaEsperada);if(!c)return {ok:false,motivo:"sesion"};
    if(!esUuid(id))return {ok:false,motivo:"datos"};
    await borrarFraseExamen(c,id);
    return {ok:true,estado:await leerExamen(c)};
  }catch(e){return {ok:false,motivo:motivo(e)};}
}

export type SelloVisible={huella:string;version_sello:string;version_motor:string;medicion:import("../../core/usecases/medicion-examen").MedicionExamen;copiasDesarrollo:number};
export async function sellarExamenAccion(familiaId:string,cuentaEsperada:string,confirmaciones:unknown):Promise<{ok:true;sello:SelloVisible}|Fallo>{
 if(!confirmaciones||typeof confirmaciones!=="object"||Array.isArray(confirmaciones)||
 Object.keys(confirmaciones).length!==3||!["acuerdo","sin_ia","voz_sin_corregir"].every(k=>Object.hasOwn(confirmaciones,k)&&(confirmaciones as Record<string,unknown>)[k]===true))return {ok:false,motivo:"confirmar"};
 try{
  const c=await preparar(familiaId,cuentaEsperada);if(!c)return {ok:false,motivo:"sesion"};
  await sellarExamen(c,VERSION_COMPRENSION_LOCAL,confirmaciones as ConfirmacionesSello);
  const r=await leerSelloExamen(c),medicion=medirExamen(r.instantanea),copias=copiasDesarrollo(r.instantanea.frases);
  console.info("examen_sello",JSON.stringify({huella:r.huella,version_motor:medicion.version_motor,frases:medicion.a5.capturas,autores:new Set(r.instantanea.frases.map(f=>f.integrante_id)).size,copiasDesarrollo:copias}));
  return {ok:true,sello:{huella:r.huella,version_sello:r.version_motor,version_motor:medicion.version_motor,medicion,copiasDesarrollo:copias}};
 }catch(e){return {ok:false,motivo:motivo(e)};}
}
export async function retirarExamenAccion(familiaId:string,cuentaEsperada:string):Promise<{ok:true;estado:EstadoExamen}|Fallo>{
 try{
  const c=await preparar(familiaId,cuentaEsperada);if(!c)return {ok:false,motivo:"sesion"};
  const r=await retirarExamen(c);console.info("examen_retirado",JSON.stringify(r));
  return {ok:true,estado:await leerExamen(c)};
 }catch(e){return {ok:false,motivo:motivo(e)};}
}
