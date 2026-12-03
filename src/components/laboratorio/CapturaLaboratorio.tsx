"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { Boton } from "@/components/interfaz/Elementos";
import { interpretarLaboratorioAccion, type Catalogo } from "@/app/laboratorio/acciones";
import { faltantes, LARGO_MAXIMO_LABORATORIO, type FilaLaboratorio } from "@/core/usecases/laboratorio-filas";
import { laboratorio as t } from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
import l from "./laboratorio.module.css";

type Estado = "abierta" | "confirmada" | "descartada";
type Motivo = keyof typeof t.errores;
type Campo = "titulo" | "persona" | "quien" | "ambito" | "cuando" | "monto";
const PENDIENTE = "__pendiente__";

// L-3/L-3e: escribir una orden inventada, ver lo que entendió Remo, completar lo que falta, corregir y confirmar
// o descartar en simulación. Las correcciones quedan marcadas; L-4 las guardará para medir y mejorar.
export function CapturaLaboratorio({ familiaId }: { familiaId: string }) {
  const [texto, setTexto] = useState("");
  const [originales, setOriginales] = useState<readonly FilaLaboratorio[] | null>(null);
  const [filas, setFilas] = useState<FilaLaboratorio[]>([]);
  const [estados, setEstados] = useState<Record<string, Estado>>({});
  const [editando, setEditando] = useState<string | null>(null);
  const [catalogo, setCatalogo] = useState<Catalogo | null>(null);
  const [protegidos, setProtegidos] = useState(0);
  const [modelo, setModelo] = useState<string | null>(null);
  const [error, setError] = useState<Motivo | null>(null);
  const [ocupada, iniciar] = useTransition();

  const interpretar = () => {
    setError(null);
    iniciar(async () => {
      const r = await interpretarLaboratorioAccion(familiaId, texto);
      if (!r.ok) { setError(r.motivo); return; }
      setOriginales(r.filas); setFilas(r.filas.map((f) => ({ ...f }))); setCatalogo(r.catalogo);
      setProtegidos(r.protegidos); setModelo(r.modelo); setEditando(null);
      setEstados(Object.fromEntries(r.filas.map((f) => [f.id, "abierta" as Estado])));
    });
  };
  const marcar = (id: string, e: Estado) => { setEstados((x) => ({ ...x, [id]: e })); setEditando(null); };
  const cambiar = (id: string, campo: Campo, valor: string | null) =>
    setFilas((xs) => xs.map((f) => (f.id === id ? { ...f, [campo]: valor === "" ? null : valor } : f)));
  const reiniciar = () => { setOriginales(null); setFilas([]); setTexto(""); setError(null); };
  const corregida = (f: FilaLaboratorio) => {
    const o = originales?.find((x) => x.id === f.id);
    return !!o && (["titulo", "persona", "quien", "ambito", "cuando", "monto"] as Campo[]).some((c) => o[c] !== f[c]);
  };

  if (!originales) return (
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

  const c = catalogo ?? { personas: [], integrantes: [], ambitos: [], autor: "" };
  const opciones = (lista: readonly string[], actual: string | null) =>
    [...new Set([...(actual && !lista.includes(actual) ? [actual] : []), ...lista])];
  const selector = (f: FilaLaboratorio, campo: Campo, lista: readonly string[], etiqueta: string) => (
    <label>{etiqueta}
      <select className={l.selector} value={f[campo] ?? ""} onChange={(e) => cambiar(f.id, campo, e.target.value)}>
        <option value="">{t.sinElegir}</option>
        {opciones(lista, f[campo]).map((n) => <option key={n} value={n}>{n}</option>)}
      </select>
    </label>
  );
  const nCorregidas = filas.filter(corregida).length;
  const todoRevisado = filas.every((f) => estados[f.id] !== "abierta");

  return (
    <div className={s.pila}>
      <div className={l.bloque}>
        <h2 className={l.titulo}>{t.entendio(filas.length)}</h2>
        <p className={l.bajada}>{t.protegidos(protegidos)}</p>
        {modelo && <p className={l.nota}>{t.modeloUsado(modelo)}</p>}
      </div>
      {filas.map((f) => {
        const e = estados[f.id];
        const abierta = e === "abierta";
        const dato = (v: string | null) => (v === PENDIENTE ? <span className={l.vacioDato}>{t.pendiente}</span> : v ?? <span className={l.vacioDato}>{t.sinDato}</span>);
        const falta = abierta && editando !== f.id ? faltantes(f) : [];
        return (
          <article key={f.id} className={`${l.tarjeta} ${e === "descartada" ? l.cerrada : ""}`}>
            <div className={l.filaCabeza}>
              <span className={l.etiqueta}>{t.tipos[f.tipo]}</span>
              {f.porRevisar && <span className={`${l.etiqueta} ${l.etiquetaAviso}`}>{t.porRevisar}</span>}
              {corregida(f) && <span className={`${l.etiqueta} ${l.etiquetaOk}`}>{t.corregida}</span>}
            </div>

            {editando === f.id ? (
              <div className={l.editor}>
                <label>{t.tituloTarea}
                  <input className={l.campo} value={f.titulo} onChange={(ev) => cambiar(f.id, "titulo", ev.target.value || f.titulo)} />
                </label>
                {selector(f, "persona", [...c.personas, ...c.integrantes], t.paraQuien)}
                {selector(f, "quien", c.integrantes, t.quienLaHace)}
                {selector(f, "ambito", c.ambitos, t.ambito)}
                <label>{t.cuando}
                  <input className={l.campo} type="date" value={f.cuando?.slice(0, 10) ?? ""} onChange={(ev) => cambiar(f.id, "cuando", ev.target.value)} />
                </label>
                <label>{t.monto}
                  <input className={l.campo} inputMode="numeric" placeholder={t.montoEjemplo} value={f.monto === PENDIENTE ? "" : f.monto ?? ""}
                    onChange={(ev) => cambiar(f.id, "monto", ev.target.value)} />
                </label>
                <Boton principal className={`${s.ancho} ${l.avanzar}`} onClick={() => setEditando(null)}>{t.listo}</Boton>
              </div>
            ) : (
              <>
                <p className={l.tituloFila}>{f.titulo}</p>
                <dl className={l.datos}>
                  <dt>{t.paraQuien}</dt><dd>{dato(f.persona)}</dd>
                  <dt>{t.quienLaHace}</dt><dd>{dato(f.quien)}</dd>
                  <dt>{t.ambito}</dt><dd>{dato(f.ambito)}</dd>
                  <dt>{t.cuando}</dt><dd>{dato(f.cuando)}</dd>
                  {f.recurrencia && <><dt>{t.repite}</dt><dd>{f.recurrencia}</dd></>}
                  {(f.esPago || f.monto) && <><dt>{t.monto}</dt><dd>{dato(f.monto)}</dd></>}
                </dl>
              </>
            )}

            {falta.length > 0 && (
              <div className={l.preguntas} aria-label={t.faltaSaber}>
                <p className={l.paso}>{t.faltaSaber}</p>
                {falta.includes("quien") && (
                  <div className={l.pregunta}>
                    <span>{t.preguntas.quien}</span>
                    <div className={l.rapidas}>
                      {c.autor && <Boton className={l.avanzar} onClick={() => cambiar(f.id, "quien", c.autor)}>{t.laHagoYo(c.autor)}</Boton>}
                      {c.integrantes.filter((n) => n !== c.autor).map((n) =>
                        <Boton key={n} onClick={() => cambiar(f.id, "quien", n)}>{n}</Boton>)}
                    </div>
                  </div>
                )}
                {falta.includes("cuando") && (
                  <label className={l.pregunta}>
                    <span>{t.preguntas.cuando}</span>
                    <input className={l.campo} type="date" onChange={(ev) => cambiar(f.id, "cuando", ev.target.value)} />
                  </label>
                )}
                {falta.includes("monto") && (
                  <div className={l.pregunta}>
                    <span>{t.preguntas.monto}</span>
                    <input className={l.campo} inputMode="numeric" placeholder={t.montoEjemplo}
                      onBlur={(ev) => ev.target.value.trim() && cambiar(f.id, "monto", ev.target.value.trim())} />
                    <Boton texto onClick={() => cambiar(f.id, "monto", PENDIENTE)}>{t.dejarPendiente}</Boton>
                  </div>
                )}
              </div>
            )}

            {abierta ? (
              editando !== f.id && (
                <div className={l.acciones}>
                  <Boton principal className={`${s.ancho} ${l.avanzar}`} onClick={() => marcar(f.id, "confirmada")}>{t.confirmar}</Boton>
                  <Boton className={s.ancho} onClick={() => setEditando(f.id)}>{t.editar}</Boton>
                  <Boton texto className={s.ancho} onClick={() => marcar(f.id, "descartada")}>{t.descartar}</Boton>
                </div>
              )
            ) : (
              <p className={l.estado}>{e === "confirmada" ? t.confirmada : t.descartada}</p>
            )}
          </article>
        );
      })}
      {nCorregidas > 0 && <p className={l.estado}>{t.corregidas(nCorregidas)}</p>}
      {todoRevisado && <p className={l.estado} role="status">{t.todoRevisado}</p>}
      <p className={l.nota}>{t.evaluacionPronto}</p>
      <Boton className={s.ancho} onClick={reiniciar}>{t.otra}</Boton>
      <Link className={`${s.boton} ${s.texto} ${s.ancho}`} href="/laboratorio">{t.volver}</Link>
    </div>
  );
}
