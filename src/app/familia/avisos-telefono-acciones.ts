"use server";
import {cookies} from "next/headers";
import {esquemaCambiosAvisos,esquemaSuscripcion,type FilaAjustes} from "../../core/contracts/avisos-telefono";
import {esUuid} from "../../core/usecases/personas-reales";
import {guardarAjustesAvisos,guardarSuscripcion,quitarSuscripcion} from "../../data/avisos-telefono-supabase";
import {COOKIE_SESION} from "../../lib/entrada/cookies";
import {hashToken} from "../../lib/entrada/pkce";
import {configuracion} from "../../lib/entrada/servidor";
import {clavesAvisos} from "../../lib/familia/avisos-telefono";
import {cuentaActual} from "../../lib/familia/cuenta";

// 4.3 · La cuenta y la sesión salen de la cookie. El teléfono queda atado a esa sesión.
async function conexion(familiaId:string,cuentaEsperada:string){
 const cuentaId=await cuentaActual();
 if(!cuentaId||cuentaId!==cuentaEsperada||!esUuid(familiaId)||!clavesAvisos())return null;
 const {url,claveServicio}=configuracion();
 return {url,claveServicio,familiaId,cuentaId};
}
export async function activarTelefonoAccion(familiaId:string,cuentaEsperada:string,pedido:unknown):Promise<boolean>{
 const d=esquemaSuscripcion.safeParse(pedido),token=(await cookies()).get(COOKIE_SESION)?.value;
 if(!d.success||!token)return false;
 try{const c=await conexion(familiaId,cuentaEsperada);if(!c)return false;await guardarSuscripcion(c,await hashToken(token),d.data);return true;}catch{return false;}
}
export async function desactivarTelefonoAccion(familiaId:string,cuentaEsperada:string,endpoint:unknown):Promise<boolean>{
 if(typeof endpoint!=="string"||endpoint.length>2048)return false;
 try{const c=await conexion(familiaId,cuentaEsperada);if(!c)return false;await quitarSuscripcion(c,endpoint);return true;}catch{return false;}
}
export async function guardarAjustesAvisosAccion(familiaId:string,cuentaEsperada:string,pedido:unknown):Promise<FilaAjustes|null>{
 const d=esquemaCambiosAvisos.safeParse(pedido);
 if(!d.success)return null;
 try{const c=await conexion(familiaId,cuentaEsperada);return c&&await guardarAjustesAvisos(c,d.data);}catch{return null;}
}
