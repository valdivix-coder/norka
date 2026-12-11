import {ErrorActivacionPlantilla,erroresActivacionPlantilla,type AlmacenPlantillas,type ResultadoActivacionPlantilla} from "../core/ports/plantillas";
import {esUuid} from "../core/usecases/personas-reales";
// Solo servidor: las pertenencias se comprueban en la acción y de nuevo en el RPC atómico.
export function crearAlmacenPlantillas({url,claveServicio,familiaId,cuentaId,solicitar=fetch}:{
 url:string;claveServicio:string;familiaId:string;cuentaId:string;solicitar?:typeof fetch;
}):AlmacenPlantillas{
 if(typeof window!=="undefined")throw new Error("SOLO_SERVIDOR");
 if(new URL(url).protocol!=="https:"||!claveServicio||!esUuid(familiaId)||!esUuid(cuentaId))throw new Error("CONFIGURACION_INVALIDA");
 return {async activar(d){
  let r:Response;
  try{r=await solicitar(new URL("/rest/v1/rpc/activar_plantilla",url),{
   method:"POST",cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000),
   headers:{apikey:claveServicio,"Content-Type":"application/json"},
   body:JSON.stringify({p_familia:familiaId,p_cuenta:cuentaId,p_responsabilidad:d.responsabilidadId,p_persona:d.personaId,
    p_plantilla:d.plantilla,p_ambito:d.ambito,p_titulo:d.titulo,p_recurrencia:d.recurrencia,p_minutos:d.minutos_estimados,
    p_seguimiento:d.seguimiento_meses,p_modo:d.modo,p_para:d.paraId}),
  });}catch{throw new ErrorActivacionPlantilla("NO_GUARDADA");}
  if(!r.ok){
   let mensaje:unknown;
   try{mensaje=(await r.json() as {message?:unknown}).message;}catch{/* Nunca propagar el cuerpo de PostgREST. */}
   throw new ErrorActivacionPlantilla(erroresActivacionPlantilla.find(c=>c===mensaje)??"NO_GUARDADA");
  }
  let v:unknown;
  try{v=await r.json();}catch{throw new ErrorActivacionPlantilla("RESPUESTA_INVALIDA");}
  if(!v||typeof v!=="object")throw new ErrorActivacionPlantilla("RESPUESTA_INVALIDA");
  const x=v as Record<string,unknown>;
  if((x.estado!=="activada"&&x.estado!=="duplicada")||!esUuid(x.responsabilidad_id)||
   !(x.titular_id===null||esUuid(x.titular_id))||!(x.propuesta_id===null||esUuid(x.propuesta_id))||
   (x.estado==="activada"&&x.responsabilidad_id!==d.responsabilidadId)||
   (x.estado==="duplicada"&&x.propuesta_id!==null))throw new ErrorActivacionPlantilla("RESPUESTA_INVALIDA");
  return {estado:x.estado,responsabilidad_id:x.responsabilidad_id,titular_id:x.titular_id,propuesta_id:x.propuesta_id} as ResultadoActivacionPlantilla;
 }};
}
