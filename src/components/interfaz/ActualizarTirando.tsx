"use client";
// «Tirar para actualizar» (guía 4.0 §9.2, §9.3 y §9.7; pedido de la propietaria, 7-dic-2026).
// - Solo con la pantalla en su tope, en pantallas permitidas y sin borradores (campo con texto, hoja abierta,
//   grabación o evaluación en curso: nada se pierde al recargar).
// - El contenido se mueve al 50 % del dedo; se activa con 80 px visibles.
// - El isotipo «Horizonte» indica el avance: el horizonte se dibuja de izquierda a derecha en proporción al
//   arrastre; al cruzar el umbral el ícono escala 1 → 1,2 en 120 ms (§9.2); al soltar la vela sube y, mientras
//   carga, el casco avanza 3 unidades y vuelve (ciclo de 1200 ms). La marca nunca gira (§9.7).
// - Al terminar el ciclo de entrada se busca una versión nueva y se recarga la página.
// - Movimiento reducido: fundido de 120 ms, sin trazado ni vaivén.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { distanciaVisible, esGestoActualizar, progresoActualizar, rutaPermiteActualizar } from "@/lib/gesto-actualizar";
import { vibrar } from "@/data/haptica";
import { interfaz as m } from "@/mensajes/es-CL";
import s from "./actualizar.module.css";

type Estado = "reposo" | "tirando" | "cargando";

function hayBorrador(): boolean {
  if (document.querySelector("dialog[open], [data-sin-actualizar]")) return true;
  for (const campo of Array.from(document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("textarea, input"))) {
    const tipo = campo instanceof HTMLInputElement ? campo.type : "textarea";
    if (["hidden", "checkbox", "radio", "button", "submit"].includes(tipo)) continue;
    if (campo.value.trim()) return true;
  }
  return false;
}

export function ActualizarTirando({ marca, children }: { marca: ReactNode; children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>("reposo");
  const [dy, setDy] = useState(0);
  const contenido = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let origen: { x: number; y: number } | null = null;
    let decidido = false;
    let ultimo = 0;
    let cruzado = false;
    const segura = () => rutaPermiteActualizar(location.pathname) && navigator.onLine && window.scrollY <= 0 && !hayBorrador();
    const empezar = (e: TouchEvent) => {
      origen = null; decidido = false; cruzado = false;
      if (e.touches.length !== 1 || !segura() || !(e.target instanceof Element)) return;
      // No interceptar contenedores interiores con desplazamiento propio.
      for (let n: Element | null = e.target; n && n !== document.body; n = n.parentElement) {
        if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY) && n.scrollTop > 0) return;
      }
      origen = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const mover = (e: TouchEvent) => {
      if (!origen) return;
      if (e.touches.length !== 1) { origen = null; setDy(0); setEstado("reposo"); return; }
      const dx = e.touches[0].clientX - origen.x, y = e.touches[0].clientY - origen.y;
      if (!decidido) {
        if (Math.hypot(dx, y) < 10) return;
        // Bloqueo de eje a los 10 px (§9.2): solo hacia abajo y predominantemente vertical.
        decidido = true;
        if (y <= 0 || Math.abs(dx) > y * Math.tan(Math.PI / 6)) { origen = null; return; }
        setEstado("tirando");
      }
      e.preventDefault();
      ultimo = y;
      const ahora = esGestoActualizar(dx, distanciaVisible(y));
      if (ahora && !cruzado) vibrar();
      cruzado = ahora;
      setDy(y);
    };
    const terminar = (e: TouchEvent) => {
      const o = origen; origen = null;
      if (!o || !decidido) return;
      const dx = (e.changedTouches[0]?.clientX ?? o.x) - o.x;
      if (esGestoActualizar(dx, distanciaVisible(ultimo)) && segura()) {
        setEstado("cargando");
        const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
        // Se deja ver la entrada de la vela y medio vaivén del casco antes de recargar.
        const espera = reducido ? 300 : 900;
        const buscar = navigator.serviceWorker?.getRegistration().then((r) => r?.update()).catch(() => {}) ?? Promise.resolve();
        Promise.all([buscar, new Promise((r) => setTimeout(r, espera))]).then(() => location.reload());
      } else { setEstado("reposo"); setDy(0); }
    };
    const cancelar = () => { origen = null; setEstado((e) => (e === "cargando" ? e : "reposo")); setDy(0); };
    document.addEventListener("touchstart", empezar, { passive: true });
    document.addEventListener("touchmove", mover, { passive: false });
    document.addEventListener("touchend", terminar, { passive: true });
    document.addEventListener("touchcancel", cancelar, { passive: true });
    return () => {
      document.removeEventListener("touchstart", empezar);
      document.removeEventListener("touchmove", mover);
      document.removeEventListener("touchend", terminar);
      document.removeEventListener("touchcancel", cancelar);
    };
  }, []);

  const visible = estado === "cargando" ? 80 : estado === "tirando" ? distanciaVisible(dy) : 0;
  const progreso = estado === "cargando" ? 1 : progresoActualizar(dy);
  return (
    <>
      <div className={s.indicador} data-estado={estado} data-listo={progreso >= 1 || undefined}
        style={{ ["--visible" as string]: `${visible}px`, ["--progreso" as string]: progreso }}
        role="status" aria-live="polite">
        <span className={s.isotipo} aria-hidden="true">{marca}</span>
        <span className={s.soloLector}>{estado === "cargando" ? m.actualizando : ""}</span>
      </div>
      <div ref={contenido} className={s.contenido} data-estado={estado} style={{ ["--visible" as string]: `${visible}px` }}>{children}</div>
    </>
  );
}
