"use client";
import { useState } from "react";
import Link from "next/link";
import { Boton } from "@/components/interfaz/Elementos";
import { laboratorio as t } from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";

// L-2: tutorial de 3 pasos (se puede saltar y volver a abrir) y selector de familia.
export function EntradaLaboratorio({familias}:{familias:readonly {id:string;nombre:string}[]}){
  const [paso,setPaso]=useState(0);
  const total=t.pasos.length;
  if(paso<total){
    const p=t.pasos[paso];
    return <section className={`${s.tarjeta} ${s.pila}`} aria-label={t.verTutorial}>
      <p className={s.contexto}>{t.pasoDe(paso+1,total)}</p>
      <h2 className={s.seccionTitulo}>{p.titulo}</h2>
      <p>{p.texto}</p>
      {paso===0&&<p className={s.suave}>{t.ejemplo}</p>}
      {paso===0&&<p className={s.suave}>{t.nombresAjenos}</p>}
      <Boton principal onClick={()=>setPaso(paso+1)}>{paso===total-1?t.empezar:t.siguiente}</Boton>
      {paso<total-1&&<Boton texto onClick={()=>setPaso(total)}>{t.saltar}</Boton>}
    </section>;
  }
  return <section className={s.pila} aria-label={t.elegirFamilia}>
    <h2 className={s.seccionTitulo}>{t.elegirFamilia}</h2>
    <p className={s.suave}>{t.explicaFamilia}</p>
    {familias.length?familias.map(f=>
      <Link key={f.id} className={`${s.boton} ${s.ancho}`} href={`/laboratorio/${f.id}`}>{f.nombre}</Link>)
      :<p>{t.sinFamilias}</p>}
    <p className={s.suave}>{t.simulado}</p>
    <Boton texto onClick={()=>setPaso(0)}>{t.verTutorial}</Boton>
  </section>;
}
