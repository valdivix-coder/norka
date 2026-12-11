"use client";
import {useParams} from "next/navigation";
import {useLayoutEffect} from "react";
import {Boton} from "@/components/interfaz/Elementos";
import Link from "@/components/interfaz/Enlace";
import {Icono} from "@/components/Icono";
import {pantallaLista} from "@/lib/transicion";
import {plantillas as m,interfaz as mi} from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
import e from "@/components/familia/PlantillasFamilia.module.css";
export default function ErrorPlantillas({reset}:{reset:()=>void}){
 const {familiaId}=useParams<{familiaId:string}>();
 useLayoutEffect(()=>pantallaLista(),[]);
 return <section className={`${s.pila} ${e.pantalla}`}>
  <div className={e.saltar}><Link className={`${s.boton} ${s.texto}`} href={`/familia/${familiaId}`}>{m.saltar}</Link></div>
  <section className={`${s.tarjeta} ${s.pila}`} role="status"><span className={s.iconoError}><Icono tipo="aviso"/></span><h1 className={s.hojaTitulo}>{mi.errorCargar}</h1><Boton onClick={reset}>{m.reintentar}</Boton><Link className={s.boton} href={`/familia/${familiaId}`}>{m.volver}</Link></section>
 </section>;
}
