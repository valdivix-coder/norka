"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Boton } from "@/components/interfaz/Elementos";
import { HojaInferior } from "@/components/interfaz/HojaInferior";
import { Icono } from "@/components/Icono";
import { registrarPagoAccion } from "@/app/familia/pagos-acciones";
import { pagosManual } from "@/data/pagos-manual";
import { sonar } from "@/data/sonidos";
import { vibrar } from "@/data/haptica";
import type { MotivoPago } from "@/core/ports/pagos";
import type { TareaHoy } from "@/core/usecases/cambiar-tarea";
import { formatearMonto, formatearRut, historialDeFicha, leerMonto, NOMBRE_TIPO_CUENTA, pagadoresEnOrden, portalSeguro,
  textoTransferencia, type FichaPago, type PagoRegistrado } from "@/core/usecases/pagos";
import { pagos as m } from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
import p from "./PagoTarea.module.css";

// 3.8 · Hoja de pago de una tarea (prompt maestro §6.5; guía 4.0 §2.6 «Registrar un pago», §5 montos).
// remo no mueve dinero: copia los datos, abre el portal y, al volver, pregunta «¿Quedó pagado?».
// «Sí» lleva a «¿Quién lo pagó?» (la primera opción es quien marca) con el monto habitual ya escrito.
// El pago y el cierre de la tarea se guardan juntos en la base; el mismo identificador hace seguro reintentar.

const fechaCorta = new Intl.DateTimeFormat("es-CL", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });
function fecha(f: string) { const [a, me, d] = f.split("-").map(Number); return fechaCorta.format(new Date(Date.UTC(a, me - 1, d))); }
const MENSAJE: Partial<Record<MotivoPago, string>> = { conflicto: m.conflicto, cerrada: m.cerrada, no_encontrada: m.cerrada, sin_ficha: m.sinFicha, pagador: m.pagador, datos: m.montoInvalido };

export type Integrante = { id: string; nombre: string };
export function HojaPago({ familiaId, cuentaId, tarea, ficha, pagos, integrantes, yo, cerrar, alPagar }: {
  familiaId: string; cuentaId: string; tarea: Pick<TareaHoy, "id" | "titulo" | "revision">; ficha: FichaPago;
  pagos: readonly PagoRegistrado[]; integrantes: readonly Integrante[]; yo: string;
  cerrar: () => void; alPagar: (r: { tarea: TareaHoy; pago: PagoRegistrado }) => void;
}) {
  const router = useRouter();
  const puerto = useMemo(() => pagosManual(pedido => registrarPagoAccion(familiaId, cuentaId, pedido)), [familiaId, cuentaId]);
  const [vista, ponerVista] = useState<"ficha" | "quien">("ficha");
  const [pregunta, ponerPregunta] = useState(false);
  const [estado, ponerEstado] = useState("");
  const [quien, ponerQuien] = useState(yo);
  const [montoTexto, ponerMonto] = useState(ficha.monto_habitual ? formatearMonto(ficha.monto_habitual).slice(2) : "");
  const [guardando, ponerGuardando] = useState(false);
  // Un identificador por hoja: un reintento no anota dos veces el mismo pago.
  const [pagoId] = useState(() => crypto.randomUUID());
  const salio = useRef(false);
  useEffect(() => {
    // Al volver desde el banco o el portal, se pregunta si quedó pagado (§6.5).
    const volver = () => { if (document.visibilityState === "visible" && salio.current) { salio.current = false; ponerPregunta(true); } };
    document.addEventListener("visibilitychange", volver);
    return () => document.removeEventListener("visibilitychange", volver);
  }, []);

  const texto = textoTransferencia(ficha);
  const portal = portalSeguro(ficha.enlace_portal);
  const historial = historialDeFicha(pagos, ficha.id);
  const nombre = (id: string) => integrantes.find(i => i.id === id)?.nombre ?? "—";
  const monto = leerMonto(montoTexto);

  async function copiar(t: string) {
    const ok = await puerto.copiar(t);
    ponerEstado(ok ? m.copiado : m.noCopiado);
    if (ok) salio.current = true;
  }
  function abrir() {
    if (!portal) return;
    if (puerto.abrir(portal)) { salio.current = true; ponerEstado(""); } else ponerEstado(m.noAbierto);
  }
  async function guardar() {
    if (guardando || monto === null) return;
    ponerGuardando(true); ponerEstado(m.guardando);
    try {
      const r = await puerto.registrar({ pagoId, tareaId: tarea.id, revision: tarea.revision, monto, pagadoPor: quien });
      if (r.ok) { vibrar(); sonar("hecho"); alPagar(r); return; }
      if (r.motivo === "sesion") { router.refresh(); return; }
      ponerEstado(MENSAJE[r.motivo] ?? m.error);
    } catch { ponerEstado(m.error); }
    finally { ponerGuardando(false); }
  }

  return <HojaInferior titulo={vista === "quien" ? m.quienPago : tarea.titulo} cerrar={cerrar}>
    {vista === "ficha" ? <div className={s.pila} data-hoja-pago="">
      <p className={s.suave}>{ficha.nombre}</p>
      <div className={p.monto}>
        <span className={s.suave}>{m.montoHabitual}</span>
        <strong data-monto="">{ficha.monto_habitual ? formatearMonto(ficha.monto_habitual) : m.sinMonto}</strong>
        {ficha.monto_habitual && <Boton texto onClick={() => void copiar(String(ficha.monto_habitual))}>{m.copiarMonto}</Boton>}
      </div>
      {texto ? <dl className={p.datos} aria-label={m.datos}>
        {([[m.campos.destinatario, ficha.destinatario], [m.campos.rut, ficha.rut ? formatearRut(ficha.rut) : null], [m.campos.banco, ficha.banco],
          [m.campos.tipo_cuenta, ficha.tipo_cuenta ? NOMBRE_TIPO_CUENTA[ficha.tipo_cuenta] : null], [m.campos.numero_cuenta, ficha.numero_cuenta],
          [m.campos.correo, ficha.correo]] as const).filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl> : <p className={s.suave}>{m.sinDatos}</p>}
      <div className={s.opciones}>
        {texto && <Boton data-enfoque-inicial="" onClick={() => void copiar(texto)}>{m.copiarDatos}</Boton>}
        {portal && <Boton onClick={abrir}>{m.abrirPortal}</Boton>}
      </div>
      {pregunta ? <div className={p.pregunta} role="group" aria-label={m.quedoPagado}>
        <p>{m.quedoPagado}</p>
        <div className={s.opciones}>
          <Boton principal className={s.botonHecho} onClick={() => { ponerPregunta(false); ponerEstado(""); ponerVista("quien"); }}>{m.si}</Boton>
          <Boton texto onClick={() => ponerPregunta(false)}>{m.todaviaNo}</Boton>
        </div>
      </div> : <Boton principal className={s.botonHecho} onClick={() => { ponerEstado(""); ponerVista("quien"); }}><Icono tipo="hecho" />{m.yaPague}</Boton>}
      <p className={s.suave}>{m.aviso}</p>
      <section className={s.pila} aria-labelledby={"historial-" + ficha.id}>
        <h3 id={"historial-" + ficha.id} className={s.grupoTitulo}>{m.historial}</h3>
        {historial.length ? <ul className={p.historial}>{historial.map(x =>
          <li key={x.id}>{m.linea(formatearMonto(x.monto), fecha(x.fecha), nombre(x.pagado_por))}</li>)}</ul>
          : <p className={s.suave}>{m.sinHistorial}</p>}
      </section>
    </div> : <form className={s.pila} data-quien-pago="" onSubmit={e => { e.preventDefault(); void guardar(); }}>
      <Boton texto className={s.volverHoja} onClick={() => ponerVista("ficha")}><Icono tipo="volver" />{m.volver}</Boton>
      <p className={s.tituloHojaTarea}>{tarea.titulo}</p>
      <div className={s.opciones} role="radiogroup" aria-label={m.quienPago}>
        {pagadoresEnOrden(integrantes, yo).map((i, n) => <Boton key={i.id} role="radio" aria-checked={quien === i.id} className={s.opcion}
          data-enfoque-inicial={n === 0 ? "" : undefined} onClick={() => ponerQuien(i.id)}>{i.id === yo ? m.tu(i.nombre) : i.nombre}</Boton>)}
      </div>
      <label className={s.campo}><span>{m.monto}</span>
        <span className={p.entradaMonto}><span aria-hidden="true">$</span>
          <input className={s.entradaCampo} inputMode="numeric" autoComplete="off" value={montoTexto} aria-invalid={montoTexto !== "" && monto === null}
            aria-describedby="monto-ayuda" onChange={e => ponerMonto(e.target.value)} /></span>
        <span id="monto-ayuda" className={s.suave}>{montoTexto !== "" && monto === null ? m.montoInvalido : m.montoAyuda}</span>
      </label>
      <Boton principal type="submit" className={s.botonHecho} disabled={guardando || monto === null}>{guardando ? m.guardando : m.guardar}</Boton>
    </form>}
    <p role="status" aria-live="polite" className={s.suave} data-estado-pago="">{estado}</p>
  </HojaInferior>;
}
