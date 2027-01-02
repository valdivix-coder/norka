"use server";
import {esquemaCambioCasa} from "../../core/contracts/casas";
import type {CasasEnPantalla} from "../../core/usecases/casas";
import {esUuid} from "../../core/usecases/personas-reales";
import {ErrorAnticipacion,type MotivoAnticipacion} from "../../data/anticipacion-supabase";
import {guardarCambioCasa} from "../../data/casas-supabase";
import {configuracion} from "../../lib/entrada/servidor";
import {casasDeFamilia} from "../../lib/familia/casas";
import {cuentaActual} from "../../lib/familia/cuenta";

/** 5.9 · Guarda un cambio y devuelve la pantalla como quedó. Con un error, `datos` trae lo que hay ahora, si se pudo leer. */
export async function cambiarCasaAccion(familiaId:string,cuentaEsperada:string,pedido:unknown):Promise<{ok:true;datos:CasasEnPantalla|null}|{ok:false;motivo:MotivoAnticipacion|"sesion";datos:CasasEnPantalla|null}>{
 const cuentaId=await cuentaActual();
 if(!cuentaId||cuentaId!==cuentaEsperada)return {ok:false,motivo:"sesion",datos:null};
 const p=esquemaCambioCasa.safeParse(pedido);
 if(!esUuid(familiaId)||!p.success)return {ok:false,motivo:"datos",datos:null};
 const leer=()=>casasDeFamilia(familiaId,cuentaId).catch(()=>null);
 try{
  const {url,claveServicio}=configuracion();
  await guardarCambioCasa({url,claveServicio,familiaId,cuentaId},p.data);
  return {ok:true,datos:await leer()};
 }catch(e){
  const motivo=e instanceof ErrorAnticipacion?e.motivo:"conexion";
  return {ok:false,motivo,datos:motivo==="cambio"?await leer():null};
 }
}
