"use client";
import { startTransition, useEffect, useRef, useState, ViewTransition } from "react";
import { prepararDictado } from "@/data/voz-web";
import Link from "next/link";
import { Boton } from "@/components/interfaz/Elementos";
import { laboratorio as t } from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
import l from "./laboratorio.module.css";

function PermisoMicrofono() {
  const [estado, setEstado] = useState<"inicial" | "solicitando" | "listo" | "error">("inicial");
  const cancelar = useRef<(() => void) | null>(null);
  useEffect(() => () => cancelar.current?.(), []);
  return <div>
    <Boton disabled={estado === "solicitando" || estado === "listo"} onClick={() => {
      setEstado("solicitando");
      cancelar.current = prepararDictado(ok => setEstado(ok ? "listo" : "error"));
    }}>{t.activarMicrofono}</Boton>
    <p role="status" className={l.nota}>{t.permisoDictado[estado]}</p>
  </div>;
}

export function EntradaLaboratorio({familias}:{familias:readonly {id:string;nombre:string}[]}){
  const [paso,setPasoDirecto]=useState(0);
  // Cada cambio de paso es una transición: el paso saliente se va hacia la izquierda y el entrante llega
  // desde la derecha (guía §9.4, 24 px, 320 ms). Sin soporte del navegador, cambia sin animar.
  const setPaso=(n:number)=>startTransition(()=>setPasoDirecto(n));
  const total=t.pasos.length;
  if(paso<total){
    const p=t.pasos[paso];
    return <ViewTransition key="tutorial" enter="paso-entra" exit="paso-sale" default="none"><section className={`${l.tarjeta} ${l.tarjetaPasos}`} aria-label={t.verTutorial}>
      <div className={l.puntos} aria-hidden="true">{t.pasos.map((_,i)=><span key={i} className={l.puntoPaso} data-activo={i<=paso}/>)}</div>
      <p className={l.paso}>{t.pasoDe(paso+1,total)}</p>
      <ViewTransition key={paso} enter="paso-entra" exit="paso-sale" default="none">
        <div className={l.contenidoPaso}>
          <h2 className={l.titulo}>{p.titulo}</h2>
          <p className={l.bajada}>{p.texto}</p>
          {paso===2&&<PermisoMicrofono/>}
          {paso===0&&<p className={l.nota}>{t.ejemplo}</p>}
        </div>
      </ViewTransition>
      <div className={l.accionesAbajo}>
        <Boton principal className={`${s.ancho} ${l.avanzar}`} onClick={()=>setPaso(paso+1)}>{paso===total-1?t.empezar:t.siguiente}</Boton>
        <Boton texto className={`${s.ancho} ${paso===total-1?l.oculto:""}`} onClick={()=>setPaso(total)}
          disabled={paso===total-1} tabIndex={paso===total-1?-1:0} aria-hidden={paso===total-1}>{t.saltar}</Boton>
      </div>
    </section></ViewTransition>;
  }
  return <ViewTransition key="familias" enter="paso-entra" exit="paso-sale" default="none"><section className={l.bloque} aria-label={t.elegirFamilia}>
    <h2 className={l.titulo}>{t.elegirFamilia}</h2>
    <p className={l.bajada}>{t.explicaFamilia}</p>
    <div className={l.familias}>
      {familias.length?familias.map(f=>
        <Link key={f.id} className={l.familia} href={`/laboratorio/${f.id}`}><span>{f.nombre}</span><span className={l.flecha} aria-hidden="true">→</span></Link>)
        :<p>{t.sinFamilias}</p>}
    </div>
    <p className={l.nota}>{t.simulado}</p>
    <Boton texto className={s.ancho} onClick={()=>setPaso(0)}>{t.verTutorial}</Boton>
  </section></ViewTransition>;
}
