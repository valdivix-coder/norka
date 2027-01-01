"use server";
import {esquemaAccionAvisos,esquemaResponderPropuesta} from "../../core/contracts/propuestas";
import {esUuid} from "../../core/usecases/personas-reales";
import type {Bandeja,EstadoPropuesta} from "../../core/usecases/propuestas";
import {ErrorPropuesta,leerAvisos,marcarAvisos,responderPropuesta,type MotivoPropuesta} from "../../data/propuestas-supabase";
import {avisarAhora} from "../../lib/familia/avisar-ahora";
import {cuentaActual} from "../../lib/familia/cuenta";
import {configuracion} from "../../lib/entrada/servidor";

// 4.2 · La cuenta sale de la sesión; la base comprueba que sea integrante y dueña del aviso o de la propuesta.
type Falla={ok:false;motivo:MotivoPropuesta|"sesion"};
async function con<T>(familiaId:string,cuentaEsperada:string,hacer:(c:{url:string;claveServicio:string;familiaId:string;cuentaId:string})=>Promise<T>):Promise<{ok:true;valor:T}|Falla>{
 const cuentaId=await cuentaActual();
 if(!cuentaId||cuentaId!==cuentaEsperada)return {ok:false,motivo:"sesion"};
 if(!esUuid(familiaId))return {ok:false,motivo:"datos"};
 try{const {url,claveServicio}=configuracion();return {ok:true,valor:await hacer({url,claveServicio,familiaId,cuentaId})};}
 catch(e){return {ok:false,motivo:e instanceof ErrorPropuesta?e.motivo:"conexion"};}
}
export async function leerAvisosAccion(familiaId:string,cuentaEsperada:string):Promise<{ok:true;valor:Bandeja}|Falla>{
 return con(familiaId,cuentaEsperada,leerAvisos);
}
export async function marcarAvisosAccion(familiaId:string,cuentaEsperada:string,pedido:unknown):Promise<{ok:true;valor:number}|Falla>{
 const d=esquemaAccionAvisos.safeParse(pedido);
 return d.success?con(familiaId,cuentaEsperada,c=>marcarAvisos(c,d.data)):{ok:false,motivo:"datos"};
}
export async function responderPropuestaAccion(familiaId:string,cuentaEsperada:string,pedido:unknown):Promise<{ok:true;valor:{estado:EstadoPropuesta;revision:number}}|Falla>{
 const d=esquemaResponderPropuesta.safeParse(pedido);
 if(!d.success)return {ok:false,motivo:"datos"};
 const r=await con(familiaId,cuentaEsperada,c=>responderPropuesta(c,d.data));
 if(r.ok)avisarAhora(familiaId);
 return r;
}
