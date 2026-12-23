import {leerPlantillasActivas} from "@/data/gestion-familia-supabase";
import {configuracion} from "@/lib/entrada/servidor";
import {notFound,redirect} from "next/navigation";
import {FueraDeFamilia} from "@/core/domain/familia";
import {SesionInvalida} from "@/core/domain/cuenta";
import {NoEsIntegrante} from "@/core/domain/integrante";
import {esUuid} from "@/core/usecases/personas-reales";
import {ofrecerPlantillas} from "@/core/usecases/plantillas";
import {verFamilia} from "@/core/usecases/familias";
import {almacenFamiliaActual} from "@/lib/familia/servidor";
import {cuentaActual,almacenFamilias} from "@/lib/familia/cuenta";
import {titularSugeridoDeFamilia} from "@/lib/familia/titular-sugerido";
import {PlantillasFamilia} from "@/components/familia/PlantillasFamilia";
import {plantillas as m} from "@/mensajes/es-CL";
export const metadata={title:m.titulo};
export default async function Plantillas({params}:{params:Promise<{familiaId:string}>}){
 const {familiaId}=await params;
 const cuenta=await cuentaActual();if(!cuenta)redirect("/entrar");if(!esUuid(familiaId))notFound();
 let almacen;
 let familia;
 try{almacen=await almacenFamiliaActual(familiaId);familia=await verFamilia(cuenta,familiaId,almacenFamilias());}catch(e){if(e instanceof SesionInvalida)redirect("/entrar");if(e instanceof NoEsIntegrante||e instanceof FueraDeFamilia)notFound();throw e;}
 const [personas,activas,ambitos,sugerido]=await Promise.all([almacen.listar("personas_a_cargo"),leerPlantillasActivas({...configuracion(),familiaId}),almacen.listar("ambitos"),titularSugeridoDeFamilia(cuenta,familiaId)]);
 return <PlantillasFamilia sugerido={sugerido} activas={activas} familiaId={familiaId} autorId={familia.yo.id} integrantes={familia.integrantes.map(i=>({id:i.id,nombre:i.nombre}))}
  personas={personas.filter(p=>p.archivada_en===null).map(p=>({id:p.id,nombre:p.nombre,tipo:p.tipo,color:p.color,
   plantillas:ofrecerPlantillas({tipo:p.tipo,va_al_colegio:p.va_al_colegio,archivada:false}).filter(x=>ambitos.some(a=>!a.archivada&&(a.nombre_base??a.nombre)===x.ambito)).map(x=>({id:x.id,titulo:x.titulo,ambito:x.ambito})),}))}/>;
}
