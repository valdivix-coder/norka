import { validarCaptura, type CapturaGuardada, type EntradaCaptura } from "../domain/captura";
import type { AlmacenCaptura, ColaCapturas } from "../ports/captura";
import { fechaValida } from "./cambiar-tarea";
/** Día civil de Santiago, con la misma línea que usa el servidor. */
export const diaCaptura=(ahora:Date=new Date())=>new Intl.DateTimeFormat("en-CA",{timeZone:"America/Santiago",year:"numeric",month:"2-digit",day:"2-digit"}).format(ahora);
export const DIAS_CAPTURA=7;
/**
 * Si hay un día confiable desde el cual contar «hoy» y «mañana» al entender una captura.
 * Sin dato (undefined) manda el día del servidor. null, mal formado, futuro o de más de 7 días: no se adivina y queda «Por revisar».
 */
export function diaConfiable(capturadaEl:unknown,hoy:string):boolean{
  if(capturadaEl===undefined)return true;
  if(!fechaValida(capturadaEl))return false;
  const dias=(Date.parse(hoy+"T00:00:00Z")-Date.parse(capturadaEl+"T00:00:00Z"))/86400000;
  return dias>=0&&dias<=DIAS_CAPTURA;
}
export async function guardarCaptura(dato:unknown, almacen:AlmacenCaptura):Promise<CapturaGuardada> {
  return almacen.guardar(validarCaptura(dato));
}
export async function sincronizarCapturas(cola:ColaCapturas,cuentaId:string,familiaId:string,almacen:AlmacenCaptura,maximo=Infinity) {
  let enviadas=0;
  let ultima:{entrada:EntradaCaptura;guardada:CapturaGuardada}|null=null;
  const guardadas:{entrada:EntradaCaptura;guardada:CapturaGuardada}[]=[];
  const pendientes=await cola.listar(cuentaId,familiaId);
  for(const p of pendientes){
    if(p.cuentaId!==cuentaId || p.familiaId!==familiaId) continue;
    if(enviadas>=maximo) break;
    try { const guardada=await guardarCaptura(p,almacen); await cola.quitar(p); enviadas++; ultima={entrada:{id:p.id,texto:p.texto,origen:p.origen,...(p.capturadaEl===undefined?{}:{capturadaEl:p.capturadaEl})},guardada}; guardadas.push(ultima); }
    catch { break; } // conservar toda entrada cuyo guardado no fue confirmado
  }
  return {enviadas,ultima,pendientes:(await cola.listar(cuentaId,familiaId)).length,guardadas};
}
