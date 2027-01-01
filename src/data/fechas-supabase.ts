import type {CambioFecha} from "../core/contracts/fechas-familia";
import {filaFechas} from "../core/contracts/fechas-familia";
import type {LecturaFechas} from "../core/usecases/fechas-familia";
import {ErrorAnticipacion,guardarFechaEscolar,llamar,type ConexionAnticipacion} from "./anticipacion-supabase";
// Solo servidor. 5.5: funciones de 0039. Nunca registra nombres ni títulos.
export async function leerFechas(c:ConexionAnticipacion):Promise<LecturaFechas>{
 const v=filaFechas.safeParse(await llamar(c,"leer_fechas_clave",{}));
 if(!v.success)throw new ErrorAnticipacion("conexion");
 return v.data;
}
export function guardarCambioFecha(c:ConexionAnticipacion,x:CambioFecha):Promise<unknown>{
 switch(x.accion){
  case "activar":return llamar(c,"activar_fecha_clave",{p_fecha_clave:x.id,p_activa:x.activa});
  case "quitar":return llamar(c,"quitar_fecha_propia",{p_fecha_clave:x.id});
  case "escolar":return guardarFechaEscolar(c,{fechaClaveId:x.id,revision:x.revision,inicio:x.inicio,fin:x.fin});
  case "propia":return llamar(c,"guardar_fecha_propia",{p_fecha_clave:x.id,p_revision:x.revision,p_titulo:x.titulo,p_como:x.como,
   p_regla:x.seRepite?{tipo:"fija",dia:Number(x.fecha.slice(8)),mes:Number(x.fecha.slice(5,7))}:{tipo:"ingresada"},p_inicio:x.seRepite?null:x.fecha});
  case "plan":return llamar(c,"guardar_guion",{p_guion:x.planId,p_revision:x.revision,p_pasos:x.pasos.map(p=>({id:p.id,titulo:p.titulo,dias_antes:p.diasAntes,ambito_id:p.ambitoId}))});
 }
}
