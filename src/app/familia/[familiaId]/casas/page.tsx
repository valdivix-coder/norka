import {notFound,redirect} from "next/navigation";
import {CasasFamilia} from "@/components/familia/CasasFamilia";
import {EncabezadoReal} from "@/components/familia/PantallaReal";
import {esUuid} from "@/core/usecases/personas-reales";
import {casasDeFamilia} from "@/lib/familia/casas";
import {cuentaActual} from "@/lib/familia/cuenta";
import {casas as m} from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
export const metadata={title:m.titulo};
export default async function Page({params}:{params:Promise<{familiaId:string}>}){
 const {familiaId}=await params;
 const cuenta=await cuentaActual();if(!cuenta)redirect("/entrar");if(!esUuid(familiaId))notFound();
 const datos=await casasDeFamilia(familiaId,cuenta);
 return <section className={s.pila}><EncabezadoReal pantalla="familia" titulo={m.titulo}/><CasasFamilia familiaId={familiaId} inicial={datos}/></section>;
}
