"use client";
// Grabación por voz al estilo de mensajería (guía 4.0 §7.13, §9.2, §9.5 y prompt maestro §6.2):
// botón a la derecha, mantener presionado graba, el botón late y la onda avanza hacia la izquierda con la
// amplitud real del micrófono; soltar termina; arrastrar 96 px a la izquierda y soltar cancela.
// Al cruzar el umbral el ícono crece y vibra; si el dedo vuelve, deja de mostrarse sin vibrar.
// Decide la posición al soltar, no la máxima alcanzada. Sin medidor disponible no se dibuja una onda inventada.
import { useEffect, useRef, useState } from "react";
import { Icono } from "@/components/Icono";
import { vibrar } from "@/data/haptica";
import { UMBRAL_CANCELAR, desplazamientoCancelar } from "@/lib/gesto-voz";
import { laboratorio as t } from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
import l from "./laboratorio.module.css";

export type ControlesGrabadora = { disponible: () => boolean; iniciar: () => boolean; terminar: () => void; cancelar: () => void };

export function GrabadoraVoz({ voz, grabando, niveles, segundos, abrir, bloqueada }: {
  voz: ControlesGrabadora; grabando: boolean; niveles: readonly number[]; segundos: number; abrir: () => void; bloqueada?: boolean;
}) {
  const gesto = useRef<{ x: number; id: number; activo: boolean } | null>(null);
  const suprimir = useRef(false);
  const [dx, setDx] = useState(0);
  const dxActual = useRef(0);
  const cruzado = dx <= -UMBRAL_CANCELAR;
  const cruzadoAntes = useRef(false);
  useEffect(() => {
    // Háptica solo al cruzar hacia el umbral (no al volver ni al soltar).
    if (cruzado && !cruzadoAntes.current) vibrar();
    cruzadoAntes.current = cruzado;
  }, [cruzado]);
  const terminarGesto = (cancelar: boolean) => {
    const g = gesto.current;
    if (!g) return;
    gesto.current = null;
    dxActual.current = 0;
    setDx(0);
    if (!g.activo) return;
    if (cancelar) voz.cancelar();
    else { vibrar(); voz.terminar(); }
  };
  const tiempo = `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, "0")}`;
  return (
    <div className={l.grabadora} data-grabando={grabando || undefined}>
      <div className={l.pistaGrabadora} aria-hidden={!grabando}>
        {grabando ? (
          <>
            <span className={l.puntoGrabando} />
            <span className={l.tiempoGrabando}>{tiempo}</span>
            {niveles.length > 0
              ? <span className={l.ondaGrabadora}>{niveles.map((v, i) => <i key={i} style={{ height: 3 + 25 * Math.max(0, Math.min(1, v)) }} />)}</span>
              : <span className={l.escuchando}>{t.dictando}</span>}
            <span className={l.deslizarCancelar} style={{ opacity: cruzado ? 1 : Math.max(.35, 1 + dx / UMBRAL_CANCELAR) }}>
              {cruzado ? t.soltarCancelar : t.deslizarCancelar}
            </span>
          </>
        ) : <span className={l.notaGrabadora}>{t.mantenerParaHablar}</span>}
      </div>
      <button type="button" className={`${s.capturar} ${l.botonGrabadora}`} data-grabando={grabando || undefined} data-cancelar={cruzado || undefined}
        aria-label={t.capturarPorVoz} disabled={bloqueada}
        style={dx ? { transform: `translateX(${dx}px)` } : undefined}
        onPointerDown={e => {
          suprimir.current = false;
          if (!voz.disponible() || e.button !== 0 || !e.isPrimary || gesto.current) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          vibrar();
          gesto.current = { x: e.clientX, id: e.pointerId, activo: voz.iniciar() };
          suprimir.current = true;
        }}
        onPointerMove={e => { const g = gesto.current; if (g && g.id === e.pointerId) { dxActual.current = desplazamientoCancelar(g.x, e.clientX); setDx(dxActual.current); } }}
        onPointerUp={() => terminarGesto(dxActual.current <= -UMBRAL_CANCELAR)}
        onPointerCancel={() => terminarGesto(true)}
        onLostPointerCapture={() => { if (gesto.current) terminarGesto(true); }}
        onContextMenu={e => { if (voz.disponible()) e.preventDefault(); }}
        onClick={e => { if (suprimir.current && e.detail !== 0) { suprimir.current = false; return; } abrir(); }}>
        <Icono tipo="microfono" />
      </button>
    </div>
  );
}
