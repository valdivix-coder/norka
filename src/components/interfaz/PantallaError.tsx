"use client";
// Estado de error (guía 4.0 §7.36): tarjeta con ícono de aviso en error, mensaje con salida y botón
// secundario «Reintentar». No muestra detalles técnicos (pueden traer datos) ni culpa a la persona.
import { Icono } from "@/components/Icono";
import { Boton } from "@/components/interfaz/Elementos";
import { interfaz as m } from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";

export function PantallaError({ retry }: { retry: () => void }) {
  const sinRed = typeof navigator !== "undefined" && !navigator.onLine;
  return (
    <main className={s.pantallaError}>
      <section className={`${s.tarjeta} ${s.tarjetaError}`} role="alert" aria-labelledby="error-titulo">
        <span className={s.iconoError}><Icono tipo={sinRed ? "conexion" : "aviso"} /></span>
        <h1 id="error-titulo" className={s.tituloError}>{sinRed ? m.errorPantalla.tituloSinRed : m.errorPantalla.titulo}</h1>
        <p>{sinRed ? m.errorPantalla.textoSinRed : m.errorPantalla.texto}</p>
        <div className={s.accionesError}>
          <Boton onClick={() => retry()}>{m.errorPantalla.reintentar}</Boton>
          {/* Recarga completa a propósito: tras un error el enrutador del cliente puede no estar disponible. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className={`${s.boton} ${s.texto}`} href="/">{m.errorPantalla.inicio}</a>
        </div>
      </section>
    </main>
  );
}
