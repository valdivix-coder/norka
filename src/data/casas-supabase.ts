import {filaCasas,type CambioCasa} from "../core/contracts/casas";
import type {LecturaCasas} from "../core/usecases/casas";
import {ErrorAnticipacion,llamar,type ConexionAnticipacion} from "./anticipacion-supabase";
// Solo servidor. 5.9: funciones de 0042. Nunca registra nombres ni estadías.
export async function leerCasas(c:ConexionAnticipacion):Promise<LecturaCasas>{
 const v=filaCasas.safeParse(await llamar(c,"leer_casas",{}));
 if(!v.success)throw new ErrorAnticipacion("conexion");
 return v.data;
}
export function guardarCambioCasa(c:ConexionAnticipacion,x:CambioCasa):Promise<unknown>{
 switch(x.accion){
  case "casa":return llamar(c,"guardar_casa",{p_id:x.id,p_revision:x.revision,p_nombre:x.nombre});
  case "quitar_casa":return llamar(c,"quitar_casa",{p_id:x.id});
  case "vive":return llamar(c,"elegir_casa",{p_integrante:x.integranteId,p_casa:x.casaId});
  case "estadia":return llamar(c,"guardar_estadia",{p_persona:x.personaId,p_revision:x.revision,p_inicio:x.inicio,p_noches:x.noches});
  case "noches":return llamar(c,"cambiar_noches",{p_id:x.id,p_persona:x.personaId,p_desde:x.desde,p_hasta:x.hasta,p_casa:x.casaId,p_motivo:x.motivo});
  case "quitar_noches":return llamar(c,"quitar_noches",{p_id:x.id});
 }
}
