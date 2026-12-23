import {cache} from "react";
import type {FilaAjustes} from "../../core/contracts/avisos-telefono";
import {leerAjustesAvisos,type ClavesAvisos} from "../../data/avisos-telefono-supabase";
import {configuracion} from "../entrada/servidor";
/** Sin las cuatro variables, los avisos al teléfono no existen: no se ofrecen ni se envían. */
export function clavesAvisos():(ClavesAvisos&{secreto:string})|null{
 const {AVISOS_VAPID_PUBLICA:publica,AVISOS_VAPID_PRIVADA:privada,AVISOS_CONTACTO:contacto,AVISOS_SECRETO:secreto}=process.env;
 return publica&&privada&&contacto&&secreto&&secreto.length>=32?{publica,privada,contacto,secreto}:null;
}
/** Una vez por solicitud. Nulo si la función está apagada o no se pudo leer: la app sigue igual. */
export const ajustesAvisos=cache(async(familiaId:string,cuentaId:string):Promise<{publica:string;ajustes:FilaAjustes}|null>=>{
 const claves=clavesAvisos();
 if(!claves)return null;
 try{const {url,claveServicio}=configuracion();return {publica:claves.publica,ajustes:await leerAjustesAvisos({url,claveServicio,familiaId,cuentaId})};}catch{return null;}
});
