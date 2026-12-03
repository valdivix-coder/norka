"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { Boton } from "@/components/interfaz/Elementos";
import { interpretarLaboratorioAccion } from "@/app/laboratorio/acciones";
import { LARGO_MAXIMO_LABORATORIO, type FilaLaboratorio } from "@/core/usecases/laboratorio-filas";
import { laboratorio as t } from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
import l from "./laboratorio.module.css";

type Estado = "abierta" | "confirmada" | "descartada";
type Motivo = keyof typeof t.errores;

// L-3: escribir una orden inventada, ver lo que entendió Remo y confirmar o descartar en simulación.
export function CapturaLaboratorio({ familiaId }: { familiaId: string }) {
  const [texto, setTexto] = useState("");
  const [filas, setFilas] = useState<readonly FilaLaboratorio[] | null>(null);
  const [estados, setEstados] = useState<Record<string, Estado>>({});
  const [protegidos, setProtegidos] = useState(0);
  const [modelo, setModelo] = useState<string | null>(null);
  const [error, setError] = useState<Motivo | null>(null);
  const [ocupada, iniciar] = useTransition();

  const interpretar = () => {
    setError(null);
    iniciar(async () => {
      const r = await interpretarLaboratorioAccion(familiaId, texto);
      if (!r.ok) { setError(r.motivo); return; }
      setFilas(r.filas); setProtegidos(r.protegidos); setModelo(r.modelo);
      setEstados(Object.fromEntries(r.filas.map((f) => [f.id, "abierta" as Estado])));
    });
  };
  const marcar = (id: string, e: Estado) => setEstados((x) => ({ ...x, [id]: e }));
  const reiniciar = () => { setFilas(null); setTexto(""); setError(null); };
  const todoRevisado = !!filas && filas.every((f) => estados[f.id] !== "abierta");

  if (!filas) return (
    <section className={l.tarjeta} aria-label={t.cabeza}>
      <div className={l.bloque}>
        <h2 className={l.titulo}>{t.cabeza}</h2>
        <p className={l.bajada}>{t.ayuda}</p>
      </div>
      <textarea className={l.campoTexto} value={texto} maxLength={LARGO_MAXIMO_LABORATORIO} placeholder={t.placeholder}
        onChange={(e) => setTexto(e.target.value)} aria-label={t.cabeza} disabled={ocupada} />
      <div className={l.pie}>
        <Boton texto onClick={() => setTexto(t.ejemplo.replace(/[«»]/g, ""))} disabled={ocupada}>{t.usarEjemplo}</Boton>
        <span>{t.contador(texto.length, LARGO_MAXIMO_LABORATORIO)}</span>
      </div>
      {error && <p className={`${l.estado} ${l.error}`} role="alert">{t.errores[error]}</p>}
      <Boton principal className={`${s.ancho} ${l.avanzar}`} onClick={interpretar} disabled={ocupada || !texto.trim()}>
        {ocupada ? t.interpretando : t.interpretar}
      </Boton>
      <p className={l.nota}>{t.nombresAjenos}</p>
    </section>
  );

  return (
    <div className={s.pila}>
      <div className={l.bloque}>
        <h2 className={l.titulo}>{t.entendio(filas.length)}</h2>
        <p className={l.bajada}>{t.protegidos(protegidos)}</p>
        {modelo && <p className={l.nota}>{t.modeloUsado(modelo)}</p>}
      </div>
      {filas.map((f) => {
        const e = estados[f.id];
        const dato = (v: string | null) => v ?? <span className={l.vacioDato}>{t.sinDato}</span>;
        return (
          <article key={f.id} className={`${l.tarjeta} ${e === "descartada" ? l.cerrada : ""}`}>
            <div className={l.filaCabeza}>
              <span className={l.etiqueta}>{t.tipos[f.tipo]}</span>
              {f.porRevisar && <span className={`${l.etiqueta} ${l.etiquetaAviso}`}>{t.porRevisar}</span>}
            </div>
            <p className={l.tituloFila}>{f.titulo}</p>
            <dl className={l.datos}>
              <dt>{t.paraQuien}</dt><dd>{dato(f.persona)}</dd>
              <dt>{t.quienLaHace}</dt><dd>{dato(f.quien)}</dd>
              <dt>{t.ambito}</dt><dd>{dato(f.ambito)}</dd>
              <dt>{t.cuando}</dt><dd>{dato(f.cuando)}</dd>
              {f.recurrencia && <><dt>{t.repite}</dt><dd>{f.recurrencia}</dd></>}
            </dl>
            {e === "abierta" ? (
              <div className={l.acciones}>
                <Boton principal className={`${s.ancho} ${l.avanzar}`} onClick={() => marcar(f.id, "confirmada")}>{t.confirmar}</Boton>
                <Boton texto className={s.ancho} onClick={() => marcar(f.id, "descartada")}>{t.descartar}</Boton>
              </div>
            ) : (
              <p className={l.estado}>{e === "confirmada" ? t.confirmada : t.descartada}</p>
            )}
          </article>
        );
      })}
      {todoRevisado && <p className={l.estado} role="status">{t.todoRevisado}</p>}
      <p className={l.nota}>{t.evaluacionPronto}</p>
      <Boton className={s.ancho} onClick={reiniciar}>{t.otra}</Boton>
      <Link className={`${s.boton} ${s.texto} ${s.ancho}`} href="/laboratorio">{t.volver}</Link>
    </div>
  );
}
