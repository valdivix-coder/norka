"use client";
// Grabación por voz como un mensaje de audio de WhatsApp (pedido de la propietaria, 7-dic-2026):
// un toque en el micrófono empieza a grabar (vibración + sonido «voz-inicio», guía 4.0 §9.5 y §9.6);
// el botón se tiñe de violeta desde el centro y el micrófono gira hacia el avión de papel; late mientras graba; la onda avanza hacia la
// izquierda y el texto se transcribe en el campo; otro toque envía (vibración + «voz-fin») y vuelve al
// micrófono. El basurero (como en WhatsApp; botón visible, §9.3) descarta sin agregar texto.
// Los toques son «click»: en iPhone es lo único que habilita la vibración del sistema y el audio.
import { Icono } from "@/components/Icono";
import { vibrar } from "@/data/haptica";
import { sonar } from "@/data/sonidos";
import { laboratorio as t } from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
import l from "./laboratorio.module.css";

export type ControlesGrabadora = { disponible: () => boolean; iniciar: () => boolean; terminar: () => void; cancelar: () => void };

export function GrabadoraVoz({ voz, grabando, preparando, niveles, segundos, abrir, bloqueada }: {
  voz: ControlesGrabadora; grabando: boolean; preparando?: boolean; niveles: readonly number[]; segundos: number; abrir: () => void; bloqueada?: boolean;
}) {
  const activa = grabando || !!preparando;
  const tiempo = `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, "0")}`;
  const alternar = () => {
    if (activa) { vibrar(); sonar("voz-fin"); voz.terminar(); return; }
    if (!voz.disponible()) { abrir(); return; }
    vibrar(); sonar("voz-inicio");
    if (!voz.iniciar()) abrir();
  };
  return (
    <div className={l.grabadoraBloque}>
      {/* Las dos indicaciones ocupan la misma celda: la altura es la de la más larga y el botón no se mueve. */}
      <p className={`${l.nota} ${l.notaGrabadora}`} aria-live="polite">
        <span aria-hidden={activa}>{t.gestoDictado}</span>
        <span aria-hidden={!activa}>{t.tocarParaEnviar}</span>
      </p>
      <div className={l.grabadora} data-grabando={activa || undefined} data-sin-actualizar={activa || undefined}>
        <div className={l.pistaGrabadora}>
          {activa && (
            <>
              <button type="button" className={l.descartarVoz} onClick={() => { vibrar(); voz.cancelar(); }} aria-label={t.descartarGrabacion}>
                <Icono tipo="basurero" />
              </button>
              <span className={l.puntoGrabando} aria-hidden="true" />
              <span className={l.tiempoGrabando} aria-hidden="true">{tiempo}</span>
              {niveles.length > 0
                ? <span className={l.ondaGrabadora} aria-hidden="true">{niveles.map((v, i) => <i key={i} style={{ height: 3 + 25 * Math.max(0, Math.min(1, v)) }} />)}</span>
                : <span className={l.escuchando}>{preparando && !grabando ? t.preparandoMicrofono : t.dictando}</span>}
            </>
          )}
        </div>
        <button type="button" className={`${s.capturar} ${l.botonGrabadora}`} data-grabando={activa || undefined}
          aria-label={activa ? t.enviarDictado : t.capturarPorVoz} aria-pressed={activa} disabled={bloqueada}
          onClick={alternar}>
          <span className={l.iconoMicrofono} aria-hidden="true"><Icono tipo="microfono" /></span>
          <span className={l.iconoEnviar} aria-hidden="true"><Icono tipo="enviar" /></span>
        </button>
      </div>
    </div>
  );
}
