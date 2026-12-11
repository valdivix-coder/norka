"use client";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "@/components/interfaz/Enlace";
import { AvatarPersona, Boton, Vacio } from "@/components/interfaz/Elementos";
import { Icono } from "@/components/Icono";
import { MINIMO_LETRAS, POR_GRUPO, buscar, leerRecientes, normalizar, recordarBusqueda, type GrupoBusqueda } from "@/core/usecases/buscar";
import type { EntradaBuscar } from "@/lib/familia/buscar-presentacion";
import { interfaz as m, buscarFamilia as mb } from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";

// Últimas búsquedas: solo en este teléfono (no se envían al servidor ni a terceros).
const clave = (familiaId: string) => "remo-busquedas:" + familiaId;
const EVENTO = "remo-busquedas";
function leer(familiaId: string) { try { return localStorage.getItem(clave(familiaId)) ?? "[]"; } catch { return "[]"; } }
function guardar(familiaId: string, lista: string[]) {
  try { if (lista.length) localStorage.setItem(clave(familiaId), JSON.stringify(lista)); else localStorage.removeItem(clave(familiaId)); } catch { /* sin almacenamiento: no se recuerda */ }
  window.dispatchEvent(new Event(EVENTO));
}
function escuchar(cambio: () => void) {
  window.addEventListener(EVENTO, cambio); window.addEventListener("storage", cambio);
  return () => { window.removeEventListener(EVENTO, cambio); window.removeEventListener("storage", cambio); };
}

function Resultado({ e, abierto, alternar, elegir }: { e: EntradaBuscar; abierto: boolean; alternar: () => void; elegir: () => void }) {
  if (e.enlace) return <li><Link href={e.enlace} onClick={elegir} className={`${s.filaLista} ${s.enlaceFila} ${s.resultadoBusqueda}`}>
    {e.avatar && <AvatarPersona nombre={e.avatar.nombre} tipo={e.avatar.tipo} color={e.avatar.color} />}
    <span>{e.titulo}</span><Icono tipo="siguiente" />
  </Link>{e.lineas.length > 0 && <p className={s.suave}>{e.lineas.join(" · ")}</p>}</li>;
  const id = "detalle-" + e.grupo + "-" + e.id;
  return <li>
    <button type="button" className={`${s.filaLista} ${s.enlaceFila} ${s.resultadoBusqueda}`} aria-expanded={abierto} aria-controls={id}
      onClick={() => { if (!abierto) elegir(); alternar(); }}>
      <span>{e.titulo}</span><Icono tipo="siguiente" />
    </button>
    <div id={id} hidden={!abierto} className={s.detalleBusqueda}>
      {e.lineas.map((l, i) => <p key={i} className={s.recordatorioDato}>{l}</p>)}
    </div>
  </li>;
}

export function BuscarFamilia({ familiaId, entradas, disponible, incompleto }: {
  familiaId: string; entradas: EntradaBuscar[]; disponible: boolean; incompleto: boolean;
}) {
  const [consulta, escribir] = useState("");
  const [abiertos, abrir] = useState<Set<string>>(() => new Set());
  const [ampliados, ampliar] = useState<Set<GrupoBusqueda>>(() => new Set());
  const campo = useRef<HTMLInputElement>(null);
  const crudo = useSyncExternalStore(escuchar, () => leer(familiaId), () => "[]");
  const recientes = useMemo(() => { try { return leerRecientes(JSON.parse(crudo)); } catch { return []; } }, [crudo]);
  const grupos = useMemo(() => buscar(entradas, consulta), [entradas, consulta]);
  const total = grupos.reduce((n, g) => n + g.total, 0);
  const activa = normalizar(consulta).length >= MINIMO_LETRAS;
  // §6.17: la búsqueda se abre con el teclado listo (después de que la cabecera ubique el foco).
  useEffect(() => { campo.current?.focus({ preventScroll: true }); }, []);
  const recordar = () => guardar(familiaId, recordarBusqueda(recientes, consulta));
  const cambiar = (v: string) => { escribir(v); abrir(new Set()); ampliar(new Set()); };
  return <div className={s.pila}>
    <form role="search" onSubmit={ev => { ev.preventDefault(); recordar(); campo.current?.blur(); }}>
      <label className={s.campo}><span className={s.soloLector}>{m.campoBuscar}</span>
        <input ref={campo} type="search" className={s.entradaCampo} placeholder={m.campoBuscar} value={consulta}
          autoComplete="off" enterKeyHint="search" maxLength={80} onChange={ev => cambiar(ev.target.value)} /></label>
    </form>
    {!disponible && <p className={s.suave} role="status">{mb.noDisponible}</p>}
    {disponible && incompleto && <p className={s.suave}>{mb.incompleto}</p>}
    <div aria-live="polite" className={s.soloLector}>{activa ? mb.resumen(total) : ""}</div>
    {!activa ? (recientes.length > 0
      ? <section className={s.pila} aria-labelledby="busquedas-recientes">
          <h2 id="busquedas-recientes" className={s.seccionTitulo}>{mb.recientes}</h2>
          <ul className={`${s.lista} ${s.listaRecordatorios}`}>{recientes.map(r => <li key={r}>
            <button type="button" className={`${s.filaLista} ${s.enlaceFila} ${s.resultadoBusqueda}`} onClick={() => { cambiar(r); campo.current?.focus(); }}>
              <Icono tipo="reloj" /><span>{r}</span></button>
          </li>)}</ul>
          <Boton texto onClick={() => guardar(familiaId, [])}>{mb.borrarRecientes}</Boton>
        </section>
      : <Vacio tipo="buscar" titulo={m.sinBusqueda} ayuda={mb.ayuda} />)
    : grupos.length ? grupos.map(g => {
        const todos = ampliados.has(g.grupo);
        const visibles = todos ? g.entradas : g.entradas.slice(0, POR_GRUPO);
        return <section key={g.grupo} className={s.pila} aria-labelledby={"grupo-" + g.grupo} data-grupo={g.grupo}>
          <h2 id={"grupo-" + g.grupo} className={s.grupoTitulo}>{mb.grupos[g.grupo]} <span className={s.suave}>({g.total})</span></h2>
          <ul className={`${s.lista} ${s.listaRecordatorios}`}>{visibles.map(e => <Resultado key={e.id} e={e}
            abierto={abiertos.has(e.grupo + e.id)} elegir={recordar}
            alternar={() => abrir(a => { const n = new Set(a); if (!n.delete(e.grupo + e.id)) n.add(e.grupo + e.id); return n; })} />)}</ul>
          {g.total > POR_GRUPO && <Boton texto aria-expanded={todos}
            onClick={() => ampliar(a => { const n = new Set(a); if (!n.delete(g.grupo)) n.add(g.grupo); return n; })}>
            {todos ? mb.verMenos : mb.verMas(g.total - POR_GRUPO)}</Boton>}
        </section>;
      })
    : <Vacio tipo="buscar" titulo={m.sinResultados} ayuda={m.ajustarBusqueda}>
        <Boton onClick={() => { cambiar(""); campo.current?.focus(); }}>{m.limpiar}</Boton>
      </Vacio>}
  </div>;
}
