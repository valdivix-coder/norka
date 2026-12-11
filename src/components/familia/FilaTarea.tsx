"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { Icono } from "@/components/Icono";
import { vibrar } from "@/data/haptica";
import { movimientoReducido, msToken, valorToken, volverConResorte } from "@/lib/movimiento";
import type { AmbitoEnHoy } from "@/lib/familia/hoy-presentacion";
import { hoyTareas as m } from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";

// 3.5 · Fila de tarea (guía 4.0 §7.2, §7.3, §9.2, §9.3). Cada gesto tiene su botón visible:
// el círculo hace «Hecho» y tocar la fila abre el detalle con «Posponer», «Cambiar plazo», «Editar» y «Descartar».
type Contacto = {
  x: number; y: number; t: number; id: number;
  eje: "x" | "y" | null; dx: number;
  ultimoX: number; ultimoT: number; velocidad: number;
  cruzado: 0 | 1 | -1;
};
export function FilaTarea({ titulo, detalle, ambito, hecha, saliendo, pagar = false, alHecho, alPosponer, alAbrir, alMenu }: {
  titulo: string; detalle: string; ambito: AmbitoEnHoy | null;
  /** Se muestra hecha (círculo lleno) mientras sale de la lista. */
  hecha: boolean; saliendo: boolean;
  /** 3.8: la tarea tiene ficha de pago; el círculo y el deslizamiento a la derecha abren «¿Quién lo pagó?». */
  pagar?: boolean;
  /** `deslizada`: la fila ya salió con el gesto; no se vuelve a mostrar atenuada. */
  alHecho: (deslizada: boolean) => void; alPosponer: () => void; alAbrir: () => void; alMenu: () => void;
}) {
  const frente = useRef<HTMLDivElement>(null);
  const contacto = useRef<Contacto | null>(null);
  const mantener = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const suprimirToque = useRef(false);
  const cancelarResorte = useRef<(() => void) | undefined>(undefined);
  const lado = useRef<HTMLDivElement>(null);
  useEffect(() => () => { clearTimeout(mantener.current); cancelarResorte.current?.(); }, []);

  function mover(dx: number) {
    const f = frente.current, b = lado.current;
    if (!f || !b) return;
    f.style.transform = dx ? `translateX(${dx}px)` : "";
    b.dataset.lado = dx < 0 ? "posponer" : dx > 0 ? "hecho" : "";
  }
  function soltar(confirmar: boolean, dx: number) {
    const f = frente.current;
    if (!f) return;
    if (!confirmar) {
      // Bajo el umbral: vuelve con resorte, sin vibración, sin aviso y sin guardar (§9.2).
      cancelarResorte.current = volverConResorte(f, dx, () => mover(0), "X");
      return;
    }
    if (pagar && dx > 0) {
      // Pagar no saca la fila: vuelve con resorte y se abre la hoja de pago (guía §2.6).
      cancelarResorte.current = volverConResorte(f, dx, () => mover(0), "X");
      alHecho(false);
      return;
    }
    const salir = () => { if (dx > 0) alHecho(true); else alPosponer(); };
    if (movimientoReducido()) { mover(0); salir(); return; }
    // Todo sale hacia donde va (§2.5 principio 5).
    const ancho = f.clientWidth;
    const animacion = f.animate([{ transform: `translateX(${dx}px)` }, { transform: `translateX(${Math.sign(dx) * ancho}px)` }],
      { duration: msToken("--mov-micro"), easing: getComputedStyle(document.documentElement).getPropertyValue("--curva-entrada"), fill: "forwards" });
    animacion.onfinish = () => { animacion.cancel(); mover(0); salir(); };
  }
  function terminar(e: React.PointerEvent<HTMLDivElement>, cancelar: boolean) {
    clearTimeout(mantener.current);
    const c = contacto.current;
    contacto.current = null;
    frente.current?.classList.remove(s.filaMantenida);
    if (!c || c.id !== e.pointerId) return;
    if (c.eje !== "x") return;
    suprimirToque.current = true;
    const ancho = frente.current?.clientWidth ?? 1;
    const fraccion = Math.abs(c.dx) / ancho;
    // Decide la posición al soltar: ≥ 50 % del ancho, o ≥ 800 px/s con ≥ 25 % recorrido (§9.2).
    const rapido = Math.abs(c.velocidad) >= valorToken("--gesto-velocidad") && Math.sign(c.velocidad) === Math.sign(c.dx) && fraccion >= 0.25;
    soltar(!cancelar && (fraccion >= valorToken("--gesto-fila-umbral") || rapido), c.dx);
  }

  return <li className={`${s.filaTarea} ${saliendo ? s.filaSaliendo : ""}`} data-tarea-hecha={hecha ? "" : undefined}>
    <div ref={lado} className={s.filaBajo} aria-hidden="true">
      <span className={s.bajoHecho}><Icono tipo={pagar ? "pagos" : "hecho"} />{pagar ? m.deslizarPagar : m.deslizarHecho}</span>
      <span className={s.bajoPosponer}>{m.deslizarPosponer}</span>
    </div>
    <div ref={frente} className={s.filaFrente}
      onContextMenu={e => e.preventDefault()}
      onPointerDown={e => {
        if (saliendo || hecha || (e.pointerType === "mouse" && e.button !== 0)) return;
        if ((e.target as HTMLElement).closest("[data-sin-gesto]")) return;
        // Los bordes de la pantalla son del sistema (§9.2).
        const borde = valorToken("--gesto-borde-sistema");
        if (e.clientX < borde || e.clientX > window.innerWidth - borde) return;
        if (contacto.current) { terminar(e, true); return; } // Un segundo dedo cancela.
        cancelarResorte.current?.();
        suprimirToque.current = false;
        contacto.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId, eje: null, dx: 0,
          ultimoX: e.clientX, ultimoT: e.timeStamp, velocidad: 0, cruzado: 0 };
        clearTimeout(mantener.current);
        mantener.current = setTimeout(() => {
          const c = contacto.current;
          if (!c || c.eje) return;
          // Mantener presionado (400 ms, menos de 10 px): vista previa y menú (§9.3).
          contacto.current = null;
          suprimirToque.current = true;
          frente.current?.classList.add(s.filaMantenida);
          vibrar();
          alMenu();
          setTimeout(() => frente.current?.classList.remove(s.filaMantenida), msToken("--mov-estandar"));
        }, msToken("--gesto-mantener"));
      }}
      onPointerMove={e => {
        const c = contacto.current;
        if (!c || c.id !== e.pointerId) return;
        const dx = e.clientX - c.x, dy = e.clientY - c.y;
        const reconoce = valorToken("--gesto-reconoce");
        if (!c.eje) {
          if (Math.hypot(dx, dy) < reconoce) return;
          clearTimeout(mantener.current);
          // Bloqueo de eje: se decide una vez por contacto; horizontal si el ángulo es de 30° o menos.
          c.eje = Math.abs(dx) >= 1.73 * Math.abs(dy) ? "x" : "y";
          if (c.eje === "y") { contacto.current = null; return; }
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        const dt = Math.max(1, e.timeStamp - c.ultimoT);
        c.velocidad = (e.clientX - c.ultimoX) / dt * 1000;
        c.ultimoX = e.clientX; c.ultimoT = e.timeStamp;
        c.dx = dx;
        mover(dx);
        const ancho = e.currentTarget.clientWidth;
        const cruzado = Math.abs(dx) >= ancho * valorToken("--gesto-fila-umbral") ? (dx > 0 ? 1 : -1) : 0;
        if (cruzado !== c.cruzado) {
          // Al cruzar el umbral el ícono crece y vibra; si el dedo retrocede, vuelve sin vibrar.
          if (cruzado) vibrar();
          lado.current?.toggleAttribute("data-cruzado", cruzado !== 0);
          c.cruzado = cruzado;
        }
      }}
      onPointerUp={e => terminar(e, false)}
      onPointerCancel={e => terminar(e, true)}>
      <span className={s.pastillaAmbito} aria-hidden="true" style={{ "--color-ambito": ambito?.color ?? "var(--tinta-suave)" } as CSSProperties}>
        {ambito?.icono ? <Icono tipo={ambito.icono} /> : <span className={s.puntoAmbito} />}
      </span>
      <button type="button" className={s.filaCuerpo} aria-label={m.abrir(titulo)} disabled={saliendo}
        onClick={() => { if (suprimirToque.current) { suprimirToque.current = false; return; } alAbrir(); }}>
        <span className={s.filaTitulo}>{titulo}</span>
        <span className={s.filaDetalle}>{detalle}</span>
      </button>
      <button type="button" data-sin-gesto="" className={s.circuloHecho} aria-label={pagar ? m.pagarTarea(titulo) : m.marcarHecho(titulo)} aria-pressed={pagar ? undefined : hecha} data-pagar={pagar ? "" : undefined}
        disabled={saliendo || hecha} onClick={() => alHecho(false)}>
        <span aria-hidden="true"><Icono tipo="hecho" /></span>
      </button>
    </div>
  </li>;
}
