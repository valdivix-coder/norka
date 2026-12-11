import {notFound,redirect} from 'next/navigation';
import {gestionDeFamilia} from '@/lib/familia/gestion';
import {esUuid} from '@/core/usecases/personas-reales';
import {SesionInvalida} from '@/core/domain/cuenta';
import {FueraDeFamilia} from '@/core/domain/familia';
import {NoEsIntegrante} from '@/core/domain/integrante';
import {AmbitosFamilia,ObjetosSinContexto} from '@/components/familia/GestionFamilia';
import {ArchivosFamilia} from '@/components/familia/ArchivosFamilia';
import {EncabezadoReal} from '@/components/familia/PantallaReal';
import {gestionFamilia as m} from '@/mensajes/es-CL';
import e from '@/components/familia/GestionFamilia.module.css';
import s from '@/components/interfaz/interfaz.module.css';
export const metadata={title:m.ajustes};
export default async function Page({params}:{params:Promise<{familiaId:string}>}){
 const {familiaId}=await params;if(!esUuid(familiaId))notFound();let datos;
 try{datos=await gestionDeFamilia(familiaId);}catch(e){if(e instanceof SesionInvalida)redirect('/entrar');if(e instanceof FueraDeFamilia||e instanceof NoEsIntegrante)notFound();throw e;}
 return <section className={`${s.pila} ${e.ajustes}`}><EncabezadoReal pantalla="familia" titulo={m.ajustes}/><AmbitosFamilia familiaId={familiaId} datos={datos}/><ObjetosSinContexto familiaId={familiaId} datos={datos}/><ArchivosFamilia familiaId={familiaId} datos={datos}/></section>;
}
