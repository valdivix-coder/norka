"use client";
import { useState } from "react";
import Link from "next/link";
import { Boton } from "@/components/interfaz/Elementos";
import { laboratorio as t } from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
import l from "./laboratorio.module.css";

// L-2: tutorial de 3 pasos (se puede saltar y volver a abrir) y selector de familia.
export function EntradaLaboratorio({familias}:{familias:readonly {id:string;nombre:string}[]}){
  const [paso,setPaso]=useState(0);
  const total=t.pasos.length;
  if(paso<total){
    const p=t.pasos[paso];
    return <section className={`${l.tarjeta} ${l.tarjetaPasos}`} aria-label={t.verTutorial}>
      <div className={l.puntos} aria-hidden="true">{t.pasos.map((_,i)=><span key={i} className={l.puntoPaso} data-activo={i<=paso}/>)}</div>
      <p className={l.paso}>{t.pasoDe(paso+1,total)}</p>
      <div className={l.contenidoPaso}>
        <h2 className={l.titulo}>{p.titulo}</h2>
        <p className={l.bajada}>{p.texto}</p>
        {paso===0&&<p className={l.nota}>{t.ejemplo}</p>}
        {paso===0&&<p className={l.nota}>{t.nombresAjenos}</p>}
      </div>
      <div className={l.accionesAbajo}>
        <Boton principal className={`${s.ancho} ${l.avanzar}`} onClick={()=>setPaso(paso+1)}>{paso===total-1?t.empezar:t.siguiente}</Boton>
        <Boton texto className={`${s.ancho} ${paso===total-1?l.oculto:""}`} onClick={()=>setPaso(total)}
          disabled={paso===total-1} tabIndex={paso===total-1?-1:0} aria-hidden={paso===total-1}>{t.saltar}</Boton>
      </div>
    </section>;
  }
  return <section className={l.bloque} aria-label={t.elegirFamilia}>
    <h2 className={l.titulo}>{t.elegirFamilia}</h2>
    <p className={l.bajada}>{t.explicaFamilia}</p>
    <div className={l.familias}>
      {familias.length?familias.map(f=>
        <Link key={f.id} className={l.familia} href={`/laboratorio/${f.id}`}><span>{f.nombre}</span><span className={l.flecha} aria-hidden="true">→</span></Link>)
        :<p>{t.sinFamilias}</p>}
    </div>
    <p className={l.nota}>{t.simulado}</p>
    <Boton texto className={s.ancho} onClick={()=>setPaso(0)}>{t.verTutorial}</Boton>
  </section>;
}
