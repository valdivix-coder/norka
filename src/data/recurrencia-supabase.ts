import {esUuid} from "../core/usecases/personas-reales";
// Solo servidor. Llama al generador idempotente de 0011 para UNA familia (tras activar una plantilla).
// El proceso diario de pg_cron usa la misma función para todas las familias.
export async function generarTareasRecurrentes({url,claveServicio,familiaId,hoy,solicitar=fetch}:{
 url:string;claveServicio:string;familiaId:string;hoy:string;solicitar?:typeof fetch;
}):Promise<number>{
 if(typeof window!=="undefined")throw new Error("SOLO_SERVIDOR");
 if(new URL(url).protocol!=="https:"||!claveServicio||!esUuid(familiaId)||!/^\d{4}-\d{2}-\d{2}$/.test(hoy))throw new Error("CONFIGURACION_INVALIDA");
 const r=await solicitar(new URL("/rest/v1/rpc/generar_tareas_recurrentes",url),{
  method:"POST",cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000),
  headers:{apikey:claveServicio,"Content-Type":"application/json"},
  body:JSON.stringify({p_hoy:hoy,p_familia:familiaId}),
 });
 if(!r.ok)throw new Error("GENERACION_FALLIDA");
 const v=await r.json() as {creadas?:unknown};
 if(typeof v?.creadas!=="number"||!Number.isInteger(v.creadas)||v.creadas<0)throw new Error("RESPUESTA_INVALIDA");
 return v.creadas;
}
