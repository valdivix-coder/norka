"use server";
import {esquemaCambioFecha} from "../../core/contracts/fechas-familia";
import {esUuid} from "../../core/usecases/personas-reales";
import {fechaFamilia} from "../../core/usecases/recurrencia";
import {ErrorAnticipacion,type MotivoAnticipacion} from "../../data/anticipacion-supabase";
import {guardarCambioFecha,leerFechas} from "../../data/fechas-supabase";
import {configuracion,reloj} from "../../lib/entrada/servidor";
import {cuentaActual} from "../../lib/familia/cuenta";
import {fechasDeFamilia,type FechasEnPantalla} from "../../lib/familia/fechas";

/** 5.5 · Guarda un cambio y devuelve la pantalla como quedó. Con un error, `datos` trae lo que hay ahora, si se pudo leer. */
export async function cambiarFechaAccion(familiaId:string,cuentaEsperada:string,pedido:unknown):Promise<{ok:true;datos:FechasEnPantalla|null}|{ok:false;motivo:MotivoAnticipacion|"sesion";datos:FechasEnPantalla|null}>{
 const cuentaId=await cuentaActual();
 if(!cuentaId||cuentaId!==cuentaEsperada)return {ok:false,motivo:"sesion",datos:null};
 const p=esquemaCambioFecha.safeParse(pedido);
 if(!esUuid(familiaId)||!p.success)return {ok:false,motivo:"datos",datos:null};
 const x=p.data,leer=()=>fechasDeFamilia(familiaId,cuentaId).catch(()=>null);
 try{
  const {url,claveServicio}=configuracion(),c={url,claveServicio,familiaId,cuentaId},hoy=fechaFamilia(reloj.ahoraMs());
  if(x.accion==="propia"&&!x.seRepite&&x.fecha<hoy)throw new ErrorAnticipacion("datos");
  if(x.accion==="escolar"){
   const f=(await leerFechas(c)).anticipacion.fechas.find(y=>y.id===x.id);
   if(!f||x.inicio<hoy||Number(x.inicio.slice(0,4))>Number(hoy.slice(0,4))+1||(f.clave==="vacaciones_de_invierno")!==(x.fin!==null)||(x.fin!==null&&x.fin<x.inicio))throw new ErrorAnticipacion("datos");
  }
  await guardarCambioFecha(c,x);
  return {ok:true,datos:await leer()};
 }catch(e){
  const motivo=e instanceof ErrorAnticipacion?e.motivo:"conexion";
  return {ok:false,motivo,datos:motivo==="cambio"?await leer():null};
 }
}
