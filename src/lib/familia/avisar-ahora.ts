import {after} from "next/server";
import {procesarAvisosTelefono} from "../../data/avisos-telefono-supabase";
import {avisosTelefono} from "../../mensajes/es-CL";
import {configuracion} from "../entrada/servidor";
import {clavesAvisos} from "./avisos-telefono";

/**
 * 4.3 · Envía los avisos de esta familia apenas se guardó algo para otra persona, sin esperar el proceso de cada minuto.
 * Ocurre después de responder, así que no demora a quien tocó. Si falla o coincide con el proceso, este lo retoma: la reserva evita repetir.
 */
export function avisarAhora(familiaId:string):void{
 const claves=clavesAvisos();
 if(!claves)return;
 after(async()=>{
  try{const {url,claveServicio}=configuracion();await procesarAvisosTelefono({url,claveServicio},Date.now(),claves,avisosTelefono,undefined,familiaId);}
  catch{/* lo envía el proceso de cada minuto */}
 });
}
