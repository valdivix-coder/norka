"use client";
// Versión de remo en Perfil: dice qué compilación tiene el teléfono y si hay una más nueva publicada.
// «Actualizar ahora» recarga la app entera (el refresco suave no cambia el código ya cargado).
import { useEffect, useState } from "react";
import { estadoVersion, leerVersionPublicada, versionCorta, type EstadoVersion } from "@/lib/version-app";
import { version as m } from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";

const PROPIA = process.env.REMO_COMPILACION ?? "local";

export function VersionApp() {
  const [publicada, ponerPublicada] = useState<string | null>(null);
  const [estado, ponerEstado] = useState<EstadoVersion>("comprobando");
  const aplicar = (v: string | null) => { ponerPublicada(v); ponerEstado(estadoVersion(PROPIA, v)); };
  useEffect(() => {
    let activa = true;
    void leerVersionPublicada().then((v) => { if (activa) { ponerPublicada(v); ponerEstado(estadoVersion(PROPIA, v)); } });
    return () => { activa = false; };
  }, []);
  const mensaje = { comprobando: m.comprobando, al_dia: m.alDia, nueva: m.nueva, sin_comprobar: m.sinComprobar }[estado];
  return (
    <section className={s.campo} aria-labelledby="version-titulo" data-version={estado}>
      <h2 id="version-titulo" className={s.leyendaCampo}>{m.titulo}</h2>
      <p>{m.enTuTelefono(versionCorta(PROPIA))}</p>
      {publicada && <p>{m.ultima(versionCorta(publicada))}</p>}
      <p role="status">{mensaje}</p>
      {estado === "nueva" && (
        <button type="button" className={`${s.boton} ${s.principal} ${s.ancho}`} onClick={() => window.location.reload()}>
          {m.actualizar}
        </button>
      )}
      {estado !== "comprobando" && (
        <button type="button" className={`${s.boton} ${s.texto}`} onClick={() => { ponerEstado("comprobando"); void leerVersionPublicada().then(aplicar); }}>
          {m.comprobar}
        </button>
      )}
    </section>
  );
}
