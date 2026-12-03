import Link from "next/link";
import { laboratorio as t } from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
import l from "./invitacion-laboratorio.module.css";

export function InvitacionLaboratorio() {
  return (
    <section className={l.hoja} aria-labelledby="laboratorio-invitacion-titulo">
      <div className={l.cabeza}>
        <div>
          <p className={l.etiqueta}>{t.tarjetaInvitacion.etiqueta}</p>
          <h2 className={l.titulo} id="laboratorio-invitacion-titulo">{t.tarjetaInvitacion.titulo}</h2>
        </div>
        <svg className={l.experimento} viewBox="0 0 96 96" fill="none" aria-hidden="true" focusable="false">
          <circle cx="48" cy="48" r="44" fill="var(--superficie)" />
          <path d="M13 46a35 35 0 0 1 35-35" stroke="var(--marca-clara)" strokeWidth="3" />
          <path d="M83 50a35 35 0 0 1-35 35" stroke="var(--marca-clara)" strokeWidth="3" />
          <path d="M41 28h14M44 28v15L30 57v11h36V57L52 43V28" stroke="var(--tinta)" strokeWidth="3" />
          <path d="M36 58h24v5H36z" fill="var(--marca-clara)" />
          <path d="M68 26a5 5 0 0 1-10 0z" fill="var(--marca-clara)" />
          <circle cx="27" cy="45" r="3" fill="var(--marca-clara)" />
        </svg>
      </div>
      <p className={l.bajada}>{t.tarjetaInvitacion.bajada}</p>
      <ol className={l.pasos}>
        {t.tarjetaInvitacion.pasos.map((paso) => <li key={paso}>{paso}</li>)}
      </ol>
      <p className={l.nota}>{t.tarjetaInvitacion.nota}</p>
      <Link className={`${s.boton} ${s.ancho} ${l.cta}`} href="/laboratorio">{t.tarjetaInvitacion.accion}</Link>
    </section>
  );
}
