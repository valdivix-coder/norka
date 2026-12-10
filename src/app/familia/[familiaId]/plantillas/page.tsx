import {notFound,redirect} from "next/navigation";
import {NoEsIntegrante} from "@/core/domain/integrante";
import {esUuid} from "@/core/usecases/personas-reales";
import {ofrecerPlantillas} from "@/core/usecases/plantillas";
import {verFamilia} from "@/core/usecases/familias";
import {almacenFamiliaActual} from "@/lib/familia/servidor";
import {cuentaActual,almacenFamilias} from "@/lib/familia/cuenta";
import {PlantillasFamilia} from "@/components/familia/PlantillasFamilia";
import {plantillas as m} from "@/mensajes/es-CL";
export const metadata={title:m.titulo};
export default async function Plantillas({params}:{params:Promise<{familiaId:string}>}){
 const {familiaId}=await params;
 const cuenta=await cuentaActual();if(!cuenta)redirect("/entrar");if(!esUuid(familiaId))notFound();
 const almacen=await almacenFamiliaActual(familiaId);
 let familia;
 try{familia=await verFamilia(cuenta,familiaId,almacenFamilias());}catch(e){if(e instanceof NoEsIntegrante)notFound();throw e;}
 const personas=await almacen.listar("personas_a_cargo");
 return <PlantillasFamilia familiaId={familiaId} autorId={familia.yo.id} integrantes={familia.integrantes.map(i=>({id:i.id,nombre:i.nombre}))}
  personas={personas.filter(p=>p.archivada_en===null).map(p=>({id:p.id,nombre:p.nombre,tipo:p.tipo,color:p.color,
   plantillas:ofrecerPlantillas({tipo:p.tipo,va_al_colegio:p.va_al_colegio,archivada:false}).map(x=>({id:x.id,titulo:x.titulo,ambito:x.ambito})),}))}/>;
}
