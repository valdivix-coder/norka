import {notFound,redirect} from "next/navigation";
import {FechasClave} from "@/components/familia/FechasClave";
import {EncabezadoReal} from "@/components/familia/PantallaReal";
import {esUuid} from "@/core/usecases/personas-reales";
import {cuentaActual} from "@/lib/familia/cuenta";
import {fechasDeFamilia} from "@/lib/familia/fechas";
import {fechasClave as m} from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
export const metadata={title:m.titulo};
export default async function Page({params,searchParams}:{params:Promise<{familiaId:string}>;searchParams:Promise<{nueva?:string}>}){
 const {familiaId}=await params;
 const cuenta=await cuentaActual();if(!cuenta)redirect("/entrar");if(!esUuid(familiaId))notFound();
 // Quien no es de la familia recibe el mismo error que una lectura fallida: no se confirma que exista.
 const datos=await fechasDeFamilia(familiaId,cuenta);
 return <section className={s.pila}><EncabezadoReal pantalla="familia" titulo={m.titulo}/><FechasClave familiaId={familiaId} inicial={datos} nueva={(await searchParams).nueva==="1"}/></section>;
}
