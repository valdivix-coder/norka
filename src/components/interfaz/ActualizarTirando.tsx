"use client";
// «Tirar para actualizar» (guía 4.0 §9.2, §9.3 y §9.7; pedidos de la propietaria, 7-dic-2026).
// El isotipo aparece en TODAS las pantallas permitidas, con o sin texto escrito y con o sin red:
// - El contenido se mueve al 50 % del dedo; se activa con 80 px visibles. El horizonte se dibuja en proporción
//   al arrastre; al cruzar el umbral el ícono escala 1 → 1,2 (§9.2); al soltar la vela sube y el casco va y
//   vuelve (ciclo de 1200 ms) mientras se actualiza. La marca nunca gira (§9.7).
// - Qué hace al soltar:
//   · Sin red: no recarga (perdería la pantalla); avisa «Sin conexión» y deja lo último cargado.
//   · Hay versión nueva y nada que perder: funde la pantalla y recarga con la versión nueva.
//   · En los demás casos: actualización suave (router.refresh): trae datos nuevos del servidor sin perder lo
//     escrito ni el estado de la pantalla, y el cambio se ve con un fundido (§9.4).
// - Solo se bloquea durante una grabación por voz o con una hoja abierta (las hojas se cierran tirando, §9.3).
// - Movimiento reducido: fundidos de 120 ms, sin trazado ni vaivén.
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { distanciaVisible, esGestoActualizar, progresoActualizar, rutaPermiteActualizar } from "@/lib/gesto-actualizar";
import { vibrar } from "@/data/haptica";
import { interfaz as m } from "@/mensajes/es-CL";
import s from "./actualizar.module.css";

type Estado = "reposo" | "tirando" | "cargando" | "listo" | "saliendo";
const COMPILACION = process.env.REMO_COMPILACION ?? "local";

function bloqueado(): boolean {
  return !!document.querySelector("dialog[open], [data-grabando]");
}
function hayAlgoQuePerder(): boolean {
  if (document.querySelector("[data-sin-actualizar]")) return true;
  for (const campo of Array.from(document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("textarea, input"))) {
    const tipo = campo instanceof HTMLInputElement ? campo.type : "textarea";
    if (["hidden", "checkbox", "radio", "button", "submit"].includes(tipo)) continue;
    if (campo.value.trim()) return true;
  }
  return false;
}
async function hayVersionNueva(): Promise<boolean> {
  try {
    const r = await fetch("/version", { cache: "no-store" });
    if (!r.ok) return false;
    const { compilacion } = (await r.json()) as { compilacion?: string };
    return !!compilacion && compilacion !== COMPILACION;
  } catch { return false; }
}
const esperar = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function ActualizarTirando({ marca, children }: { marca: ReactNode; children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>("reposo");
  const [dy, setDy] = useState(0);
  const [aviso, setAviso] = useState("");
  const router = useRouter();
  const [refrescando, iniciarRefresco] = useTransition();
  // Puente entre el gesto (fuera de React) y el enrutador: refrescar y avisar cuando el refresco terminó.
  const refrescar = useRef<() => Promise<void>>(async () => {});
  const alTerminar = useRef<(() => void) | null>(null);
  useEffect(() => {
    refrescar.current = () => Promise.race([
      new Promise<void>((listo) => { alTerminar.current = listo; iniciarRefresco(() => router.refresh()); }),
      esperar(5000),
    ]);
  }, [router]);
  useEffect(() => { if (!refrescando && alTerminar.current) { alTerminar.current(); alTerminar.current = null; } }, [refrescando]);

  useEffect(() => {
    let origen: { x: number; y: number } | null = null;
    let decidido = false, ocupado = false, cruzado = false, ultimo = 0;
    const reducido = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
    const empezar = (e: TouchEvent) => {
      origen = null; decidido = false; cruzado = false;
      if (ocupado || e.touches.length !== 1 || window.scrollY > 0 || !rutaPermiteActualizar(location.pathname) || bloqueado()) return;
      if (!(e.target instanceof Element)) return;
      // Un contenedor interior desplazado hacia abajo tiene prioridad sobre el gesto.
      for (let n: Element | null = e.target; n && n !== document.body; n = n.parentElement) {
        if (n.scrollTop > 0 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return;
      }
      origen = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const volver = () => { setEstado("reposo"); setDy(0); };
    const mover = (e: TouchEvent) => {
      if (!origen) return;
      if (e.touches.length !== 1) { origen = null; volver(); return; }
      const dx = e.touches[0].clientX - origen.x, y = e.touches[0].clientY - origen.y;
      if (!decidido) {
        if (Math.hypot(dx, y) < 10) return;
        // Bloqueo de eje a los 10 px (§9.2): solo hacia abajo y predominantemente vertical.
        decidido = true;
        if (y <= 0 || Math.abs(dx) > y * Math.tan(Math.PI / 6)) { origen = null; return; }
        setAviso(""); setEstado("tirando");
      }
      e.preventDefault();
      ultimo = y;
      const ahora = esGestoActualizar(dx, distanciaVisible(y));
      if (ahora && !cruzado) vibrar();
      cruzado = ahora;
      setDy(y);
    };
    const actualizar = async () => {
      ocupado = true;
      setEstado("cargando");
      const inicio = performance.now();
      const ciclo = reducido() ? 300 : 900; // se deja ver la vela y medio vaivén del casco
      if (!navigator.onLine) {
        await esperar(ciclo);
        setAviso(m.actualizarSinRed);
      } else if (!hayAlgoQuePerder() && (await hayVersionNueva())) {
        navigator.serviceWorker?.getRegistration().then((r) => r?.update()).catch(() => {});
        await esperar(Math.max(0, ciclo - (performance.now() - inicio)));
        setEstado("saliendo"); // la pantalla se funde antes de recargar (sin corte brusco)
        await esperar(reducido() ? 120 : 220);
        location.reload();
        return;
      } else {
        await refrescar.current();
        await esperar(Math.max(0, ciclo - (performance.now() - inicio)));
        setAviso(m.actualizado);
      }
      // El resultado se lee en el mismo espacio del isotipo y después el contenido vuelve a su lugar.
      setEstado("listo");
      await esperar(1100);
      ocupado = false;
      volver();
      await esperar(320);
      setAviso("");
    };
    const terminar = (e: TouchEvent) => {
      const o = origen; origen = null;
      if (!o || !decidido) return;
      const dx = (e.changedTouches[0]?.clientX ?? o.x) - o.x;
      if (esGestoActualizar(dx, distanciaVisible(ultimo))) void actualizar();
      else volver();
    };
    const cancelar = () => { origen = null; if (!ocupado) volver(); };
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

  const fijo = estado === "cargando" || estado === "listo" || estado === "saliendo";
  const visible = fijo ? 80 : estado === "tirando" ? distanciaVisible(dy) : 0;
  const progreso = fijo ? 1 : progresoActualizar(dy);
  return (
    <>
      <div className={s.indicador} data-estado={estado} data-listo={progreso >= 1 || undefined}
        style={{ ["--visible" as string]: `${visible}px`, ["--progreso" as string]: progreso }}>
        <span className={s.isotipo} aria-hidden="true">{marca}</span>
      </div>
      <p className={s.aviso} data-visible={(estado === "listo" && !!aviso) || undefined} role="status" aria-live="polite">
        {estado === "cargando" ? m.actualizando : aviso}
      </p>
      <div className={s.contenido} data-estado={estado} style={{ ["--visible" as string]: `${visible}px` }}>{children}</div>
    </>
  );
}
