"use client";

import { useEffect, useRef, type ReactNode } from "react";
import s from "./bienvenida.module.css";

const ALTO = 60;
const BASE = ALTO * 0.58;
const PERIODO = 5000;
const INERCIA = 180;
const ANGULO_MAX = 3;
const RAD = Math.PI / 180;

// Guía 4.0 §8.4 y Anexo C: nivel fijo «Oleaje suave», sin datos de la familia.
const capas = {
  fondo: { amplitud: 1.6, longitud: 170 * 1.35, ritmo: 0.7, fase: 1.3, base: BASE - 9 },
  media: { amplitud: 4, longitud: 170, ritmo: 1, fase: 0, base: BASE },
  frente: { amplitud: 2.6 * 0.8, longitud: 170 * 0.62, ritmo: 1.5, fase: 2.1, base: BASE + 12 },
};
type Capa = (typeof capas)[keyof typeof capas];

function superficie(x: number, fase: number, capa: Capa) {
  const { longitud, amplitud, base } = capa;
  const phi = fase * capa.ritmo + capa.fase;
  return base + amplitud * (Math.sin(2 * Math.PI * x / longitud + phi) +
    0.35 * Math.sin(2 * Math.PI * x / (0.53 * longitud) + 1.7 * phi));
}

function trazar(ctx: CanvasRenderingContext2D, ancho: number, fase: number, capa: Capa) {
  ctx.beginPath();
  const pasos = Math.ceil(ancho / 4);
  for (let i = 0; i <= pasos; i++) {
    const x = i * ancho / pasos;
    const y = superficie(x - ancho / 2, fase, capa);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
}

function rellenar(ctx: CanvasRenderingContext2D, ancho: number, relleno: string | CanvasGradient) {
  ctx.lineTo(ancho, ALTO);
  ctx.lineTo(0, ALTO);
  ctx.closePath();
  ctx.fillStyle = relleno;
  ctx.fill();
}

function quieta(capa: Capa) {
  const ancho = 280;
  const curva = Array.from({ length: 71 }, (_, i) => {
    const x = i * 4;
    return `${i === 0 ? "M" : "L"}${x} ${superficie(x - ancho / 2, 0, capa).toFixed(2)}`;
  }).join(" ");
  return { curva, area: `${curva}V${ALTO}H0Z` };
}
const fondoFijo = quieta(capas.fondo);
const medioFijo = quieta(capas.media);
const frenteFijo = quieta(capas.frente);

export function MarDeBienvenida({ children }: { children: ReactNode }) {
  const escena = useRef<HTMLDivElement>(null);
  const lienzoFondo = useRef<HTMLCanvasElement>(null);
  const lienzoMedio = useRef<HTMLCanvasElement>(null);
  const lienzoFrente = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const nodo = escena.current!;
    const canvasA = lienzoFondo.current!;
    const canvasB = lienzoMedio.current!;
    const canvasC = lienzoFrente.current!;
    const fondo = canvasA.getContext("2d");
    const medio = canvasB.getContext("2d");
    const frente = canvasC.getContext("2d");
    if (!fondo || !medio || !frente) return;

    const menosMovimiento = matchMedia("(prefers-reduced-motion: reduce)");
    const menosDatos = matchMedia("(prefers-reduced-data: reduce)");
    const conexion = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection;
    const fijo = () => menosMovimiento.matches || menosDatos.matches || conexion?.saveData === true;
    let visible = true;
    let raf = 0;
    let anterior = 0;
    let tiempo = 0;
    let y = 0;
    let angulo = 0;
    let ancho = 0;
    let gradiente: CanvasGradient;

    const dibujar = (dt: number, inmovil = false) => {
      if (!ancho) return;
      const fase = inmovil ? 0 : 2 * Math.PI * tiempo / PERIODO;
      const objetivo = superficie(0, fase, capas.media) - BASE;
      // El Anexo C orienta el bote con la pendiente de la onda principal.
      const pendiente = 4 * 2 * Math.PI / 170 * Math.cos(fase);
      const escora = Math.max(-ANGULO_MAX, Math.min(ANGULO_MAX, Math.atan(pendiente) / RAD));
      const peso = 1 - Math.exp(-dt / INERCIA);
      y = inmovil ? objetivo : y + (objetivo - y) * peso;
      angulo = inmovil ? 0 : angulo + (escora - angulo) * peso;
      nodo.style.setProperty("--bote-altura", `${y.toFixed(3)}px`);
      nodo.style.setProperty("--bote-escora", `${angulo.toFixed(3)}deg`);
      // Paralaje del horizonte: casi fijo, sin escora. El desplazamiento
      // diminuto en sentido contrario hace que la vela se mueva delante del sol.
      nodo.style.setProperty("--sol-x", `${(inmovil ? 0 : -0.4 * angulo).toFixed(3)}px`);
      nodo.style.setProperty("--sol-y", `${(inmovil ? 0 : 0.14 * y).toFixed(3)}px`);

      fondo.clearRect(0, 0, ancho, ALTO);
      trazar(fondo, ancho, fase, capas.fondo);
      rellenar(fondo, ancho, "rgba(42,33,112,.70)");

      medio.clearRect(0, 0, ancho, ALTO);
      trazar(medio, ancho, fase, capas.media);
      rellenar(medio, ancho, gradiente);
      trazar(medio, ancho, fase, capas.media);
      medio.lineWidth = 1.5;
      medio.strokeStyle = "rgba(165,148,255,.55)";
      medio.stroke();

      frente.clearRect(0, 0, ancho, ALTO);
      trazar(frente, ancho, fase, capas.frente);
      rellenar(frente, ancho, "rgba(18,15,46,.85)");
      nodo.dataset.mar = inmovil ? "quieto" : "activo";
    };

    const medir = () => {
      // clientWidth mide también mientras los canvas esperan el primer cuadro.
      ancho = canvasB.clientWidth;
      if (!ancho) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      for (const [canvas, contexto] of [[canvasA, fondo], [canvasB, medio], [canvasC, frente]] as const) {
        canvas.width = Math.round(ancho * dpr);
        canvas.height = Math.round(ALTO * dpr);
        contexto.setTransform(canvas.width / ancho, 0, 0, canvas.height / ALTO, 0, 0);
      }
      gradiente = medio.createLinearGradient(0, BASE - 10, 0, ALTO);
      gradiente.addColorStop(0, "rgba(106,75,255,.55)");
      gradiente.addColorStop(1, "rgba(106,75,255,.08)");
      dibujar(0, fijo());
    };

    const fotograma = (ahora: number) => {
      raf = requestAnimationFrame(fotograma);
      if (!anterior) anterior = ahora;
      const intervalo = ahora - anterior;
      if (intervalo < 1000 / 30 - 0.5) return;
      anterior = ahora;
      const dt = Math.min(100, intervalo);
      tiempo += dt;
      dibujar(dt);
    };

    const conciliar = () => {
      if (!visible || document.hidden || fijo()) {
        cancelAnimationFrame(raf);
        raf = 0;
        anterior = 0;
        if (fijo()) dibujar(0, true);
      } else if (!raf) {
        raf = requestAnimationFrame(fotograma);
      }
    };

    medir();
    const tamanio = new ResizeObserver(medir);
    tamanio.observe(canvasB);
    const interseccion = new IntersectionObserver(([entrada]) => {
      visible = entrada.isIntersecting;
      conciliar();
    });
    interseccion.observe(nodo);
    document.addEventListener("visibilitychange", conciliar);
    menosMovimiento.addEventListener("change", conciliar);
    menosDatos.addEventListener("change", conciliar);
    conexion?.addEventListener("change", conciliar);
    conciliar();
    return () => {
      cancelAnimationFrame(raf);
      tamanio.disconnect();
      interseccion.disconnect();
      document.removeEventListener("visibilitychange", conciliar);
      menosMovimiento.removeEventListener("change", conciliar);
      menosDatos.removeEventListener("change", conciliar);
      conexion?.removeEventListener("change", conciliar);
    };
  }, []);

  return (
    <div ref={escena} className={`${s.firma} ${s.escenaMar}`}>
      {children}
      <svg className={`${s.mar} ${s.marFondo} ${s.marFijo}`} viewBox="0 0 280 60" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d={fondoFijo.area} fill="#2A2170" opacity=".7" />
      </svg>
      <svg className={`${s.mar} ${s.marMedio} ${s.marFijo}`} viewBox="0 0 280 60" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d={medioFijo.area} fill="#6A4BFF" opacity=".40" />
        <path d={medioFijo.curva} fill="none" stroke="#A594FF" strokeWidth="1.5" strokeOpacity=".55" />
      </svg>
      <svg className={`${s.mar} ${s.marFrente} ${s.marFijo}`} viewBox="0 0 280 60" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d={frenteFijo.area} fill="#120F2E" opacity=".85" />
      </svg>
      <canvas ref={lienzoFondo} data-ola="fondo" className={`${s.mar} ${s.marFondo} ${s.marCanvas}`} aria-hidden="true" />
      <canvas ref={lienzoMedio} data-ola="media" className={`${s.mar} ${s.marMedio} ${s.marCanvas}`} aria-hidden="true" />
      <canvas ref={lienzoFrente} data-ola="frente" className={`${s.mar} ${s.marFrente} ${s.marCanvas}`} aria-hidden="true" />
    </div>
  );
}
