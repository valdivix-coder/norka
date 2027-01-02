"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {useAvisos} from "./AvisosFamilia";
import {ContactoDeTarea} from "./ContactoFamilia";
import Link from "@/components/interfaz/Enlace";
import {CasasEnHoy} from "./CasasFamilia";
import {resolver as mr} from "@/mensajes/es-CL";
import { useRouter } from "next/navigation";
import { AnilloAvance } from "@/components/AnilloAvance";
import { Icono } from "@/components/Icono";
import { Boton } from "@/components/interfaz/Elementos";
import { HojaInferior } from "@/components/interfaz/HojaInferior";
import { FilaTarea } from "./FilaTarea";
import { HojaPago } from "./PagoTarea";
import { HojaProxima } from "./HojaProxima";
import type { PagoRegistrado } from "@/core/usecases/pagos";
import { crearProximaAccion } from "@/app/familia/ayudas-acciones";
import { diaMes } from "@/core/usecases/plan-anticipacion";
import { cambiarTareaAccion, type ResultadoCambio } from "@/app/familia/tareas-acciones";
import { abierta, aplicarCambio, cambioInverso, CON_DESHACER, DURACION_DESHACER_MS, LARGO_TITULO, motivoInvalido,
  posponerAManana, type CambioTarea, type TareaHoy } from "@/core/usecases/cambiar-tarea";
import { armarHoy, SIN_FILTRO, type FiltroHoy } from "@/core/usecases/hoy";
import { sumarDias } from "@/core/usecases/recurrencia";
import { armarAvance, type TareaContada } from "@/lib/familia/avance-presentacion";
import type { AmbitoEnHoy, HoyEnPantalla } from "@/lib/familia/hoy-presentacion";
import type { TareaDelPeriodo } from "@/data/avance-supabase";
import { sonar } from "@/data/sonidos";
import { vibrar, vibrarDeshacer } from "@/data/haptica";
import { interfaz as mi, avanceHoy as ma, hoyTareas as m, pagos as mp, proxima as mx } from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";

// 3.5 · Hoy (prompt maestro §6.3 y §8.1; guía 4.0 §2.5, §7.2–7.12, §9.2–9.6, §11.2).
// La pantalla cambia en el mismo instante del toque. Lo que deja «Deshacer» (Hecho, Posponer, Descartar)
// se envía cuando se cierra el aviso, para que un error no le llegue a nadie (guía §2.5 principio 3).
// Editar y cambiar el plazo se envían enseguida. Sin conexión, el cambio se queda y se envía al volver.

/** Copia local de una tarea mientras el servidor no confirma: `pendientes` cambios sin respuesta. */
type Local = { tarea: TareaHoy; pendientes: number; confirmada: number };
/** 5.6: `proxima` se crea después de guardar el cierre; sin `cambio`, la tarea ya estaba cerrada. */
type Proxima = { id: string; fecha: string };
type Envio = { id: string; cambio?: CambioTarea; antes: TareaHoy; proxima?: Proxima };
type Pendiente = Envio & { reloj?: ReturnType<typeof setTimeout>; enviado: boolean };
type Aviso = { texto: string; deshacer?: boolean; otraFecha?: boolean; reintentar?: Envio };
type Hoja = { id: string; modo: "detalle" | "menu"; vista: "inicio" | "plazo" | "titulo"; posponiendo?: boolean };

const fechaLarga = new Intl.DateTimeFormat("es-CL", { timeZone: "UTC", weekday: "long", day: "numeric" });
function dia(f: string) { const [a, me, d] = f.split("-").map(Number); return fechaLarga.format(new Date(Date.UTC(a, me - 1, d))); }
const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const enLinea = () => typeof navigator === "undefined" || navigator.onLine;
/** Lunes siguiente a `hoy` (formato yyyy-mm-dd, días civiles). */
function proximoLunes(hoy: string) { const w = new Date(hoy + "T00:00:00Z").getUTCDay(); return sumarDias(hoy, w === 1 ? 7 : (8 - w) % 7 || 7); }

export function HoyTareas({ datos, familiaId, intermedio, vacio, conSugerencias = false }: {
  datos: HoyEnPantalla; familiaId: string; intermedio?: ReactNode; vacio?: ReactNode; conSugerencias?: boolean;
}) {
  const router = useRouter();
  const { bandeja, recargar } = useAvisos();
  const { hoy, yo, cuentaId } = datos;
  const [locales, ponerLocales] = useState<ReadonlyMap<string, Local>>(new Map());
  const localesRef = useRef(locales);
  const [saliendo, ponerSaliendo] = useState<ReadonlyMap<string, TareaHoy>>(new Map());
  const [aviso, ponerAviso] = useState<Aviso | null>(null);
  const [hoja, ponerHoja] = useState<Hoja | null>(null);
  const [filtro, ponerFiltro] = useState<FiltroHoy>(SIN_FILTRO);
  const pendiente = useRef<Pendiente | null>(null);
  const revisiones = useRef(new Map<string, number>());
  const colas = useRef(new Map<string, Promise<void>>());
  const sinRed = useRef<Envio[]>([]);
  const relojAviso = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // 3.8: tarea cuya hoja de pago está abierta, y pagos anotados en esta visita (antes de recargar).
  const [pagando, ponerPagando] = useState<{ id: string; revision: number } | null>(null);
  // 5.6: tarea recién cerrada que pregunta «¿Cuándo toca la próxima?».
  const [siguiente, ponerSiguiente] = useState<{ tarea: TareaHoy; meses: number | null } | null>(null);
  const [anotados, ponerAnotados] = useState<PagoRegistrado[]>([]);

  const actualizar = useCallback((id: string, f: (l: Local | undefined) => Local | undefined) => {
    const siguiente = new Map(localesRef.current);
    const v = f(siguiente.get(id));
    if (v) siguiente.set(id, v); else siguiente.delete(id);
    localesRef.current = siguiente;
    ponerLocales(siguiente);
  }, []);

  // Lo que se ve: la copia local mientras hay cambios sin confirmar o el servidor aún no trae la revisión confirmada.
  const servidor = useMemo(() => new Map(datos.tareas.map(t => [t.id, t])), [datos.tareas]);
  const tareas = useMemo(() => datos.tareas.map(t => {
    const l = locales.get(t.id);
    return l && (l.pendientes > 0 || t.revision < l.confirmada) ? l.tarea : t;
  }), [datos.tareas, locales]);
  const porId = useMemo(() => new Map(tareas.map(t => [t.id, t])), [tareas]);
  const servidorRef = useRef(servidor);
  useLayoutEffect(() => { servidorRef.current = servidor; });
  const revisionDe = (id: string) => Math.max(revisiones.current.get(id) ?? -1, servidorRef.current.get(id)?.revision ?? -1);

  const mostrar = useCallback((a: Aviso | null) => {
    clearTimeout(relojAviso.current);
    ponerAviso(a);
    if (a && !a.reintentar) relojAviso.current = setTimeout(() => ponerAviso(actual => actual === a ? null : actual), DURACION_DESHACER_MS);
  }, []);
  // 4.3: al tocar un aviso del teléfono se abre su tarea (#tarea-…); «Cambiar plazo» en Avisos abre esa opción (#plazo-…). La marca se retira para no abrirla otra vez.
  const conocidas = useRef(porId);
  useLayoutEffect(() => { conocidas.current = porId; });
  useEffect(() => {
    const abrir = () => {
      const [, destino, id] = /^#(tarea|plazo)-([0-9a-f-]{36})$/.exec(window.location.hash) ?? [];
      if (!id) return;
      window.history.replaceState(window.history.state, "", window.location.pathname);
      const t = conocidas.current.get(id);
      if (t) ponerHoja({ id, modo: "detalle", vista: destino === "plazo" && abierta(t) ? "plazo" : "inicio" });
      // Se cerró, se traspasó o cambió de fecha después del aviso: se dice, no queda un toque sin respuesta.
      else mostrar({ texto: m.avisoSinTarea });
    };
    const reloj = setTimeout(abrir, 0);
    window.addEventListener("hashchange", abrir);
    return () => { clearTimeout(reloj); window.removeEventListener("hashchange", abrir); };
  }, [mostrar]);

  function enviar(e: Envio) {
    const previa = colas.current.get(e.id) ?? Promise.resolve();
    const siguiente = previa.then(async () => {
      if (!enLinea()) { sinRed.current.push(e); mostrar({ texto: m.sinConexion }); return; }
      if (!e.cambio) { await dejarProxima(e); return; }
      let r: ResultadoCambio;
      try { r = await cambiarTareaAccion(familiaId, cuentaId, { tareaId: e.id, revision: revisionDe(e.id), cambio: e.cambio }); }
      catch { r = { ok: false, motivo: "conexion" }; }
      if (r.ok) {
        revisiones.current.set(e.id, r.tarea.revision);
        // Su recordatorio ya no corresponde: la campana se pone al día.
        if (bandeja?.avisos.some(a => a.tarea?.id === e.id)) void recargar();
        actualizar(e.id, l => {
          const pendientes = Math.max(0, (l?.pendientes ?? 1) - 1);
          return { tarea: pendientes === 0 ? r.tarea : l!.tarea, pendientes, confirmada: r.tarea.revision };
        });
        if (e.proxima) await dejarProxima({ ...e, cambio: undefined });
        return;
      }
      if (r.motivo === "conexion" || r.motivo === "respuesta") {
        // «Nada se pierde» (guía §2.5 principio 9 y §11.2): el cambio sigue en pantalla.
        if (!enLinea()) { sinRed.current.push(e); mostrar({ texto: m.sinConexion }); }
        else mostrar({ texto: m.errorGuardar, reintentar: e });
        return;
      }
      if (r.motivo === "sesion") { router.refresh(); return; }
      // Rechazo definitivo: vuelve a lo que había y se explica (§8.1).
      actualizar(e.id, l => l ? { ...l, tarea: e.antes, pendientes: Math.max(0, l.pendientes - 1) } : undefined);
      const ambito = datos.ambitos.find(a => a.id === e.antes.ambito_id);
      mostrar({ texto: r.motivo === "plazo_obligatorio" && ambito ? m.plazoObligatorio(ambito.nombre)
        : r.motivo === "conflicto" ? m.conflicto : m.noDisponible });
      if (r.motivo !== "plazo_obligatorio") { actualizar(e.id, () => undefined); router.refresh(); }
    });
    colas.current.set(e.id, siguiente);
  }

  async function dejarProxima(e: Envio) {
    const p = e.proxima;
    if (!p) return;
    if (!enLinea()) { sinRed.current.push(e); mostrar({ texto: m.sinConexion }); return; }
    const r = await crearProximaAccion(familiaId, cuentaId, { tareaId: e.id, ...p }).catch(() => ({ ok: false as const, motivo: "conexion" as const }));
    if (r.ok) { revisiones.current.set(p.id, 0); router.refresh(); return; }
    if (r.motivo === "sesion") { router.refresh(); return; }
    if (r.motivo !== "conexion") { mostrar({ texto: m.noDisponible }); return; }
    if (!enLinea()) { sinRed.current.push(e); mostrar({ texto: m.sinConexion }); }
    else mostrar({ texto: m.errorGuardar, reintentar: e });
  }

  /** Envía ya lo que esperaba el cierre del aviso (otro aviso lo reemplaza, se sale de la pantalla o se oculta). */
  function soltarPendiente() {
    const p = pendiente.current;
    if (!p || p.enviado) return;
    clearTimeout(p.reloj);
    p.enviado = true;
    enviar(p);
  }
  // Los temporizadores y eventos usan siempre la última versión, sin reinstalarse en cada recarga de datos.
  const ultimas = useRef({ enviar, soltarPendiente });
  useLayoutEffect(() => { ultimas.current = { enviar, soltarPendiente }; });
  useEffect(() => {
    const soltar = () => ultimas.current.soltarPendiente();
    const ocultar = () => { if (document.visibilityState === "hidden") soltar(); };
    const volver = () => { const lista = sinRed.current; sinRed.current = []; lista.forEach(e => ultimas.current.enviar(e)); };
    document.addEventListener("visibilitychange", ocultar);
    window.addEventListener("pagehide", soltar);
    window.addEventListener("online", volver);
    return () => {
      document.removeEventListener("visibilitychange", ocultar);
      window.removeEventListener("pagehide", soltar);
      window.removeEventListener("online", volver);
      // Al salir de Hoy, lo que esperaba el aviso se envía (no se pierde).
      soltar();
      clearTimeout(relojAviso.current);
    };
  }, []);

  /** Aplica el cambio en pantalla y lo deja listo para guardar. */
  function cambiar(id: string, cambio: CambioTarea) {
    const antes = porId.get(id);
    if (!antes || motivoInvalido(antes, cambio)) return;
    const nueva = aplicarCambio(antes, cambio);
    actualizar(id, l => ({ tarea: nueva, pendientes: (l?.pendientes ?? 0) + 1, confirmada: l?.confirmada ?? -1 }));
    if (!CON_DESHACER.has(cambio.accion)) { enviar({ id, cambio, antes }); return; }
    soltarPendiente();
    const p = esperar({ id, cambio, antes });
    const meses = cambio.accion === "hecha" ? datos.seguimiento?.[id] : undefined;
    if (meses !== undefined) {
      // Mientras la hoja está abierta, el cierre espera: «Deshacer» vale para las dos cosas.
      clearTimeout(p.reloj);
      mostrar(null);
      ponerSiguiente({ tarea: antes, meses });
      return;
    }
    mostrar({ texto: cambio.accion === "hecha" ? m.quedoHecha(antes.titulo) : cambio.accion === "posponer" ? m.quedoPospuesta(antes.titulo) : m.quedoDescartada(antes.titulo),
      deshacer: true, otraFecha: cambio.accion === "posponer" });
  }
  function esperar(e: Envio): Pendiente {
    const p: Pendiente = { ...e, enviado: false, reloj: setTimeout(() => ultimas.current.soltarPendiente(), DURACION_DESHACER_MS) };
    pendiente.current = p;
    return p;
  }
  /** 5.6: cierra la hoja, con la próxima fecha o sin ella, y recién ahí corre «Deshacer». */
  function cerrarSiguiente(fecha: string | null) {
    const x = siguiente, p = pendiente.current;
    ponerSiguiente(null);
    if (!x) return;
    const proxima = fecha ? { id: crypto.randomUUID(), fecha } : undefined;
    const sinEnviar = p && p.id === x.tarea.id && !p.enviado;
    if (proxima) vibrar();
    // El cierre ya se guardó (era un pago, o la app pasó a segundo plano) y no hay próxima: nada más que enviar.
    if (!sinEnviar && !proxima) return;
    esperar(sinEnviar ? { id: p.id, cambio: p.cambio, antes: p.antes, proxima } : { id: x.tarea.id, antes: x.tarea, proxima });
    mostrar({ texto: fecha ? mx.quedo(x.tarea.titulo, diaMes(fecha)) : m.quedoHecha(x.tarea.titulo), deshacer: true });
  }
  function hecho(id: string, conSalida = true) {
    const t = porId.get(id);
    if (!t || !abierta(t)) return;
    vibrar(); sonar("hecho");
    // El círculo se llena (120 ms), la fila baja a 50 % y sale tras 600 ms (guía §7.2). El anillo avanza al instante.
    // Si se deslizó, la fila ya salió hacia la derecha y no se repite la salida.
    if (conSalida) {
      ponerSaliendo(prev => new Map(prev).set(id, t));
      setTimeout(() => ponerSaliendo(prev => { const n = new Map(prev); n.delete(id); return n; }), 600);
    }
    cambiar(id, { accion: "hecha" });
  }
  /** 3.8: la ficha de pago de una tarea abierta, si su responsabilidad tiene una. */
  function fichaDe(id: string) {
    const fichaId = datos.pagos?.fichaDeTarea[id];
    return fichaId ? datos.pagos?.fichas.find(f => f.id === fichaId) : undefined;
  }
  function abrirPago(id: string) {
    const t = porId.get(id);
    if (!t || !abierta(t)) return;
    // Lo que esperaba el aviso se envía antes, para pagar sobre la revisión vigente.
    soltarPendiente();
    ponerHoja(null);
    ponerPagando({ id, revision: revisionDe(id) });
  }
  function pagado(r: { tarea: TareaHoy; pago: PagoRegistrado }) {
    const id = r.tarea.id;
    ponerPagando(null);
    revisiones.current.set(id, r.tarea.revision);
    ponerAnotados(v => [...v, r.pago]);
    // El pago ya quedó guardado junto con el cierre: no hay «Deshacer» (decisión 3.8).
    const antes = porId.get(id);
    if (antes) {
      ponerSaliendo(prev => new Map(prev).set(id, antes));
      setTimeout(() => ponerSaliendo(prev => { const n = new Map(prev); n.delete(id); return n; }), 600);
    }
    actualizar(id, () => ({ tarea: r.tarea, pendientes: 0, confirmada: r.tarea.revision }));
    mostrar({ texto: mp.pagado(r.tarea.titulo) });
    const meses = datos.seguimiento?.[id];
    if (meses !== undefined) ponerSiguiente({ tarea: r.tarea, meses });
    router.refresh();
  }
  function posponer(id: string) { const t = porId.get(id); if (t) cambiar(id, posponerAManana(t, hoy)); }
  function deshacer() {
    const p = pendiente.current;
    if (!p) return;
    clearTimeout(p.reloj);
    pendiente.current = null;
    vibrarDeshacer(); sonar("deshacer");
    ponerSaliendo(prev => { const n = new Map(prev); n.delete(p.id); return n; });
    if (p.proxima && p.enviado) {
      // La próxima ya salió: se descarta después de creada.
      const { id, fecha } = p.proxima;
      colas.current.set(id, colas.current.get(p.id) ?? Promise.resolve());
      enviar({ id, cambio: { accion: "descartar" }, antes: { ...p.antes, id, estado: "pendiente", plazo_fecha: fecha, plazo_hora: null, revision: 0 } });
    }
    if (!p.cambio) { mostrar(null); return; }
    if (!p.enviado) actualizar(p.id, l => l ? { ...l, tarea: p.antes, pendientes: Math.max(0, l.pendientes - 1) } : undefined);
    else {
      // Ya salió al servidor: se pide lo inverso, en orden, tras la primera respuesta.
      actualizar(p.id, l => ({ tarea: p.antes, pendientes: (l?.pendientes ?? 0) + 1, confirmada: l?.confirmada ?? -1 }));
      enviar({ id: p.id, cambio: cambioInverso(p.antes, p.cambio), antes: porId.get(p.id) ?? p.antes });
    }
    mostrar(null);
  }
  function otraFecha() {
    const p = pendiente.current;
    if (!p) return;
    // El aviso se cierra y se elige otra fecha; si se cierra la hoja sin elegir, queda en mañana.
    clearTimeout(p.reloj);
    mostrar(null);
    ponerHoja({ id: p.id, modo: "detalle", vista: "plazo", posponiendo: true });
  }
  function elegirPlazo(id: string, fecha: string | null, hora: string | null) {
    const p = pendiente.current;
    if (hoja?.posponiendo && p && p.id === id && !p.enviado && fecha) {
      // Reemplaza «mañana» por la fecha elegida, desde el estado anterior al posponer.
      pendiente.current = null;
      actualizar(id, l => l ? { ...l, tarea: p.antes, pendientes: Math.max(0, l.pendientes - 1) } : undefined);
      const cambio: CambioTarea = { accion: "posponer", fecha, hora };
      if (motivoInvalido(p.antes, cambio)) return;
      actualizar(id, l => ({ tarea: aplicarCambio(p.antes, cambio), pendientes: (l?.pendientes ?? 0) + 1, confirmada: l?.confirmada ?? -1 }));
      enviar({ id, cambio, antes: p.antes });
    } else cambiar(id, { accion: "cambiar_plazo", fecha, hora });
    ponerHoja(null);
  }
  function cerrarHoja() {
    if (hoja?.posponiendo) soltarPendiente();
    ponerHoja(null);
  }

  // Listas y anillo, recalculados en cada toque.
  const paraListas = useMemo(() => tareas.map(t => saliendo.get(t.id) ?? t), [tareas, saliendo]);
  const listas = useMemo(() => armarHoy(paraListas, hoy, yo, filtro), [paraListas, hoy, yo, filtro]);
  const anillo = useMemo(() => armarHoy(tareas, hoy, yo, filtro).delPeriodo, [tareas, hoy, yo, filtro]);
  const avance = useMemo(() => armarAvance(anillo as TareaDelPeriodo[], hoy, datos.personas), [anillo, hoy, datos.personas]);
  const todas = useMemo(() => armarAvance(armarHoy(tareas, hoy, yo).delPeriodo as TareaDelPeriodo[], hoy, datos.personas), [tareas, hoy, yo, datos.personas]);
  const personas = new Map(datos.personas.map(p => [p.id, p]));
  const ambitos = new Map(datos.ambitos.map(a => [a.id, a]));
  const integrantes = new Map(datos.integrantes.map(i => [i.id, i.nombre]));
  const conTareas = useMemo(() => {
    const semana = armarHoy(tareas, hoy, yo).delPeriodo;
    return { personas: new Set(semana.map(t => t.persona_a_cargo_id)), ambitos: new Set(semana.map(t => t.ambito_id)) };
  }, [tareas, hoy, yo]);
  const nombreFiltro = filtro.persona ? personas.get(filtro.persona)?.nombre : filtro.ambito ? ambitos.get(filtro.ambito)?.nombre : null;

  function cuando(t: TareaHoy, conDia: boolean) {
    const hora = t.plazo_hora?.slice(0, 5) ?? null;
    if (!t.plazo_fecha) return m.sinPlazo;
    if (t.plazo_fecha < hoy) return m.cuando(`${m.vencida} · ${dia(t.plazo_fecha)}`, hora);
    if (!conDia) return hora ?? "";
    return m.cuando(t.plazo_fecha === hoy ? m.hoy : t.plazo_fecha === sumarDias(hoy, 1) ? m.manana : mayuscula(dia(t.plazo_fecha)), hora);
  }
  function detalle(t: TareaHoy, conDia: boolean) {
    return [cuando(t, conDia), t.persona_a_cargo_id ? personas.get(t.persona_a_cargo_id)?.nombre : null,
      t.ejecutor_id && t.ejecutor_id !== yo ? integrantes.get(t.ejecutor_id) : null].filter(Boolean).join(" · ");
  }
  const fila = (t: TareaHoy, conDia: boolean) => <FilaTarea key={t.id} titulo={t.titulo} detalle={detalle(t, conDia)}
    ambito={t.ambito_id ? ambitos.get(t.ambito_id) ?? null : null} hecha={saliendo.has(t.id)} saliendo={saliendo.has(t.id)}
    pagar={!!fichaDe(t.id)} alHecho={deslizada => fichaDe(t.id) ? abrirPago(t.id) : hecho(t.id, !deslizada)} alPosponer={() => posponer(t.id)}
    alAbrir={() => ponerHoja({ id: t.id, modo: "detalle", vista: "inicio" })} alMenu={() => ponerHoja({ id: t.id, modo: "menu", vista: "inicio" })} />;

  const tareaHoja = hoja ? porId.get(hoja.id) : undefined;
  const nadaEnSemana = todas.familia.total === 0 && listas.teToca.length === 0 && listas.semana.length === 0;
  return <>
    <Link className={`${s.boton} ${s.principal}`} href={`/familia/${familiaId}/resolver`}>{mr.titulo}</Link>
    <section className={s.fila} aria-label={mi.semana} data-avance={avance.familia.total}>
      {avance.familia.total > 0
        ? <AnilloAvance tamano="grande" nombre={nombreFiltro ?? ma.familia} alDia={avance.familia.alDia} proximas={avance.familia.proximas}
            vencidas={avance.familia.vencidas} destino="#avance-detalle" />
        : <div className={s.anilloVacio} role="img" aria-label={mi.sinPlazos}>
            <svg viewBox="0 0 124 124" aria-hidden="true"><circle cx="62" cy="62" r="50" fill="none" stroke="var(--borde)" strokeWidth="12" /></svg>
            <span>{mi.sinPlazos}</span>
          </div>}
      <dl className={s.leyenda}>{([[mi.alDia, avance.familia.alDia], [mi.proximas, avance.familia.proximas], [mi.vencidas, avance.familia.vencidas]] as const).map(([nombre, valor], i) =>
        <div key={nombre}><dt><span aria-hidden="true" className={`${s.punto} ${i === 1 ? s.puntoProximas : i === 2 ? s.puntoVencidas : ""}`} />{nombre}</dt><dd>{valor}</dd></div>)}</dl>
    </section>
    {/* Sin tareas en la semana no se repite «Sin plazos» por cada persona. */}
    {todas.familia.total > 0 && todas.personas.length > 0 && <section aria-label={ma.personasTitulo}>
      <div className={s.anillosPersonas}>{todas.personas.map(p => <AnilloAvance key={p.id} tamano="pequeno" nombre={p.nombre} color={p.color}
        alDia={p.cifras.alDia} proximas={p.cifras.proximas} vencidas={p.cifras.vencidas}
        destino={p.conTareas ? "#avance-" + p.id : `/familia/${familiaId}/persona?id=${p.id}`} />)}</div>
    </section>}
    {datos.casas && <CasasEnHoy familiaId={familiaId} personas={datos.casas} />}
    {!nadaEnSemana && <section aria-label={m.filtros} className={s.filtrosHoy}>
      <div className={s.opciones}>
        <Boton className={s.opcion} aria-pressed={!filtro.persona && !filtro.ambito} onClick={() => ponerFiltro(SIN_FILTRO)}>{m.todas}</Boton>
        {datos.personas.filter(p => conTareas.personas.has(p.id)).map(p =>
          <Boton key={p.id} className={s.opcion} aria-pressed={filtro.persona === p.id} aria-label={m.filtroPersona(p.nombre)}
            onClick={() => ponerFiltro(filtro.persona === p.id ? SIN_FILTRO : { persona: p.id, ambito: null })}>{p.nombre}</Boton>)}
        {datos.ambitos.filter(a => conTareas.ambitos.has(a.id)).map(a =>
          <Boton key={a.id} className={s.opcion} aria-pressed={filtro.ambito === a.id} aria-label={m.filtroAmbito(a.nombre)}
            onClick={() => ponerFiltro(filtro.ambito === a.id ? SIN_FILTRO : { persona: null, ambito: a.id })}>{a.nombre}</Boton>)}
      </div>
      {nombreFiltro && <p className={s.suave} role="status">{m.filtrado(nombreFiltro)}</p>}
    </section>}
    <section className={s.pila} aria-labelledby="te-toca-titulo" data-te-toca={listas.teToca.length}>
      <h2 id="te-toca-titulo" className={s.seccionTitulo}>{mi.teToca}</h2>
      {listas.teToca.length > 0
        ? <ul className={s.listaTareas}>{listas.teToca.map(t => fila(t, true))}</ul>
        : (!nadaEnSemana || conSugerencias) && <p className={s.suave}>{m.teTocaVacio}</p>}
      {datos.vencidasIncompletas && <p className={s.suave}>{m.vencidasIncompletas}</p>}
    </section>
    {intermedio}
    {/* Sin nombre accesible: «Esta semana» ya nombra la región del anillo; aquí basta el título. */}
    {nadaEnSemana ? vacio : listas.semana.length > 0 && <section className={s.pila} data-semana="">
      <h2 id="semana-titulo" className={s.seccionTitulo}>{m.estaSemana}</h2>
      {listas.semana.map(d => <div key={d.fecha} className={s.pila}>
        <h3 className={s.grupoTitulo}>{d.fecha === hoy ? m.hoy : d.fecha === sumarDias(hoy, 1) ? m.manana : mayuscula(dia(d.fecha))}</h3>
        <ul className={s.listaTareas}>{d.tareas.map(t => fila(t, false))}</ul>
      </div>)}
    </section>}
    {avance.grupos.length > 0 && <section className={`${s.pila} ${s.grupoAvance}`} id="avance-detalle" aria-labelledby="avance-detalle-titulo">
      <h2 id="avance-detalle-titulo" className={s.seccionTitulo}>{ma.detalleTitulo}</h2>
      <p className={s.suave}>{ma.detalleAyuda}</p>
      {avance.grupos.map(g => <div key={g.id} id={"avance-" + g.id} className={`${s.pila} ${s.grupoAvance}`}>
        <h3 className={s.grupoTitulo}>{g.nombre}</h3>
        <ul className={`${s.lista} ${s.listaRecordatorios}`}>{g.tareas.map(t => <li key={t.id} className={s.capturaGuardada} data-tramo={t.tramo}>
          <p className={s.capturaTitulo}>{t.titulo}</p>
          <EstadoTramo tramo={t.tramo} />
          <p className={s.recordatorioDato}>{ma.plazo(t.cuando)}</p>
        </li>)}</ul>
      </div>)}
    </section>}
    {hoja && tareaHoja && <HojaTarea key={hoja.id + hoja.modo} hoja={hoja} tarea={tareaHoja} hoy={hoy}
      ambito={tareaHoja.ambito_id ? ambitos.get(tareaHoja.ambito_id) ?? null : null}
      persona={tareaHoja.persona_a_cargo_id ? personas.get(tareaHoja.persona_a_cargo_id)?.nombre ?? null : null}
      quien={tareaHoja.ejecutor_id ? tareaHoja.ejecutor_id === yo ? m.tu : integrantes.get(tareaHoja.ejecutor_id) ?? null : null}
      cuando={cuando(tareaHoja, true)} cambiarVista={vista => ponerHoja({ ...hoja, vista })} cerrar={cerrarHoja}
      pagar={!!fichaDe(tareaHoja.id)}
      hecho={() => { ponerHoja(null); if (fichaDe(tareaHoja.id)) abrirPago(tareaHoja.id); else hecho(tareaHoja.id); }} posponer={() => { ponerHoja(null); posponer(tareaHoja.id); }}
      descartar={() => { ponerHoja(null); cambiar(tareaHoja.id, { accion: "descartar" }); }}
      editar={titulo => { ponerHoja(null); if (titulo.trim() !== tareaHoja.titulo) cambiar(tareaHoja.id, { accion: "editar", titulo }); }}
      elegirPlazo={(f, h) => elegirPlazo(tareaHoja.id, f, h)} />}
    {pagando && (() => {
      const t = porId.get(pagando.id), f = fichaDe(pagando.id);
      const guardados = datos.pagos?.pagos ?? [];
      return t && f ? <HojaPago key={pagando.id} familiaId={familiaId} cuentaId={cuentaId} tarea={{ ...t, revision: pagando.revision }} ficha={f}
        pagos={[...anotados.filter(a => !guardados.some(g => g.id === a.id)), ...guardados]} integrantes={datos.integrantes} yo={yo} cerrar={() => ponerPagando(null)} alPagar={pagado} /> : null;
    })()}
    {siguiente && <HojaProxima hoy={hoy} meses={siguiente.meses} elegir={cerrarSiguiente} cerrar={() => cerrarSiguiente(null)} />}
    {aviso && <div className={`${s.aviso} ${s.avisoDeshacer}`} role="status" aria-live="polite" data-aviso-hoy="">
      <span>{aviso.texto}</span>
      <span className={s.avisoAcciones}>
        {aviso.otraFecha && <button type="button" onClick={otraFecha}>{m.otraFecha}</button>}
        {aviso.deshacer && <button type="button" onClick={deshacer}>{m.deshacer}</button>}
        {aviso.reintentar && <button type="button" onClick={() => { const e = aviso.reintentar!; mostrar(null); enviar(e); }}>{m.reintentar}</button>}
      </span>
    </div>}
  </>;
}

function EstadoTramo({ tramo }: { tramo: TareaContada["tramo"] }) {
  return <p className={s.recordatorioDato}>
    {tramo === "al_dia" ? <Icono tipo="hecho" /> : tramo === "vencida" ? <Icono tipo="reloj" /> : <span aria-hidden="true" className={`${s.punto} ${s.puntoProximas}`} />}
    {ma.estado[tramo]}
  </p>;
}

function HojaTarea({ hoja, tarea, hoy, ambito, persona, quien, cuando, cambiarVista, cerrar, hecho, pagar = false, posponer, descartar, editar, elegirPlazo }: {
  hoja: Hoja; pagar?: boolean; tarea: TareaHoy; hoy: string; ambito: AmbitoEnHoy | null; persona: string | null; quien: string | null; cuando: string;
  cambiarVista: (v: Hoja["vista"]) => void; cerrar: () => void; hecho: () => void; posponer: () => void; descartar: () => void;
  editar: (titulo: string) => void; elegirPlazo: (fecha: string | null, hora: string | null) => void;
}) {
  const [titulo, ponerTitulo] = useState(tarea.titulo);
  const [fecha, ponerFecha] = useState(tarea.plazo_fecha ?? hoy);
  const [hora, ponerHora] = useState(tarea.plazo_hora?.slice(0, 5) ?? "");
  const [eligiendo, ponerEligiendo] = useState(false);
  const abiertaTarea = abierta(tarea);
  const valores = <dl className={s.valoresTarea}>
    <div><dt>{m.plazo}</dt><dd>{abiertaTarea && !hoja.posponiendo
      ? <button type="button" className={s.valorEditable} onClick={() => cambiarVista("plazo")}>{cuando}<Icono tipo="editar" /></button> : cuando}</dd></div>
    <div><dt>{m.personaACargo}</dt><dd>{persona ?? m.sinDato}</dd></div>
    <div><dt>{m.ambito}</dt><dd>{ambito?.nombre ?? m.sinDato}</dd></div>
    <div><dt>{m.quienLoHace}</dt><dd>{quien ?? m.sinDato}</dd></div>
  </dl>;
  const volver = <Boton texto className={s.volverHoja} onClick={() => hoja.posponiendo ? cerrar() : cambiarVista("inicio")}><Icono tipo="volver" />{m.volver}</Boton>;
  // Para «Otra fecha» (posponer) no se ofrece «Hoy» ni «Sin plazo».
  const opciones: [string, string | null][] = [
    ...(!hoja.posponiendo ? [[m.hoy, hoy] as [string, string]] : []), [m.manana, sumarDias(hoy, 1)], [m.en3Dias, sumarDias(hoy, 3)], [m.proximaSemana, proximoLunes(hoy)],
    ...(!ambito?.exigePlazo && !hoja.posponiendo ? [[m.sinPlazo, null] as [string, null]] : []),
  ];
  const horaActual = tarea.plazo_hora;
  return <HojaInferior titulo={hoja.vista === "plazo" ? (hoja.posponiendo ? m.otraFecha : m.cambiarPlazo) : hoja.vista === "titulo" ? m.editar : hoja.modo === "menu" ? m.menu : m.detalle} cerrar={cerrar}>
    {hoja.vista === "inicio" && <div className={s.pila}>
      {hoja.modo === "detalle" && abiertaTarea
        ? <button type="button" className={`${s.valorEditable} ${s.tituloHojaTarea}`} data-enfoque-inicial="" onClick={() => cambiarVista("titulo")}>{tarea.titulo}<Icono tipo="editar" /></button>
        : <p className={s.tituloHojaTarea}>{tarea.titulo}</p>}
      {valores}
      <ContactoDeTarea tareaId={tarea.id} titulo={tarea.titulo} plazo={tarea.plazo_fecha}/>
      {abiertaTarea && (hoja.modo === "detalle"
        ? <div className={s.opciones}>
            <Boton className={s.botonHecho} onClick={hecho}><Icono tipo={pagar ? "pagos" : "hecho"} />{pagar ? mp.pagar : m.hecho}</Boton>
            <Boton onClick={posponer}>{m.posponer}</Boton>
            {tarea.plazo_fecha !== null && tarea.plazo_fecha < hoy && <Boton onClick={() => cambiarVista("plazo")}>{m.cambiarPlazo}</Boton>}
            <Boton texto onClick={descartar}>{m.descartar}</Boton>
          </div>
        : <div className={s.menuTarea} role="group" aria-label={m.menu}>
            <Boton texto data-enfoque-inicial="" onClick={() => cambiarVista("titulo")}><Icono tipo="editar" />{m.editar}</Boton>
            <Boton texto onClick={() => cambiarVista("plazo")}><Icono tipo="reloj" />{m.cambiarPlazo}</Boton>
            <Boton texto onClick={descartar}><Icono tipo="basurero" />{m.descartar}</Boton>
          </div>)}
    </div>}
    {hoja.vista === "titulo" && <form className={s.pila} onSubmit={e => { e.preventDefault(); if (titulo.trim()) editar(titulo); }}>
      {volver}
      <label className={s.campo}><span>{m.titulo}</span>
        <input autoFocus className={s.entradaCampo} value={titulo} maxLength={LARGO_TITULO} onChange={e => ponerTitulo(e.target.value)} aria-invalid={!titulo.trim()} />
      </label>
      <Boton principal type="submit" disabled={!titulo.trim()}>{m.guardar}</Boton>
    </form>}
    {hoja.vista === "plazo" && <div className={s.pila}>
      {!hoja.posponiendo && volver}
      {/* Opciones de un toque: elegir guarda al instante (guía §7.10). */}
      <div className={s.opciones} role="group" aria-label={m.plazo}>
        {opciones.map(([nombre, f]) => <Boton key={nombre} className={s.opcion} aria-pressed={!eligiendo && f === tarea.plazo_fecha}
          onClick={() => elegirPlazo(f, f ? horaActual : null)}>{nombre}</Boton>)}
        <Boton className={s.opcion} aria-pressed={eligiendo} aria-expanded={eligiendo} onClick={() => ponerEligiendo(v => !v)}>{m.elegirFecha}</Boton>
      </div>
      {eligiendo && <form className={s.pila} onSubmit={e => { e.preventDefault(); if (fecha) elegirPlazo(fecha, hora || null); }}>
        <label className={s.campo}><span>{m.fecha}</span>
          <input autoFocus type="date" className={s.entradaCampo} value={fecha} min={hoja.posponiendo ? sumarDias(hoy, 1) : undefined} required onChange={e => ponerFecha(e.target.value)} /></label>
        <label className={s.campo}><span>{m.hora}</span>
          <input type="time" className={s.entradaCampo} value={hora} onChange={e => ponerHora(e.target.value)} /></label>
        <Boton principal type="submit" disabled={!fecha}>{m.guardar}</Boton>
      </form>}
    </div>}
  </HojaInferior>;
}
