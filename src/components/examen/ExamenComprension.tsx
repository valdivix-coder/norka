"use client";
// V8-8 · Modo examen: la persona escribe o dicta una frase y elige, desde cero, la respuesta correcta.
// No hay IA ni motor que proponga nada (así el examen no se inclina hacia ninguna versión) y no se crean tareas.
import { useRef, useState, useTransition } from "react";
import { Boton } from "@/components/interfaz/Elementos";
import { GrabadoraVoz } from "@/components/laboratorio/GrabadoraVoz";
import { useDictado } from "@/components/voz/useDictado";
import { borrarFraseExamenAccion, guardarFraseExamenAccion } from "@/app/familia/examen-acciones";
import { CUPOS_EXAMEN, GRUPOS_EXAMEN, INTENCIONES_EXAMEN, LARGO_MAXIMO_EXAMEN, MAX_ACCIONES_EXAMEN, TIPOS_EXAMEN, TOPE_PROPIO_EXAMEN, TOTAL_EXAMEN, conteoPropio, grupoCompleto,
  grupoSugerido, miGrupoListo, miGrupoSugerido, parteExamen, repartoExamen, totalExamen,
  type GrupoExamen, type IntencionExamen, type TipoExamen } from "@/core/usecases/examen";
import type { EstadoExamen } from "@/data/examen-supabase";
import { examen as t } from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
import l from "@/components/laboratorio/laboratorio.module.css";
import e from "./examen.module.css";

import {SelloExamen} from "./SelloExamen";
import type {SelloVisible} from "@/app/familia/examen-acciones";

type Opcion = { id: string; nombre: string };
type Accion = { tipo: TipoExamen | null; persona_a_cargo_id: string | null; ejecutor_id: string | null; ambito_id: string | null; plazo_fecha: string; plazo_hora: string };
const accionVacia = (): Accion => ({ tipo: null, persona_a_cargo_id: null, ejecutor_id: null, ambito_id: null, plazo_fecha: "", plazo_hora: "" });

/** Una fila de opciones de un toque; «No lo dice» es una opción más y deja el dato vacío. */
function Elegir<V extends string>({ leyenda, opciones, valor, cambiar, noLoDice = true, deshabilitado = false }: {
  leyenda: string; opciones: readonly { valor: V; texto: string }[]; valor: V | null; cambiar: (v: V | null) => void; noLoDice?: boolean; deshabilitado?: boolean;
}) {
  return <fieldset className={`${s.grupo} ${e.campo}`} disabled={deshabilitado}>
    <legend>{leyenda}</legend>
    <div className={s.opciones}>
      {opciones.map(o => <button key={o.valor} type="button" className={`${s.boton} ${s.opcion}`} aria-pressed={valor === o.valor} onClick={() => cambiar(o.valor)}>{o.texto}</button>)}
      {noLoDice && <button type="button" className={`${s.boton} ${s.opcion}`} aria-pressed={valor === null} onClick={() => cambiar(null)}>{t.noLoDice}</button>}
    </div>
  </fieldset>;
}

function Hojas({ cerrar }: { cerrar: () => void }) {
  const [hoja, setHoja] = useState(0);
  const total = t.hojas.length, h = t.hojas[hoja];
  const titulo = useRef<HTMLHeadingElement>(null);
  const avanzar = () => { if (hoja === total - 1) { cerrar(); return; } setHoja(hoja + 1); requestAnimationFrame(() => titulo.current?.focus()); };
  return <section className={`${l.tarjeta} ${l.tarjetaPasos}`} aria-label={t.verHojas}>
    <div className={l.puntos} aria-hidden="true">{t.hojas.map((_, i) => <span key={i} className={l.puntoPaso} data-activo={i <= hoja} />)}</div>
    <p className={l.paso}>{t.pasoDe(hoja + 1, total)}</p>
    <div className={l.contenidoPaso}>
      <h2 className={l.titulo} ref={titulo} tabIndex={-1}>{h.titulo}</h2>
      <p className={l.bajada}>{h.texto}</p>
      <ul className={e.puntos}>{h.puntos.map(p => <li key={p}>{p}</li>)}</ul>
    </div>
    <div className={l.accionesAbajo}>
      <Boton principal className={s.ancho} onClick={avanzar}>{hoja === total - 1 ? t.empezar : t.siguiente}</Boton>
    </div>
  </section>;
}

export function ExamenComprension({ familiaId, cuentaId, hoy, personas, integrantes, yoId, ambitos, inicial, sello:inicialSello }: {
  familiaId: string; cuentaId: string; hoy: string; personas: readonly Opcion[]; integrantes: readonly Opcion[]; yoId: string; ambitos: readonly Opcion[]; inicial: EstadoExamen;sello:SelloVisible|null;
}) {
  const [estado, setEstado] = useState(inicial);
  const [sello,setSello]=useState(inicialSello);
  const [hojas, setHojas] = useState(inicial.propias.length === 0);
  const [grupo, setGrupo] = useState<GrupoExamen | null>(miGrupoSugerido(inicial.conteo, conteoPropio(inicial.propias)));
  const [texto, setTexto] = useState("");
  const [intencion, setIntencion] = useState<IntencionExamen | null>(null);
  const [acciones, setAcciones] = useState<Accion[]>([accionVacia()]);
  const [aviso, setAviso] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);
  const [ocupada, iniciar] = useTransition();
  const campo = useRef<HTMLTextAreaElement>(null);
  const voz = useDictado({ bloqueado: ocupada, alFinal: (frase) => { if (frase) setTexto(previo => [previo.trimEnd(), frase].filter(Boolean).join(" ")); } });
  const [seguir, setSeguir] = useState(false);
  const propio = conteoPropio(estado.propias), reparto = repartoExamen(estado.conteo, propio);
  const total = totalExamen(estado.conteo), completo = grupoSugerido(estado.conteo) === null;
  const listo = !!grupo && !grupoCompleto(estado.conteo, grupo) && texto.trim().length > 0 && texto.length <= LARGO_MAXIMO_EXAMEN && !!intencion && acciones.every(a => a.tipo !== null);

  const cambiarAccion = (i: number, cambio: Partial<Accion>) => setAcciones(xs => xs.map((a, j) => {
    if (j !== i) return a;
    const nueva = { ...a, ...cambio };
    // Una nota no lleva persona, quién ni ámbito: se limpian para que lo guardado sea coherente.
    return nueva.tipo === "nota" ? { ...nueva, persona_a_cargo_id: null, ejecutor_id: null, ambito_id: null } : nueva;
  }));
  const guardar = () => {
    if (!listo || ocupada) { setAviso({ tipo: "error", texto: t.faltan }); return; }
    setAviso(null);
    iniciar(async () => {
      try {
        const r = await guardarFraseExamenAccion(familiaId, cuentaId, { grupo, intencion, texto, elementos: acciones.map(a => ({ ...a, plazo_fecha: a.plazo_fecha || null, plazo_hora: a.plazo_hora || null })) });
        if (!r.ok) { setAviso({ tipo: "error", texto: t.errores[r.motivo] }); return; }
        setEstado(r.estado);
        setTexto(""); setIntencion(null); setAcciones([accionVacia()]);
        const suyas = conteoPropio(r.estado.propias), ahora = repartoExamen(r.estado.conteo, suyas);
        if (grupo && (grupoCompleto(r.estado.conteo, grupo) || miGrupoListo(r.estado.conteo, suyas, grupo))) setGrupo(miGrupoSugerido(r.estado.conteo, suyas));
        const n = totalExamen(r.estado.conteo);
        setAviso({ tipo: "ok", texto: n >= 50 ? t.completo : t.guardada(n, ahora.mias, ahora.miParte) });
        campo.current?.focus();
      } catch { setAviso({ tipo: "error", texto: t.errores.conexion }); }
    });
  };
  const borrar = (id: string) => iniciar(async () => {
    try {
      const r = await borrarFraseExamenAccion(familiaId, cuentaId, id);
      if (!r.ok) { setAviso({ tipo: "error", texto: t.errores[r.motivo] }); return; }
      setEstado(r.estado); if (!grupo || grupoCompleto(r.estado.conteo, grupo)) setGrupo(miGrupoSugerido(r.estado.conteo, conteoPropio(r.estado.propias))); setAviso({ tipo: "ok", texto: t.borrada });
    } catch { setAviso({ tipo: "error", texto: t.errores.conexion }); }
  });

  const progreso = <div className={e.progreso}>
    <p className={e.cifra}>{t.llevas(reparto.mias, reparto.miParte)}</p>
    <div className={e.barra} role="progressbar" aria-label={t.llevas(reparto.mias, reparto.miParte)} aria-valuemin={0} aria-valuemax={reparto.miParte} aria-valuenow={reparto.mias}><span style={{ width: `${reparto.miParte ? Math.min(100, reparto.mias / reparto.miParte * 100) : 100}%` }} /></div>
    <ul className={e.cupos}>
      <li><span>{t.otraPersona}</span><span>{t.cupo(reparto.otras, reparto.suParte)}</span></li>
      <li><span>{t.entreLasDos}</span><span>{t.progreso(total)}</span></li>
    </ul>
    {!sello && Math.max(reparto.mias, reparto.otras) > TOPE_PROPIO_EXAMEN && <p className={l.nota}>{t.errores.participacion}</p>}
    <ul className={e.cupos}>{GRUPOS_EXAMEN.map(g => <li key={g}><span>{t.grupos[g].nombre}</span><span>{t.cupoPropio(propio[g], ...parteExamen(propio[g], estado.conteo[g] - propio[g], CUPOS_EXAMEN[g]))} · {t.cupoTotal(estado.conteo[g], CUPOS_EXAMEN[g])}</span></li>)}</ul>
  </div>;

  if (hojas) return <div className={s.pila}>{progreso}<Hojas cerrar={() => setHojas(false)} /></div>;

  return <div className={s.pila}>
    {progreso}
    <Boton texto onClick={() => setHojas(true)}>{t.verHojas}</Boton>
    {aviso && <p className={`${l.estado} ${aviso.tipo === "error" ? l.error : ""}`} role={aviso.tipo === "error" ? "alert" : "status"}>{aviso.texto}</p>}
    {(completo||sello)&&<SelloExamen familiaId={familiaId} cuentaId={cuentaId} sello={sello} cambiar={setSello} retirado={r=>{setSello(null);setEstado(r);setSeguir(false);setGrupo(grupoSugerido(r.conteo));setAviso({tipo:"ok",texto:t.sello.retirado});}}/>}
    {!completo && !sello && reparto.listo && (!seguir || reparto.mias >= TOPE_PROPIO_EXAMEN) && <section className={l.tarjeta} aria-label={t.parteLista}>
      <h2 className={l.titulo}>{t.parteLista}</h2>
      <p className={l.bajada}>{t.parteFaltan(TOTAL_EXAMEN - total)}</p>
      {reparto.mias < TOPE_PROPIO_EXAMEN && <Boton texto onClick={() => setSeguir(true)}>{t.escribirMas}</Boton>}
    </section>}
    {!completo && !sello && (!reparto.listo || seguir && reparto.mias < TOPE_PROPIO_EXAMEN) && <section className={l.tarjeta} aria-label={t.frase}>
      <Elegir leyenda={t.grupo} noLoDice={false} valor={grupo} cambiar={setGrupo}
        opciones={GRUPOS_EXAMEN.filter(g => !grupoCompleto(estado.conteo, g)).map(g => ({ valor: g, texto: t.grupos[g].nombre }))} />
      {grupo && <p className={l.nota}>{t.grupos[grupo].ayuda}</p>}
      {grupo && !reparto.listo && miGrupoListo(estado.conteo, propio, grupo) && <p className={l.nota}>{t.grupoTuyoListo}</p>}
      <label className={e.campo}>
        <span className={e.etiqueta}>{t.frase}</span>
        <span className={l.nota}>{t.fraseAyuda}</span>
        <textarea ref={campo} className={l.campoTexto} value={voz.dictando ? [texto.trimEnd(), voz.parcial].filter(Boolean).join(" ") : texto} maxLength={LARGO_MAXIMO_EXAMEN}
          placeholder={grupo ? t.placeholders[grupo] : t.placeholder} onChange={ev => setTexto(ev.target.value)} disabled={ocupada || voz.dictando} />
      </label>
      <GrabadoraVoz voz={voz.controles} grabando={voz.escuchando} preparando={voz.preparando} niveles={voz.niveles} segundos={voz.segundos}
        abrir={() => campo.current?.focus()} bloqueada={ocupada} />
      <span role="status" className={voz.estadoPasajero ? s.soloLector : undefined}>{voz.estadoVoz}</span>
      <Elegir leyenda={t.intencion} noLoDice={false} valor={intencion} cambiar={setIntencion}
        opciones={INTENCIONES_EXAMEN.map(v => ({ valor: v, texto: t.intenciones[v] }))} />
      {/* La regla de oro, en lima, justo antes de marcar los datos (pedido de la propietaria). */}
      <aside className={e.reglaOro} aria-label={t.reglaOro.titulo}>
        <p className={e.reglaOroTitulo}>{t.reglaOro.titulo}</p>
        <p>{t.reglaOro[grupo ?? "diaria"]}</p>
      </aside>
      <p className={l.nota}>{t.hoy(hoy)}</p>
      {acciones.map((a, i) => <fieldset key={i} className={`${s.grupo} ${e.accion}`}>
        <legend className={e.etiqueta}>{t.accion(i + 1)}</legend>
        <Elegir leyenda={t.tipo} noLoDice={false} valor={a.tipo} cambiar={v => cambiarAccion(i, { tipo: v })}
          opciones={TIPOS_EXAMEN.map(v => ({ valor: v, texto: t.tipos[v] }))} />
        {a.tipo === "nota" ? <p className={l.nota}>{t.notaSinDatos}</p> : <>
          <Elegir leyenda={t.beneficia} valor={a.persona_a_cargo_id} cambiar={v => cambiarAccion(i, { persona_a_cargo_id: v })}
            opciones={personas.map(p => ({ valor: p.id, texto: p.nombre }))} />
          <Elegir leyenda={t.quien} valor={a.ejecutor_id} cambiar={v => cambiarAccion(i, { ejecutor_id: v })}
            opciones={integrantes.filter(p => !(a.tipo === "propuesta" && p.id === yoId)).map(p => ({ valor: p.id, texto: p.id === yoId ? t.yo(p.nombre) : p.nombre }))} />
          <Elegir leyenda={t.ambito} valor={a.ambito_id} cambiar={v => cambiarAccion(i, { ambito_id: v })}
            opciones={ambitos.map(p => ({ valor: p.id, texto: p.nombre }))} />
        </>}
        <div className={e.fechaHora}>
          <label className={s.campo}><span>{t.fecha}</span>
            <input className={s.entradaCampo} type="date" value={a.plazo_fecha} onChange={ev => cambiarAccion(i, { plazo_fecha: ev.target.value })} /></label>
          <label className={s.campo}><span>{t.hora}</span>
            <input className={s.entradaCampo} type="time" value={a.plazo_hora} onChange={ev => cambiarAccion(i, { plazo_hora: ev.target.value })} /></label>
        </div>
        {(a.plazo_fecha || a.plazo_hora) && <Boton texto onClick={() => cambiarAccion(i, { plazo_fecha: "", plazo_hora: "" })}>{t.noLoDice}: {t.fecha.toLowerCase()} {t.hora.toLowerCase()}</Boton>}
        {acciones.length > 1 && <Boton texto onClick={() => setAcciones(xs => xs.filter((_, j) => j !== i))}>{t.quitar}</Boton>}
      </fieldset>)}
      {acciones.length < MAX_ACCIONES_EXAMEN && <Boton onClick={() => setAcciones(xs => [...xs, accionVacia()])}>{t.agregar}</Boton>}
      <Boton principal className={s.ancho} onClick={guardar} disabled={ocupada} aria-disabled={!listo}>{ocupada ? t.guardando : t.guardar}</Boton>
    </section>}
    <section className={l.bloque} aria-label={t.mias}>
      <h2 className={l.titulo}>{t.mias}</h2>
      <p className={l.nota}>{t.miasAyuda}</p>
      {estado.propias.length === 0 ? <p className={l.bajada}>{t.sinMias}</p> :
        <ol className={e.lista}>{estado.propias.map(p => <li key={p.id}>
          <span className={e.textoFrase}>{p.texto}</span>
          <span className={l.nota}>{t.grupos[p.grupo].nombre}</span>
          {!sello&&<Boton texto onClick={() => borrar(p.id)} disabled={ocupada} aria-label={t.borrarEtiqueta(p.texto)}>{t.borrar}</Boton>}
        </li>)}</ol>}
    </section>
  </div>;
}
