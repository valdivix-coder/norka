"use client";
import {TarjetaEntendi} from "./TarjetaEntendi";
import {ajustarResultadoAccion,olvidarPistasAccion} from "@/app/familia/entender-acciones";
import {fichasDesdeObjetos,datosAjuste,contextoLocal,type ContextoComprension,type AjustePrevio} from "@/core/usecases/comprension";
import {completarDudas,palabrasPista} from "@/core/usecases/entender-cl";
import { useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "@/components/interfaz/Enlace";
import { AvatarPersona, Boton, Vacio } from "@/components/interfaz/Elementos";
import {HojaInferior} from "@/components/interfaz/HojaInferior";
import { ConsentimientoCaptura } from "./ConsentimientoCaptura";
import { Icono } from "@/components/Icono";
import { useCapturaReal, useGestionCaptura } from "./MarcoReal";
import type { PersonaACargo } from "@/core/domain/familia";
import { colorPersona } from "@/core/usecases/personas-reales";
import type { TareaCapturadaVisible } from "@/core/domain/captura";
import { interfaz as m, entrada, captura as textos, recordatorios as mr, avanceHoy as ma } from "@/mensajes/es-CL";
import type { RecordatorioEnPantalla } from "@/lib/familia/recordatorios-presentacion";
import type { HoyEnPantalla } from "@/lib/familia/hoy-presentacion";
import { HoyTareas } from "./HoyTareas";
import { SeViene } from "./SeViene";
import { haySeViene } from "@/core/usecases/anticipacion";
import type { SeVieneEnPantalla } from "@/lib/familia/anticipacion";
import { BuscarFamilia } from "./BuscarFamilia";
import type { EntradaBuscar } from "@/lib/familia/buscar-presentacion";
import { pantallaLista } from "@/lib/transicion";
import s from "@/components/interfaz/interfaz.module.css";

export type PantallaReal = "hoy" | "equilibrio" | "actividad" | "avisos" | "buscar";
type PersonaBusca = Pick<PersonaACargo,"id"|"nombre"|"tipo"|"color">;
const contextos = { hoy:m.contextoHoy, familia:m.contextoFamilia, equilibrio:m.contextoEquilibrio,
  actividad:m.contextoActividad, avisos:m.contextoAvisos, buscar:m.contextoBuscar, perfil:m.contextoPerfil, persona:m.personas };
// Clave (ruta y persona) del último encabezado presentado en este documento; null antes del primero.
let encabezadoPresentado: string | null = null;
function rutaDelDocumento() {
  const carga = performance.getEntriesByType("navigation")[0];
  try { return new URL(carga ? carga.name : location.href).pathname; } catch { return location.pathname; }
}
export function EncabezadoReal({ pantalla, titulo, contexto, persona }: {
  pantalla: keyof typeof contextos; titulo?: string; contexto?: string; persona?: PersonaBusca;
}) {
  const ruta = usePathname();
  useLayoutEffect(() => {
    const clave = ruta + "|" + (persona?.id ?? "");
    // Solo una navegación lleva al inicio y al título. La primera presentación del documento
    // (hidratada o renderizada tras una actualización en segundo plano) y volver a montar la
    // misma pantalla no mueven nada: perderían el toque de quien ya está usando la pantalla (S-5).
    const inicial = encabezadoPresentado === null && ruta === rutaDelDocumento();
    if (!inicial && encabezadoPresentado !== clave && !location.hash) {
      window.scrollTo({top:0,behavior:"instant"});
      document.querySelector<HTMLElement>("main h1")?.focus({preventScroll:true});
    }
    encabezadoPresentado = clave;
    pantallaLista();
    // Al irse a otra ruta, la vuelta cuenta como navegación aunque la pantalla nueva no tenga encabezado.
    return () => { if (location.pathname !== ruta) encabezadoPresentado = ""; };
  },[ruta,persona?.id]);
  return <>
    <div className={s.resplandor} aria-hidden="true" style={{
      "--luz-color":persona ? colorPersona(persona.color,persona.tipo) : pantalla==="equilibrio" ? "var(--acento)" : "var(--marca)",
      "--luz-opacidad":persona ? "var(--luz-persona)" : pantalla==="hoy" ? "var(--luz-hoy)" : pantalla==="equilibrio" ? "var(--luz-equilibrio)" : "var(--luz-familia)",
    } as CSSProperties}/>
    <div className={s.encabezado} id={persona ? "persona-"+persona.id : undefined}>
      <p className={s.contexto}>{contexto ?? contextos[pantalla]}</p>
      <h1 tabIndex={-1} className={s.titulo}>{titulo ?? m[pantalla]}</h1>
    </div>
  </>;
}
function fichaPendiente(t:TareaCapturadaVisible,contexto:ContextoComprension){return {
          ...fichasDesdeObjetos(t.captura_id,[completarDudas({tipo:"tarea",titulo:t.titulo,persona_a_cargo_id:t.persona_a_cargo_id??null,ambito_id:t.ambito_id??null,plazo_fecha:t.plazo_fecha??null,plazo_hora:t.plazo_hora??null,recurrencia:null,dirigida_a_id:null,ejecutor_id:null,por_revisar:true},contexto.ambitos)],[{tarea_id:t.id,responsabilidad_id:null,propuesta_id:null}])[0],revision:t.revision
        };}
export function PantallaRealVacia({ pantalla, familiaId, personas, capturas=[], recordatorios=[], hoy, seViene, busqueda, calma, contexto=null }: {
  pantalla:PantallaReal; familiaId:string; personas:PersonaBusca[]; capturas?:TareaCapturadaVisible[]; recordatorios?:RecordatorioEnPantalla[];
  contexto?:ContextoComprension|null; hoy?:HoyEnPantalla; seViene?:SeVieneEnPantalla; busqueda?:{entradas:EntradaBuscar[];disponible:boolean;incompleto:boolean}; calma?:ReactNode;
}) {
  const router=useRouter();
  const filaResuelta=useRef<string|null>(null);
  useLayoutEffect(()=>{
    if(filaResuelta.current&&!capturas.some(t=>t.id===filaResuelta.current)){
      filaResuelta.current=null;
      if(document.activeElement===document.body)document.querySelector<HTMLElement>("main h1")?.focus({preventScroll:true});
    }
  },[capturas]);
  const [ajustando,ponerAjustando]=useState(false),[errorAjuste,ponerErrorAjuste]=useState<{id:string;texto:string}|null>(null);
  const base="/familia/"+familiaId;
  const capturar=useCapturaReal();
  const gestion=useGestionCaptura();
  const ultimaPropia=capturas.find(t=>t.editable)?.id;
  const intermedio=<>
    {seViene&&<SeViene familiaId={familiaId} datos={seViene}/>}
    {recordatorios.length>0&&<section className={s.pila} aria-labelledby="recordatorios-titulo">
      <h2 id="recordatorios-titulo" className={s.seccionTitulo}>{mr.titulo}</h2>
      <p className={s.suave}>{mr.ayuda}</p>
      <ul className={`${s.lista} ${s.listaRecordatorios}`} data-recordatorios="">{recordatorios.map(r=><li key={r.id} className={s.capturaGuardada}>
        <p className={s.capturaTitulo}>{r.titulo}</p>
        {r.pago&&<p className={s.recordatorioDato}><Icono tipo="pagos"/>{mr.pago}</p>}
        <p className={s.recordatorioDato}><Icono tipo="reloj"/>{mr.aviso(r.aviso)}</p>
        <p className={s.recordatorioDato}>{mr.plazo(r.plazo)}</p>
      </li>)}</ul>
    </section>}
    {capturas.length>0&&<section className={s.pila} aria-label={textos.porRevisar}>
      <h2 className={s.seccionTitulo}>{textos.porRevisar}</h2>
      <div className={s.lista}>{capturas.map(t=><div key={t.id} className={s.capturaGuardada}>
        <p className={s.capturaTitulo}>{t.titulo}</p>
        {contexto&&t.propia===true&&<TarjetaEntendi modo="lista" contexto={contexto} fichas={[fichaPendiente(t,contexto)]} ocupada={ajustando||!!gestion?.bloqueada} elegir={async(_i,campo:AjustePrevio["campo"],valor)=>{
          if(ajustando||!navigator.onLine)return;ponerAjustando(true);ponerErrorAjuste(null);
          try{const f=fichaPendiente(t,contexto);
            const r=await ajustarResultadoAccion(familiaId,contexto.cuentaId,{tipo:"tarea",id:t.id,revision:t.revision,datos:datosAjuste(f,campo,valor),palabras:campo==="ambito_id"?palabrasPista(t.titulo,contextoLocal(contexto,t.titulo)):[]});
            if(!r.ok)ponerErrorAjuste({id:t.id,texto:r.motivo==="conflicto"?textos.entendi.errorConflicto:textos.entendi.errorGuardar});else {filaResuelta.current=t.id;router.refresh();}
          }catch{ponerErrorAjuste({id:t.id,texto:textos.entendi.errorGuardar});}finally{ponerAjustando(false);}
        }} error={errorAjuste?.id===t.id&&<p role="alert">{errorAjuste.texto}</p>}/>}
        {t.editable&&gestion&&<div className={s.opciones}>
          <Boton texto disabled={gestion.bloqueada} aria-label={textos.editarResultado(t.titulo)} onClick={()=>gestion.abrir(t,false)}>{textos.editar}</Boton>
          {t.id===ultimaPropia&&<Boton disabled={gestion.bloqueada} aria-label={textos.deshacerResultado(t.titulo)} onClick={()=>gestion.abrir(t,true)}>{m.deshacer}</Boton>}
          <Boton texto disabled={gestion.bloqueada} aria-label={textos.eliminarResultado(t.titulo)} onClick={()=>gestion.abrir(t,true)}>{textos.eliminar}</Boton>
        </div>}
      </div>)}</div>
    </section>}
  </>;
  const vacio=<Vacio tipo="hoy" titulo={m.ayudaHoy} ilustracion={calma}>
    <Boton principal onClick={()=>capturar?.()}>{m.capturarAlgo}</Boton>
  </Vacio>;
  return <>
    <EncabezadoReal pantalla={pantalla}/>
    {pantalla==="buscar" ? <BuscarFamilia familiaId={familiaId} entradas={busqueda?.entradas??personas.map(p=>({grupo:"personas" as const,id:p.id,titulo:p.nombre,lineas:[],
      enlace:base+"/persona?id="+p.id,avatar:{nombre:p.nombre,tipo:p.tipo,color:colorPersona(p.color,p.tipo)}}))}
      disponible={busqueda?.disponible??false} incompleto={busqueda?.incompleto??false}/>
    : pantalla==="hoy" ? <div className={`${s.pila} ${s.hoyReal}`}>
      {hoy
        ? <HoyTareas datos={hoy} familiaId={familiaId} intermedio={intermedio} conSugerencias={haySeViene(seViene)} vacio={capturas.length===0&&recordatorios.length===0&&!haySeViene(seViene)?vacio:null}/>
        : <>
          {/* No se pudieron leer las tareas: se dice, sin inventar «Sin plazos». Captura y recordatorios siguen. */}
          <section className={s.fila} aria-label={m.semana} data-avance="no-disponible">
            <div className={s.anilloVacio} role="img" aria-label={ma.noDisponible}>
              <svg viewBox="0 0 124 124" aria-hidden="true"><circle cx="62" cy="62" r="50" fill="none" stroke="var(--borde)" strokeWidth="12"/></svg>
              <span>{ma.noDisponible}</span>
            </div>
            <dl className={s.leyenda}>{[m.alDia,m.proximas,m.vencidas].map((nombre,i)=>
              <div key={nombre}><dt><span aria-hidden="true" className={`${s.punto} ${i===1?s.puntoProximas:i===2?s.puntoVencidas:""}`}/>{nombre}</dt><dd>—</dd></div>)}</dl>
          </section>
          <h2 className={s.seccionTitulo}>{m.teToca}</h2>
          {intermedio}
          {capturas.length===0&&recordatorios.length===0&&vacio}
        </>}
    </div> : <Vacio tipo={pantalla}
      titulo={pantalla==="equilibrio"?m.sinEquilibrio:pantalla==="actividad"?m.sinActividad:m.sinAvisos}
      ayuda={pantalla==="equilibrio"?m.ayudaEquilibrio:pantalla==="actividad"?m.ayudaActividad:m.ayudaAvisos}>
      <Link className={`${s.boton} ${s.principal}`} href={pantalla==="equilibrio"?base:base+"/hoy"}>
        {pantalla==="equilibrio"?m.verFamilia:m.volverHoy}
      </Link>
    </Vacio>}
  </>;
}
function escucharTema(cambio: () => void) {
  window.addEventListener("norka-tema", cambio);
  return () => window.removeEventListener("norka-tema", cambio);
}
const temaActual = () => document.documentElement.dataset.tema === "claro" ? "claro" : "oscuro";
const temaServidor = () => "oscuro";
export function AjustesRecorrido({familiaId,cuentaId}:{familiaId?:string;cuentaId?:string}={}) {
  const [olvidando,ponerOlvidando]=useState(false),[confirmando,ponerConfirmando]=useState(false),[errorOlvido,ponerErrorOlvido]=useState(""),[avisoOlvido,avisarOlvido]=useState("");
  const router=useRouter();
  const tema=useSyncExternalStore(escucharTema,temaActual,temaServidor);
  const [privacidad,abrirPrivacidad]=useState(false);
  return <section className={`${s.tarjeta} ${s.pila}`}>
    <h2 className={s.seccionTitulo}>{m.aspecto}</h2>
    <div className={s.opciones}>{(["oscuro","claro"] as const).map(valor=><Boton key={valor} className={s.opcion}
      aria-pressed={tema===valor} onClick={()=>{document.documentElement.dataset.tema=valor;window.dispatchEvent(new Event("norka-tema"));}}>{m[valor]}</Boton>)}</div>
    <Boton onClick={()=>abrirPrivacidad(true)}>{textos.iaTitulo}</Boton>
    {familiaId&&cuentaId&&<div className={s.pila}><h2 className={s.seccionTitulo}>{textos.aprendido.titulo}</h2><p>{textos.aprendido.texto}</p><Boton onClick={()=>{ponerErrorOlvido("");ponerConfirmando(true);}}>{textos.aprendido.olvidar}</Boton>
      {avisoOlvido&&<p role="status">{avisoOlvido}</p>}
      {confirmando&&<HojaInferior titulo={textos.aprendido.titulo} cerrar={()=>{if(!olvidando)ponerConfirmando(false);}}><div className={s.pila}><p>{textos.aprendido.confirmar}</p>{errorOlvido&&<p role="alert">{errorOlvido}</p>}
        <Boton principal disabled={olvidando} onClick={async()=>{if(olvidando)return;ponerOlvidando(true);ponerErrorOlvido("");try{const r=await olvidarPistasAccion(familiaId,cuentaId);if(!r.ok)ponerErrorOlvido(textos.entendi.errorGuardar);else{ponerConfirmando(false);avisarOlvido(textos.aprendido.listo);router.refresh();}}catch{ponerErrorOlvido(textos.entendi.errorGuardar);}finally{ponerOlvidando(false);}}}>{textos.aprendido.olvidarSi}</Boton>
        <Boton disabled={olvidando} onClick={()=>ponerConfirmando(false)}>{textos.aprendido.cancelar}</Boton>
      </div></HojaInferior>}
    </div>}
    {privacidad&&<ConsentimientoCaptura disponible={false} cerrar={()=>abrirPrivacidad(false)}/>}
    <Link className={s.boton} href="/cuenta">{entrada.cuenta.titulo}</Link>
    <form action="/api/salir" method="post"><Boton type="submit" className={s.ancho}>{entrada.cuenta.salir}</Boton></form>
  </section>;
}

export function FichaReal({familiaId,persona}: {
  familiaId:string;persona:PersonaBusca & Pick<PersonaACargo,"cumple_dia"|"cumple_mes">;
}) {
  const cumple=persona.cumple_dia && persona.cumple_mes
    ? m.fechaCumple(persona.cumple_dia,m.meses[persona.cumple_mes-1].toLocaleLowerCase("es-CL")) : m.tipos[persona.tipo];
  return <div className={s.pila}>
    <EncabezadoReal pantalla="persona" titulo={persona.nombre} contexto={persona.tipo==="hogar"?m.personas:cumple} persona={persona}/>
    <div className={s.fila}>
      <AvatarPersona nombre={persona.nombre} tipo={persona.tipo} color={colorPersona(persona.color,persona.tipo)}/>
      {persona.tipo!=="hogar" && <span>{m.tipos[persona.tipo]}</span>}
    </div>
    <Vacio titulo={m.sinResponsabilidades} ayuda={m.noResponsabilidad}>
      <Link className={`${s.boton} ${s.principal}`} href={"/familia/"+familiaId}>{m.verFamilia}</Link>
    </Vacio>
    {persona.tipo==="hogar" && <p className={s.suave}>{m.hogarAyuda}</p>}
  </div>;
}
