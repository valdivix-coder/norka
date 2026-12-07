"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { GrabadoraVoz } from "./GrabadoraVoz";
import { MUESTRAS_ONDA } from "@/data/medir-voz";
import type { CodigoErrorVoz } from "@/core/ports/voz";
import { vozWeb } from "@/data/voz-web";
import type { SesionVoz } from "@/core/ports/voz";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Boton } from "@/components/interfaz/Elementos";
import { guardarEvaluacionAccion, interpretarLaboratorioAccion, type Catalogo } from "@/app/laboratorio/acciones";
import { PENDIENTE, POR_DEFINIR } from "@/core/usecases/laboratorio-evaluacion";
import { faltantes, LARGO_MAXIMO_LABORATORIO, type FilaLaboratorio } from "@/core/usecases/laboratorio-filas";
import { laboratorio as t } from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
import l from "./laboratorio.module.css";
import { mostrarFecha, mostrarMonto } from "./presentacion";

type Estado = "abierta" | "confirmada" | "descartada";
type Motivo = keyof typeof t.errores;
type Campo = "titulo" | "persona" | "quien" | "ambito" | "cuando" | "monto";

// L-3/L-3e: escribir una orden inventada, ver lo que entendió Remo, completar lo que falta, corregir y confirmar
// o descartar en simulación. Las correcciones quedan marcadas; L-4 las guardará para medir y mejorar.
export function CapturaLaboratorio({ familiaId }: { familiaId: string }) {
  const router=useRouter();
  const [medicion,setMedicion]=useState<{version:string;interpretacionMs:number;inicioRevision:number;ensayoId:string}|null>(null);
  const [grave,setGrave]=useState<"si"|"no"|"indeterminado"|null>(null);
  const [faltoAccion,setFaltoAccion]=useState<"si"|"no"|null>(null);
  const [origen,setOrigen]=useState<"comprension"|"presentacion"|"entrada"|"indeterminado">("indeterminado");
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
  const [veredicto, setVeredicto] = useState<"bien" | "en_parte" | "no" | null>(null);
  const [falto, setFalto] = useState("");
  const [envio, setEnvio] = useState<"no" | "enviando" | "ok" | "error">("no");
  const enLinea = useSyncExternalStore(
    (avisar) => { window.addEventListener("online", avisar); window.addEventListener("offline", avisar); return () => { window.removeEventListener("online", avisar); window.removeEventListener("offline", avisar); }; },
    () => navigator.onLine, () => true);
  const [indicador, setIndicador] = useState<{ total: number; fieles: number; porcentaje: number } | null>(null);

  const tituloGuardado = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (envio === "ok") tituloGuardado.current?.focus(); }, [envio]);

  const campo = useRef<HTMLTextAreaElement>(null);
  const sesion = useRef<SesionVoz | null>(null);
  const [dictando, setDictando] = useState(false);
  const [nivel,setNivel]=useState<readonly number[]>([]);
  const [segundos,setSegundos]=useState(0);
  const [escuchando,setEscuchando]=useState(false);
  useEffect(()=>{if(!escuchando)return;const inicio=performance.now();const reloj=setInterval(()=>setSegundos(Math.floor((performance.now()-inicio)/1000)),200);return ()=>clearInterval(reloj);},[escuchando]);
  const detenerMedidor=useCallback(()=>{setEscuchando(false);setNivel([]);setSegundos(0);},[]);
  const [estadoVoz, setEstadoVoz] = useState("");
  const [parcial,setParcial]=useState("");
  // Sin medidor de amplitud (iPhone: el reconocimiento tiene el micrófono en exclusiva), la onda se mueve con la
  // voz reconocida: cada palabra nueva levanta barras y el resto avanza hacia la izquierda. No es amplitud inventada.
  const [actividad,setActividad]=useState<readonly number[]>([]);
  const largoParcial=useRef(0);
  useEffect(()=>{if(!escuchando)return;
    const reloj=setInterval(()=>setActividad(xs=>[...xs,0.04].slice(-MUESTRAS_ONDA)),90);return ()=>clearInterval(reloj);},[escuchando]);
  const registrarParcial=(frase:string)=>{setParcial(frase);const d=frase.length-largoParcial.current;largoParcial.current=frase.length;if(d<=0)return;
    const barras=Array.from({length:Math.min(6,1+Math.floor(d/4))},(_,i)=>Math.min(1,0.35+d/18-i*0.08));
    setActividad(xs=>[...xs,...barras].slice(-MUESTRAS_ONDA));};
  const cancelarDictado = useCallback(() => {
    detenerMedidor();
    sesion.current?.cancelar();
    sesion.current = null;
    setDictando(false);
    setEstadoVoz("");setParcial("");
  },[detenerMedidor]);
  useEffect(() => {
    const alOcultar = () => { if (document.hidden) cancelarDictado(); };
    document.addEventListener("visibilitychange", alOcultar);
    return () => {
      document.removeEventListener("visibilitychange", alOcultar);
      sesion.current?.cancelar();
    };
  }, [cancelarDictado]);

  const iniciarDictado = () => {
    if (sesion.current || ocupada) return false;
    setParcial("");setEstadoVoz(t.preparandoMicrofono);
    let finalizada = false;
    const finalizar = (frase: string, error: boolean, codigo?: CodigoErrorVoz) => {
      if (finalizada) return;
      finalizada = true;
      detenerMedidor();
      sesion.current = null;
      setDictando(false);setParcial("");
      if (frase) setTexto(previo => [previo.trimEnd(), frase].filter(Boolean).join(" "));
      setEstadoVoz(error ? (codigo ? t.erroresDictado[codigo] ?? t.errorDictado : t.errorDictado) + (codigo ? ` (${codigo})` : "") : "");
    };
    try {
      const nuevaSesion = vozWeb.iniciar({
        inicio:()=>{setActividad([]);largoParcial.current=0;setEscuchando(true);setEstadoVoz(t.dictando);},
        niveles:setNivel,
        texto: registrarParcial,
        fin: frase => finalizar(frase, false),
        error: (frase, codigo) => finalizar(frase, true, codigo),
      });
      if (finalizada) return false;
      sesion.current = nuevaSesion;
      setDictando(true);
      return true;
    } catch {
      setEstadoVoz(t.errorDictado);
      return false;
    }
  };

  const interpretar = () => {
    setError(null);
    // Sin conexión no se llama al servidor: la orden queda escrita y se avisa (antes, la falla de red
    // escapaba como excepción y Next mostraba su pantalla genérica en inglés).
    if (!enLinea) { setError("sin_conexion"); return; }
    iniciar(async () => {
      let r: Awaited<ReturnType<typeof interpretarLaboratorioAccion>>;
      try { r = await interpretarLaboratorioAccion(familiaId, texto); }
      catch { setError(typeof navigator !== "undefined" && !navigator.onLine ? "sin_conexion" : "fallo"); return; }
      if (!r.ok) { setError(r.motivo); return; }
      setMedicion({version:r.version,interpretacionMs:r.interpretacionMs,inicioRevision:performance.now(),ensayoId:r.ensayoId});setGrave(null);setFaltoAccion(null);setOrigen("indeterminado");
      interaccionesRevision.current=0;intentosEnvio.current=0;confirmacionesRevision.current=0;clicsHastaCerrarRevision.current=undefined;
      setOriginales(r.filas); setFilas(r.filas.map((f) => ({ ...f }))); setCatalogo(r.catalogo);
      setProtegidos(r.protegidos); setModelo(r.modelo); setEditando(null);
      setVeredicto(null); setFalto(""); setEnvio("no");
      setEstados(Object.fromEntries(r.filas.map((f) => [f.id, "abierta" as Estado])));
    });
  };
  const marcar = (id: string, e: Estado) => { if(e==="confirmada")confirmacionesRevision.current++; if(filas.every(f=>f.id===id||estados[f.id]!=="abierta"))clicsHastaCerrarRevision.current=Math.max(1,Math.min(10000,interaccionesRevision.current)); setEstados((x) => ({ ...x, [id]: e })); setEditando(null); };
  // Un solo toque para aceptar todas las propuestas abiertas (guía 4.0 §7.1: un principal por pantalla).
  const confirmarTodas = () => { const abiertas=filas.filter(f=>estados[f.id]==="abierta"); confirmacionesRevision.current+=abiertas.length; clicsHastaCerrarRevision.current=Math.max(1,Math.min(10000,interaccionesRevision.current)); setEstados((x)=>({...x,...Object.fromEntries(abiertas.map(f=>[f.id,"confirmada" as Estado]))})); setEditando(null); };
  const cambiar = (id: string, campo: Campo, valor: string | null) =>
    setFilas((xs) => xs.map((f) => (f.id === id ? { ...f, [campo]: valor === "" ? null : valor } : f)));
  const alternarPago = (id: string) => setFilas((xs) => xs.map((f) => (f.id === id ? { ...f, esPago: !f.esPago } : f)));
  const interaccionesRevision=useRef(0);
  const intentosEnvio=useRef(0);
  const confirmacionesRevision=useRef(0);
  const clicsHastaCerrarRevision=useRef<number|undefined>(undefined);
  const enviando = useRef(false);
  const enviar = () => {
    if (!veredicto || !originales || enviando.current || !listoParaEnviar) return;
    enviando.current = true;
    intentosEnvio.current++;
    setEnvio("enviando");
    iniciar(async () => {
      try {
      const r = await guardarEvaluacionAccion({ ensayoId:medicion?.ensayoId, familiaId, texto, modelo, propuesta: originales, final: filas, estados, veredicto, falto, medicion:medicion?{version:medicion.version,interpretacionMs:medicion.interpretacionMs,revisionMs:Math.min(86400000,Math.round(performance.now()-medicion.inicioRevision)),grave:graveFinal??"indeterminado",origen,faltoAccion:faltoAccion??undefined,interaccionesRevision:Math.min(10000,interaccionesRevision.current),intentosEnvio:Math.min(10000,intentosEnvio.current),confirmacionesRevision:Math.min(10000,confirmacionesRevision.current),clicsHastaCerrarRevision:clicsHastaCerrarRevision.current}:undefined });
      if (r.ok) { setEnvio("ok"); setIndicador(r.indicador); router.refresh(); } else setEnvio("error");
      } catch { setEnvio("error"); } finally { enviando.current = false; }
    });
  };
  const reiniciar = () => { setOriginales(null); setFilas([]); setTexto(""); setError(null); setEnvio("no"); };
  const corregida = (f: FilaLaboratorio) => {
    const o = originales?.find((x) => x.id === f.id);
    return !!o && (["titulo", "persona", "quien", "ambito", "cuando", "monto", "tipo", "recurrencia", "esPago"] as const).some((c) => o[c] !== f[c]);
  };

  if (!originales) return (
    <section className={l.tarjeta} aria-label={t.cabeza}>
      <div className={l.bloque}>
        <h2 className={l.titulo}>{t.cabeza}</h2>
        <p className={l.bajada}>{t.ayuda}</p>
      </div>
      <textarea ref={campo} className={l.campoTexto} value={dictando?[texto.trimEnd(),parcial].filter(Boolean).join(" "):texto} maxLength={LARGO_MAXIMO_LABORATORIO} placeholder={t.placeholder}
        onChange={(e) => setTexto(e.target.value)} aria-label={t.cabeza} disabled={ocupada || dictando} />
      {!ocupada && <>
        <GrabadoraVoz voz={{ disponible: vozWeb.disponible, iniciar: iniciarDictado,
          terminar: () => { setEscuchando(false); setEstadoVoz(t.terminandoDictado); sesion.current?.terminar(); }, cancelar: cancelarDictado }}
          grabando={escuchando} preparando={dictando && !escuchando} niveles={nivel.length ? nivel : actividad} segundos={segundos}
          abrir={() => { campo.current?.focus(); if (!vozWeb.disponible()) setEstadoVoz(t.errorDictado); }} />{/* Los estados pasajeros (preparando, escuchando, terminando) ya se ven en la pista de la grabadora:
              se anuncian solo al lector de pantalla para que nada aparezca ni desaparezca bajo el botón. */}
          <span role="status" className={dictando || !estadoVoz || ([t.dictando, t.terminandoDictado, t.preparandoMicrofono] as string[]).includes(estadoVoz) ? s.soloLector : undefined}>{estadoVoz || (dictando?t.dictando:"")}</span>
      </>}
      {texto.length > LARGO_MAXIMO_LABORATORIO && <p role="alert">{t.ordenLarga}</p>}

      <div className={l.pie}>
        <Boton texto onClick={() => setTexto(t.ejemplo.replace(/[«»]/g, ""))} disabled={ocupada || dictando}>{t.usarEjemplo}</Boton>
        <span>{t.contador(texto.length, LARGO_MAXIMO_LABORATORIO)}</span>
      </div>
      {!enLinea && <p className={l.franjaSinConexion} role="status"><span aria-hidden="true" />{t.sinConexionInterpretar}</p>}
      {error && <p className={`${l.estado} ${l.error}`} role="alert">{t.errores[error]}</p>}
      <Boton principal className={`${s.ancho} ${l.avanzar}`} onClick={interpretar} disabled={ocupada || dictando || !texto.trim() || texto.length > LARGO_MAXIMO_LABORATORIO}>
        {ocupada ? t.interpretando : t.interpretar}
      </Boton>
      <span className={s.soloLector} role="status">{ocupada ? t.interpretando : ""}</span>
      {ocupada && <div className={l.silueta} aria-hidden="true"><span /><span /><span /></div>}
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
  const abiertas = filas.filter((f) => estados[f.id] === "abierta");
  const confirmablesJuntas = abiertas.length > 1 && abiertas.every((f) => !f.porRevisar && faltantes(f).length === 0);
  // Sin cambios, sin descartes y «Sí»: no hubo dato equivocado listo para confirmar, luego no hubo error grave.
  const sinProblemas = veredicto === "bien" && nCorregidas === 0 && filas.every((f) => estados[f.id] !== "descartada");
  const graveFinal = grave ?? (sinProblemas ? "no" : null);
  const listoParaEnviar = !!veredicto && faltoAccion !== null && graveFinal !== null;

  return (
    <div className={s.pila} data-sin-actualizar onClickCapture={e=>{if(envio!=="ok"&&e.target instanceof Element&&e.target.closest("button,input,select,textarea")&&!e.target.closest("[data-enviar-evaluacion]"))interaccionesRevision.current++;}}>
      {envio === "ok" && (
        <section className={`${l.tarjeta} ${l.calificacion}`} aria-labelledby="evaluacion-guardada">
          <h2 id="evaluacion-guardada" ref={tituloGuardado} tabIndex={-1} className={l.titulo}>{t.enviada}</h2>
          <p className={l.estado}>{t.resumenEnvio}</p>
          {indicador && indicador.total > 0 && <p className={l.indicador}>{t.indicador(indicador.fieles, indicador.total, indicador.porcentaje)}</p>}
          <Boton principal className={`${s.ancho} ${l.avanzar}`} onClick={reiniciar}>{t.otra}</Boton>
        </section>
      )}
      <div className={l.bloque}>
        <h2 className={l.titulo}>{envio === "ok" ? t.resultadoRevisado : t.entendio(filas.length)}</h2>
        <p className={l.bajada}>{t.protegidos(protegidos)}</p>
        {modelo && <p className={l.nota}>{t.modeloUsado(modelo)}</p>}
      </div>
      {filas.map((f) => {
        const e = estados[f.id];
        const abierta = e === "abierta";
        const dato = (v: string | null, mostrar?: (valor: string) => string) => v === PENDIENTE
          ? <span className={l.vacioDato}>{t.pendiente}</span>
          : v === null ? <span className={l.vacioDato}>{t.sinDato}</span> : mostrar?.(v) ?? v;
        const falta = abierta && editando !== f.id ? faltantes(f) : [];
        return (
          <article key={f.id} className={`${l.tarjeta} ${e === "descartada" ? l.cerrada : ""}`}>
            <div className={l.filaCabeza}>
              <span className={l.etiqueta}>{t.tipos[f.tipo]}</span>
              {abierta && f.porRevisar && <span className={`${l.etiqueta} ${l.etiquetaAviso}`}>{t.porRevisar}</span>}
              {e === "confirmada" && <span className={`${l.etiqueta} ${l.etiquetaOk}`}>{t.confirmada}</span>}
              {e === "descartada" && <span className={l.etiqueta}>{t.descartada}</span>}
              {corregida(f) && <span className={`${l.etiqueta} ${l.etiquetaOk}`}>{t.corregida}</span>}
            </div>

            {editando === f.id ? (
              <div className={l.editor}>
                <label>{t.tituloTarea}
                  <input className={l.campo} value={f.titulo} onChange={(ev) => cambiar(f.id, "titulo", ev.target.value || f.titulo)} />
                </label>
                {selector(f, "persona", [...c.personas, ...c.integrantes], t.paraQuien)}
                {selector(f, "quien", [...c.integrantes, POR_DEFINIR], f.esPago ? t.quienPaga : t.quienLaHace)}
                {selector(f, "ambito", c.ambitos, t.ambito)}
                <label>{t.cuando}
                  <input className={l.campo} type="date" value={f.cuando?.slice(0, 10) ?? ""} onChange={(ev) => cambiar(f.id, "cuando", ev.target.value)} />
                </label>
                <label className={l.casilla}>
                  <input type="checkbox" checked={f.esPago} onChange={() => alternarPago(f.id)} /> {t.esPago}
                </label>
                {f.esPago && <label>{t.monto}
                  <input className={l.campo} inputMode="numeric" placeholder={t.montoEjemplo} value={f.monto === PENDIENTE ? "" : f.monto ?? ""}
                    onChange={(ev) => cambiar(f.id, "monto", ev.target.value)} />
                </label>}
                <Boton principal className={`${s.ancho} ${l.avanzar}`} onClick={() => setEditando(null)}>{t.listo}</Boton>
              </div>
            ) : (
              <>
                <p className={l.tituloFila}>{f.titulo}</p>
                <dl className={l.datos}>
                  <dt>{t.paraQuien}</dt><dd>{dato(f.persona)}</dd>
                  <dt>{f.esPago ? t.quienPaga : t.quienLaHace}</dt><dd>{dato(f.quien)}</dd>
                  <dt>{t.ambito}</dt><dd>{dato(f.ambito)}</dd>
                  <dt>{t.cuando}</dt><dd>{dato(f.cuando, mostrarFecha)}</dd>
                  {f.recurrencia && <><dt>{t.repite}</dt><dd>{f.recurrencia}</dd></>}
                  {f.esPago && <><dt>{t.monto}</dt><dd>{dato(f.monto, mostrarMonto)}</dd></>}
                </dl>
              </>
            )}

            {falta.length > 0 && (
              <div className={l.preguntas} aria-label={t.faltaSaber}>
                <p className={l.paso}>{t.faltaSaber}</p>
                {falta.includes("quien") && (
                  <div className={l.pregunta}>
                    <span>{f.esPago ? t.preguntaQuienPaga : t.preguntas.quien}</span>
                    <div className={l.rapidas}>
                      {c.autor && <Boton className={l.avanzar} onClick={() => cambiar(f.id, "quien", c.autor)}>{t.laHagoYo(c.autor)}</Boton>}
                      {c.integrantes.filter((n) => n !== c.autor).map((n) =>
                        <Boton key={n} onClick={() => cambiar(f.id, "quien", n)}>{n}</Boton>)}
                      <Boton texto onClick={() => cambiar(f.id, "quien", POR_DEFINIR)}>{t.porDefinir}</Boton>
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

            {abierta && editando !== f.id && (
              <div className={l.acciones}>
                <Boton principal={abiertas.length < 2} className={`${s.ancho} ${abiertas.length < 2 ? l.avanzar : ""}`} onClick={() => marcar(f.id, "confirmada")}>{t.confirmar}</Boton>
                <Boton className={s.ancho} onClick={() => setEditando(f.id)}>{t.editar}</Boton>
                <Boton texto className={s.ancho} onClick={() => marcar(f.id, "descartada")}>{t.descartar}</Boton>
              </div>
            )}
          </article>
        );
      })}
      {confirmablesJuntas && editando === null && <Boton principal className={`${s.ancho} ${l.avanzar}`} onClick={confirmarTodas}>{t.confirmarTodas(abiertas.length)}</Boton>}
      {nCorregidas > 0 && <p className={l.estado}>{t.corregidas(nCorregidas)}</p>}
      {envio !== "ok" && (todoRevisado ? (
        <section className={`${l.tarjeta} ${l.calificacion}`} aria-label={t.calificar}>
          <p className={l.estado} role="status">{t.todoRevisado}</p>
          <h3 className={l.titulo}>{t.calificar}</h3>
          <div className={l.rapidas}>
            {(["bien", "en_parte", "no"] as const).map((v) =>
              <Boton key={v} className={veredicto === v ? l.avanzar : ""} aria-pressed={veredicto === v} onClick={() => setVeredicto(v)}>{t.veredictos[v]}</Boton>)}
          </div>
          <div className={l.pregunta} role="group" aria-label={t.faltoAccion}>
            <span>{t.faltoAccion}</span>
            <div className={l.rapidas}>{(["no","si"] as const).map(v=>
              <Boton key={v} className={faltoAccion === v ? l.avanzar : ""} aria-pressed={faltoAccion === v} onClick={() => setFaltoAccion(v)}>{t.faltoAccionOpciones[v]}</Boton>)}</div>
          </div>
          <label className={l.editor}>{t.falto}
            <textarea className={l.campoTexto} maxLength={500} value={falto} placeholder={t.faltoEjemplo} onChange={(ev) => setFalto(ev.target.value)} />
          </label>
          {!sinProblemas && <div className={l.pregunta} role="group" aria-label={t.aprendizaje.gravePregunta}>
            <span>{t.aprendizaje.gravePregunta}</span>
            <div className={l.rapidas}>{(["no","si","indeterminado"] as const).map(v=>
              <Boton key={v} className={grave === v ? l.avanzar : ""} aria-pressed={grave === v} onClick={() => setGrave(v)}>{t.aprendizaje.gravedad[v]}</Boton>)}</div>
          </div>}
          {veredicto!==null&&veredicto!=="bien"&&<label className={l.editor}>{t.aprendizaje.origenPregunta}<select className={l.selector} value={origen} onChange={e=>setOrigen(e.target.value as typeof origen)}>{(["indeterminado","comprension","presentacion","entrada"] as const).map(v=><option key={v} value={v}>{t.aprendizaje.origenes[v]}</option>)}</select></label>}
          {envio === "error" && <p className={`${l.estado} ${l.error}`} role="alert">{t.errorEnviar}</p>}
          <div data-enviar-evaluacion><Boton principal className={`${s.ancho} ${l.avanzar}`} disabled={!listoParaEnviar || envio === "enviando"} onClick={enviar}>
            {envio === "enviando" ? t.enviando : t.enviar}
          </Boton></div>
        </section>
      ) : <p className={l.nota}>{t.evaluacionPronto}</p>)}
      {envio !== "ok" && <Boton className={s.ancho} disabled={envio === "enviando"} onClick={reiniciar}>{t.otra}</Boton>}
      <Link className={`${s.boton} ${s.texto} ${s.ancho}`} href="/laboratorio">{t.volver}</Link>
    </div>
  );
}
