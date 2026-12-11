"use client";
import {useParams} from "next/navigation";
import {Cargando} from "@/components/interfaz/Elementos";
import Link from "@/components/interfaz/Enlace";
import {plantillas as m} from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
import e from "@/components/familia/PlantillasFamilia.module.css";
export default function CargandoPlantillas(){
 const {familiaId}=useParams<{familiaId:string}>();
 return <section className={`${s.pila} ${e.pantalla}`}><div className={e.saltar}><Link className={`${s.boton} ${s.texto}`} href={`/familia/${familiaId}`}>{m.saltar}</Link></div><Cargando/></section>;
}
