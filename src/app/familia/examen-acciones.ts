"use server";
// V8-8 · Modo examen. Guarda la frase y las respuestas que eligió la persona; no crea tareas ni llama a ninguna IA.
import {esUuid} from "../../core/usecases/personas-reales";
import {validarFraseExamen,type ErrorFrase} from "../../core/usecases/examen";
import {leerContextoComprension} from "../../data/comprension-supabase";
import {borrarFraseExamen,ErrorExamen,guardarFraseExamen,leerExamen,type EstadoExamen,type MotivoExamen} from "../../data/examen-supabase";
import {cuentaActual} from "../../lib/familia/cuenta";
import {configuracion} from "../../lib/entrada/servidor";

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
