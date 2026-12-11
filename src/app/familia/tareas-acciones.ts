"use server";
import { esUuid } from "@/core/usecases/personas-reales";
import { esquemaPedidoCambio } from "@/core/contracts/cambio-tarea";
import { cuentaActual } from "@/lib/familia/cuenta";
import { configuracion } from "@/lib/entrada/servidor";
import { cambiarTarea, ErrorCambioTarea, type MotivoCambio } from "@/data/tareas-supabase";
import type { TareaHoy } from "@/core/usecases/cambiar-tarea";

export type ResultadoCambio={ok:true;tarea:TareaHoy}|{ok:false;motivo:MotivoCambio|"sesion"};
/** 3.5: un cambio de tarea desde Hoy. La cuenta sale de la cookie de sesión; la base comprueba que integre la familia. */
export async function cambiarTareaAccion(familiaId:string,cuentaEsperada:string,pedido:unknown):Promise<ResultadoCambio>{
  try{
    const dato=esquemaPedidoCambio.safeParse(pedido);
    if(!esUuid(familiaId)||!dato.success)return {ok:false,motivo:"datos"};
    const cuentaId=await cuentaActual();
    if(!cuentaId||cuentaId!==cuentaEsperada)return {ok:false,motivo:"sesion"};
    return {ok:true,tarea:await cambiarTarea({...configuracion(),familiaId,cuentaId},dato.data)};
  }catch(error){
    const motivo=error instanceof ErrorCambioTarea?error.motivo:"conexion";
    // Solo categorías técnicas: no registrar títulos, identificadores ni cuerpo de respuesta.
    console.warn("tarea_cambio",motivo);
    return {ok:false,motivo};
  }
}
