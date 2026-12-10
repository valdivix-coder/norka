"use server";
import {redirect} from "next/navigation";
import {esquemaActivarPlantilla} from "../../core/contracts/plantilla";
import {prepararActivacion,ErrorPlantilla} from "../../core/usecases/plantillas";
import {esUuid} from "../../core/usecases/personas-reales";
import {verFamilia} from "../../core/usecases/familias";
import {FueraDeFamilia,RegistroAusente} from "../../core/domain/familia";
import {NoEsIntegrante} from "../../core/domain/integrante";
import {SesionInvalida} from "../../core/domain/cuenta";
import {ErrorActivacionPlantilla,type CodigoErrorActivacionPlantilla} from "../../core/ports/plantillas";
import {cuentaActual,almacenFamilias} from "../../lib/familia/cuenta";
import {almacenFamiliaActual} from "../../lib/familia/servidor";
import {configuracion,reloj} from "../../lib/entrada/servidor";
import {crearAlmacenPlantillas} from "../../data/plantillas-supabase";
import {generarTareasRecurrentes} from "../../data/recurrencia-supabase";
import {programarRecordatorios} from "../../data/recordatorios-supabase";
import {clasificarRecurrencia,fechaFamilia} from "../../core/usecases/recurrencia";

export async function activarPlantillaAccion(entrada:unknown){
 const cuentaId=await cuentaActual();
 // SESION_INVALIDA: redirect queda fuera del catch para conservar el control de Next.
 if(!cuentaId)redirect("/entrar");
 try{
  const validada=esquemaActivarPlantilla.safeParse(entrada);
  if(!validada.success)return {estado:"error" as const,codigo:"DATOS_INVALIDOS" as const};
  const d=validada.data;
  if(!esUuid(d.familiaId)||!esUuid(d.personaId)||!esUuid(d.responsabilidadId))throw new ErrorActivacionPlantilla("DATOS_INVALIDOS");
  // El cerrojo de sesión se obtiene ANTES de leer persona, integrantes o catálogo.
  const almacen=await almacenFamiliaActual(d.familiaId);
  const {yo,integrantes}=await verFamilia(cuentaId,d.familiaId,almacenFamilias());
  const persona=await almacen.obtener("personas_a_cargo",d.personaId);
  if(persona.familia_id!==d.familiaId||persona.archivada_en!==null)throw new ErrorActivacionPlantilla("PERSONA_INVALIDA");
  const valores=prepararActivacion(d.plantillaId,{tipo:persona.tipo,va_al_colegio:persona.va_al_colegio,archivada:false},
   {integrantesActivos:integrantes.map(i=>i.id),autorId:yo.id,modo:d.modo,paraId:d.paraId});
  const resultado=await crearAlmacenPlantillas({...configuracion(),familiaId:d.familiaId,cuentaId}).activar({
   responsabilidadId:d.responsabilidadId,personaId:d.personaId,plantilla:valores.plantilla,titulo:valores.titulo,
   ambito:valores.ambito,recurrencia:valores.recurrencia,minutos_estimados:valores.minutos_estimados,
   seguimiento_meses:valores.seguimiento_meses,modo:valores.titularId===yo.id?"yo":valores.propuestaPara?"otro":"sin_titular",
   paraId:valores.propuestaPara,
  });
  // 3.2: una recurrencia completa genera sus 14 días al activarse. Es idempotente y no bloquea:
  // si falla, la activación ya quedó guardada y el proceso diario de las 06:00 completa la ventana.
  if(resultado.estado==="activada"&&clasificarRecurrencia(valores.recurrencia).estado==="completa"){
   try{
    const ahora=reloj.ahoraMs();
    await generarTareasRecurrentes({...configuracion(),familiaId:d.familiaId,hoy:fechaFamilia(ahora)});
    // 3.3: sus recordatorios por defecto quedan programados en el mismo momento.
    await programarRecordatorios({...configuracion(),familiaId:d.familiaId,ahora:new Date(ahora).toISOString()});
   }catch{/* El proceso diario lo repone. */}
  }
  return resultado;
 }catch(error){
  if(error instanceof SesionInvalida)redirect("/entrar");
  const codigo:CodigoErrorActivacionPlantilla=error instanceof ErrorActivacionPlantilla||error instanceof ErrorPlantilla?error.codigo
   :error instanceof NoEsIntegrante||error instanceof FueraDeFamilia?"FUERA_DE_FAMILIA"
   :error instanceof RegistroAusente?"PERSONA_INVALIDA":"NO_GUARDADA";
  return {estado:"error" as const,codigo};
 }
}
