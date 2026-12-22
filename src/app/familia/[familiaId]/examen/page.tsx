import {notFound,redirect} from "next/navigation";
import {EncabezadoReal} from "@/components/familia/PantallaReal";
import {ExamenComprension} from "@/components/examen/ExamenComprension";
import {esUuid} from "@/core/usecases/personas-reales";
import {ErrorComprension,leerContextoComprension} from "@/data/comprension-supabase";
import {ErrorExamen,leerExamen,estadoSelloExamen,leerSelloExamen} from "@/data/examen-supabase";
import {cuentaActual} from "@/lib/familia/cuenta";
import {configuracion} from "@/lib/entrada/servidor";
import {examen as t} from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";

import {medirExamen} from "@/core/usecases/medicion-examen";
import {copiasDesarrollo} from "@/lib/examen/anticopia";
import type {SelloVisible} from "@/app/familia/examen-acciones";
export const metadata={title:t.titulo};
// «Hoy» de Chile escrito para personas: «lunes 14 de diciembre».
const diaLargo=(iso:string)=>new Intl.DateTimeFormat("es-CL",{weekday:"long",day:"numeric",month:"long",timeZone:"UTC"}).format(new Date(iso+"T12:00:00Z"));

// V8-8 · Modo examen de comprensión: sin IA y sin crear tareas. Solo para integrantes de la familia.
export default async function Examen({params}:{params:Promise<{familiaId:string}>}){
  const {familiaId}=await params;
  if(!esUuid(familiaId))notFound();
  const cuentaId=await cuentaActual();
  if(!cuentaId)redirect("/entrar");
  const c={...configuracion(),familiaId,cuentaId};
  let ctx,estado;let sello:SelloVisible|null=null;
  try{
 [ctx,estado]=await Promise.all([leerContextoComprension(c),leerExamen(c)]);
 const presente=await estadoSelloExamen(c);
 if(presente){const r=await leerSelloExamen(c),medicion=medirExamen(r.instantanea);sello={huella:r.huella,version_sello:r.version_motor,version_motor:medicion.version_motor,medicion,copiasDesarrollo:copiasDesarrollo(r.instantanea.frases)};}
 }
  catch(e){if(e instanceof ErrorComprension&&e.motivo==="no_disponible"||e instanceof ErrorExamen&&e.motivo==="no_disponible")notFound();throw e;}
  return <section className={s.pila}>
    <EncabezadoReal pantalla="perfil" titulo={t.titulo}/>
    <ExamenComprension familiaId={familiaId} cuentaId={cuentaId} hoy={diaLargo(ctx.hoy)} yoId={ctx.autorId} inicial={estado} sello={sello}
      personas={ctx.personas.map(p=>({id:p.id,nombre:p.nombre}))}
      integrantes={ctx.integrantes.map(i=>({id:i.id,nombre:i.nombre}))}
      ambitos={ctx.ambitos.filter(a=>a.nombre_base!==null).map(a=>({id:a.id,nombre:a.nombre}))}/>
  </section>;
}
