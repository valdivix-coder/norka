import {filaAyudas,filaSeguimiento} from "../core/contracts/ayudas";
import type {Ayuda,DatosAyudas} from "../core/usecases/ayudas";
import {ErrorAnticipacion,llamar,type ConexionAnticipacion} from "./anticipacion-supabase";
// Solo servidor. 5.6 y 5.7: funciones de 0040 y 0041. Nunca registra nombres, títulos ni montos.
export async function leerAyudas(c:ConexionAnticipacion):Promise<DatosAyudas>{
 const v=filaAyudas.safeParse(await llamar(c,"leer_ayudas",{}));
 if(!v.success)throw new ErrorAnticipacion("conexion");
 return v.data;
}
export const guardarAyuda=(c:ConexionAnticipacion,a:Ayuda,r:{estado:"aceptada"|"aplazada"|"descartada";mostrarDesde:string;veces:number},antes:number)=>llamar(c,"guardar_ayuda",
 {p_regla:a.regla,p_objeto_tipo:a.objetoTipo,p_objeto_id:a.objetoId,p_anio:a.anio,p_texto:a.texto,p_motivo:a.motivo,p_estado:r.estado,p_mostrar_desde:r.mostrarDesde,p_veces:r.veces,p_veces_antes:antes});
export const completarCumpleanos=(c:ConexionAnticipacion,a:Ayuda,dia:number,mes:number)=>llamar(c,"completar_cumpleanos",{p_objeto_tipo:a.objetoTipo,p_id:a.objetoId,p_dia:dia,p_mes:mes});
/** Tareas abiertas que al cerrarse preguntan por la próxima: id → meses guardados. */
export async function leerSeguimiento(c:ConexionAnticipacion):Promise<Record<string,number|null>>{
 const v=filaSeguimiento.safeParse(await llamar(c,"leer_seguimiento",{}));
 if(!v.success)throw new ErrorAnticipacion("conexion");
 return v.data;
}
export const crearProxima=(c:ConexionAnticipacion,d:{tareaId:string;id:string;fecha:string})=>llamar(c,"crear_proxima",{p_tarea:d.tareaId,p_id:d.id,p_fecha:d.fecha});
