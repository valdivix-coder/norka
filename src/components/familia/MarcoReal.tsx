"use client";
import {flushSync} from "react-dom";
import {recordarFamiliaAccion} from "@/app/familia/ultima-acciones";
import {MedicionRecibo,tocarCapturaMedida,teclaCapturaMedida,guardarCapturaMedida} from "@/lib/medicion-captura-web";
import { createContext,useContext,useState,useSyncExternalStore,useEffect,useLayoutEffect,useRef,useCallback,useMemo,type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useDictado } from "@/components/voz/useDictado";
import { GrabadoraVoz } from "@/components/laboratorio/GrabadoraVoz";
import { Marco } from "@/components/recorrido/MarcoRecorrido";
import { ResultadoCaptura } from "./ResultadoCaptura";
import { Boton } from "@/components/interfaz/Elementos";
import { HojaInferior } from "@/components/interfaz/HojaInferior";
import { interfaz as m, captura as textos } from "@/mensajes/es-CL";
import { guardarCapturaAccion, editarCapturaAccion } from "@/app/familia/captura-acciones";
import { prepararCapturaSinConexion, type EstadoCapturaOffline } from "@/data/captura-offline-web";
import { colaCapturasWeb, listarBorradoresLocales, asignarBorradorLocal } from "@/data/cola-capturas-web";
import { coordinarSincronizacionCaptura } from "@/lib/familia/coordinar-sincronizacion-captura";
import { sincronizarCapturas } from "@/core/usecases/capturas";
import type { CapturaPendiente, TareaCapturada } from "@/core/domain/captura";
import s from "@/components/interfaz/interfaz.module.css";

const captura = createContext<(() => void) | null>(null);
const gestionCaptura=createContext<{abrir:(t:TareaCapturada,descartar:boolean)=>void;bloqueada:boolean}|null>(null);
export function useGestionCaptura(){return useContext(gestionCaptura);}
export function useCapturaReal() { return useContext(captura); }
function escucharConexion(cambio: () => void) {
  window.addEventListener("online", cambio);
  window.addEventListener("offline", cambio);
  return () => { window.removeEventListener("online", cambio); window.removeEventListener("offline", cambio); };
}
const conectado = () => navigator.onLine;
const conectadoServidor = () => true;
export function MarcoReal({ children, familiaId, cuentaId, nombre, color, logotipo, isotipo }: {
  children:ReactNode;familiaId:string;cuentaId:string;nombre:string;color:string;logotipo:ReactNode;isotipo:ReactNode;
}) {
  useEffect(()=>{void recordarFamiliaAccion(familiaId,cuentaId).catch(()=>{});},[familiaId,cuentaId]);
  const campoCaptura=useRef<HTMLTextAreaElement>(null);
  const [abierta,abrir]=useState(false);
  const origen=useRef<"texto"|"voz">("texto");
  const [texto,escribir]=useState("");
  const [ocupada,ocupar]=useState(false);
  const [reciboMedido,ponerReciboMedido]=useState<{numero:number;origen:"texto"|"voz"}|null>(null);
  const [aviso,avisar]=useState("");
  useEffect(()=>{
    if(!aviso||aviso===m.errorGuardar||aviso===textos.vozError)return;
    const reloj=setTimeout(()=>avisar(""),5000);
    return()=>clearTimeout(reloj);
  },[aviso]);
  const [pendientes,ponerPendientes]=useState(0);
  const [borradores,ponerBorradores]=useState<CapturaPendiente[]>([]);
  const [revisarBorradores,ponerRevisarBorradores]=useState(false);
  const [moviendo,ponerMoviendo]=useState(false);
  const [resultado,ponerResultado]=useState<TareaCapturada|null>(null);
  const [objetivo,ponerObjetivo]=useState<{tarea:TareaCapturada;descartar:boolean}|null>(null);
  const editando=objetivo!==null;
  const [borrador,ponerBorrador]=useState("");
  const [errorEdicion,ponerErrorEdicion]=useState("");
  const cambiando=useRef(false);
  const [estadoOffline,ponerEstadoOffline]=useState<EstadoCapturaOffline>("preparando");
  useEffect(()=>{let activa=true;const preparar=()=>{void prepararCapturaSinConexion(cuentaId,familiaId).then(e=>{if(activa)ponerEstadoOffline(e);});};preparar();window.addEventListener("online",preparar);return()=>{activa=false;window.removeEventListener("online",preparar);};},[cuentaId,familiaId]);
  const enLinea=useSyncExternalStore(escucharConexion,conectado,conectadoServidor);
  const router=useRouter();
  const enviando=useRef(false);
  const id=useRef<string|null>(null);
  const guardar=useCallback(async (entrada:unknown)=>{
    const r=await guardarCapturaAccion(familiaId,cuentaId,entrada);
    if(!r.ok) throw new Error("CAPTURA_NO_GUARDADA");
    return r.guardada;
  },[familiaId,cuentaId]);
  const sincronizar=useMemo(()=>coordinarSincronizacionCaptura(async ()=>{
    try{
      if(navigator.onLine){
        ponerBorradores(await listarBorradoresLocales().catch(()=>[]));
        const r=await sincronizarCapturas(colaCapturasWeb,cuentaId,familiaId,{guardar});
        ponerPendientes(r.pendientes);
        if(r.enviadas){
          if(r.ultima) ponerResultado({id:r.ultima.guardada.tarea_id,captura_id:r.ultima.guardada.captura_id,familia_id:familiaId,titulo:r.ultima.entrada.texto,revision:0});
          avisar(textos.guardada);router.refresh();
        }
      }else ponerPendientes((await colaCapturasWeb.listar(cuentaId,familiaId)).length);
    }catch{/* La cola persistente se conserva; no se confirma un envío fallido. */}
  }),[cuentaId,familiaId,guardar,router]);
  useEffect(()=>{
    const iniciar=()=>void sincronizar();
    const visible=()=>{if(document.visibilityState==="visible") iniciar();};
    const reloj=setInterval(iniciar,30000);
    window.addEventListener("online",iniciar);
    document.addEventListener("visibilitychange",visible);
    queueMicrotask(iniciar);
    return()=>{clearInterval(reloj);window.removeEventListener("online",iniciar);document.removeEventListener("visibilitychange",visible);};
  },[sincronizar]);
  async function enviar(valor=texto,fuente=origen.current){
    if(enviando.current||!valor.trim()) return;
    guardarCapturaMedida();
    enviando.current=true;ocupar(true);avisar("");
    const entrada:CapturaPendiente={id:id.current??crypto.randomUUID(),texto:valor,origen:fuente,familiaId,cuentaId};
    id.current=entrada.id;
    try{
      // Guardar en el teléfono antes de la red. Si no hay almacenamiento, solo
      // confirmar tras respuesta del servidor; si falla, conservar el texto.
      let local=false;
      try{await colaCapturasWeb.guardar(entrada);local=true;}catch{/* alternativa en línea */}
      if(!local){const r=await guardar(entrada);ponerResultado({id:r.tarea_id,captura_id:r.captura_id,familia_id:familiaId,titulo:entrada.texto,revision:0});avisar(textos.guardada);router.refresh();}
      else {ponerPendientes((await colaCapturasWeb.listar(cuentaId,familiaId)).length);avisar(textos.enCola);}
      ponerReciboMedido(r=>({numero:(r?.numero??0)+1,origen:fuente}));
      escribir("");id.current=null;origen.current="texto";abrir(false);
      if(local) void sincronizar();
    }catch{escribir(valor);origen.current=fuente;abrir(true);avisar(m.errorGuardar);}
    finally{enviando.current=false;ocupar(false);}
  }
  async function adoptarBorrador(b:CapturaPendiente){
    if(moviendo||!navigator.onLine)return;
    ponerMoviendo(true);
    try{
      await asignarBorradorLocal(b.id,cuentaId,familiaId);
      ponerBorradores(await listarBorradoresLocales());
      await sincronizar();
    }catch{avisar(m.errorGuardar);}finally{ponerMoviendo(false);}
  }
  // Grabadora igual a la del laboratorio (decisión de la propietaria, 9-dic-2026): un toque graba, otro toque
  // envía. Al enviar, la frase se guarda como captura en un toque, igual que un audio de WhatsApp; si el
  // dictado falla, el texto reconocido queda en el campo para revisarlo y nada se pierde.
  const voz=useDictado({bloqueado:ocupada,alFinal:(frase,error)=>{
    const unido=[texto.trimEnd(),frase.trim()].filter(Boolean).join(" ");
    if(frase.trim()&&!error){void enviar(unido,"voz");return;}
    if(frase.trim()){escribir(unido);origen.current="voz";}
  }});
  const grabando=voz.dictando;
  function abrirGestion(tarea:TareaCapturada,descartar=false){
    if(ocupada||!enLinea||abierta||grabando||cambiando.current)return;
    ponerBorrador(tarea.titulo);ponerErrorEdicion("");avisar("");ponerObjetivo({tarea,descartar});
  }
  async function cambiar(descartar:boolean,tarea:TareaCapturada|null=objetivo?.tarea??resultado){
    if(!tarea||cambiando.current||(!descartar&&!borrador.trim()))return;
    cambiando.current=true;ocupar(true);ponerErrorEdicion("");
    try{
      const r=await editarCapturaAccion(familiaId,cuentaId,{capturaId:tarea.captura_id,tareaId:tarea.id,revision:tarea.revision,titulo:descartar?null:borrador,descartar});
      if(!r.ok){
        const mensaje=r.motivo==="conflicto"?textos.errorConflicto:r.motivo==="no_editable"?textos.errorNoEditable:r.motivo==="sesion"?textos.errorSesion:textos.errorEdicion;
        ponerErrorEdicion(mensaje);router.refresh();return;
      }
      ponerResultado(actual=>actual?.id===tarea.id?(descartar?null:r.resultado):actual);
      ponerObjetivo(null);avisar(descartar?textos.deshecha:m.guardadaReal);router.refresh();
    }catch{ponerErrorEdicion(textos.errorEdicion);}
    finally{cambiando.current=false;ocupar(false);}
  }
  function abrirCaptura(){
    tocarCapturaMedida();
    // El campo y el diálogo se montan antes de salir del gesto que autoriza el teclado.
    flushSync(()=>{ponerReciboMedido(null);abrir(true);});
    campoCaptura.current?.focus({preventScroll:true});
  }
  // Valores de contexto estables: si cambiaran en cada render (por ejemplo, cuando la captura sin conexión
  // termina de prepararse justo al abrir), React volvería a dibujar la pantalla en el teléfono antes de revelar
  // la del servidor y dejaría una copia oculta en el documento. Las funciones se leen siempre en su última versión.
  const ultimas=useRef({abrirGestion,abrirCaptura});
  useLayoutEffect(()=>{ultimas.current={abrirGestion,abrirCaptura};});
  const abrirCapturaEstable=useCallback(()=>ultimas.current.abrirCaptura(),[]);
  const abrirGestionEstable=useCallback((tarea:TareaCapturada,descartar=false)=>ultimas.current.abrirGestion(tarea,descartar),[]);
  const bloqueada=ocupada||!enLinea||editando||abierta||grabando;
  const valorGestion=useMemo(()=>({abrir:abrirGestionEstable,bloqueada}),[abrirGestionEstable,bloqueada]);
  return <captura.Provider value={abrirCapturaEstable}>
    <gestionCaptura.Provider value={valorGestion}>
    <Marco baseRuta={`/familia/${familiaId}`} nombrePerfil={nombre} colorPerfil={color}
      logotipo={logotipo} isotipo={isotipo} abrirCaptura={abrirCaptura}
      extra={objetivo?<HojaInferior titulo={objetivo.descartar?textos.eliminar:textos.editar} cerrar={()=>{if(!cambiando.current){ponerObjetivo(null);ponerErrorEdicion("");}}}>
        {objetivo.descartar?<div className={s.pila}>
          <p>{textos.confirmarEliminar}</p><p className={s.suave}>{objetivo.tarea.titulo}</p>
          {errorEdicion&&<p role="alert">{errorEdicion}</p>}
          <Boton principal disabled={ocupada} onClick={()=>void cambiar(true)}>{textos.eliminar}</Boton>
          <Boton disabled={ocupada} onClick={()=>ponerObjetivo(null)}>{textos.cancelar}</Boton>
        </div>:<form className={s.pila} onSubmit={e=>{e.preventDefault();void cambiar(false);}}>
          <label className={s.campo}><span>{textos.titulo}</span><textarea data-enfoque-inicial="" className={s.entradaCampo} rows={3} value={borrador} onChange={e=>ponerBorrador(e.target.value)} disabled={ocupada}/></label>
          {errorEdicion&&<p role="alert">{errorEdicion}</p>}
          <Boton principal type="submit" disabled={ocupada||!borrador.trim()}>{m.guardar}</Boton>
        </form>}
      </HojaInferior>:abierta&&<HojaInferior titulo={m.capturar} cerrar={()=>{voz.controles.cancelar();abrir(false);}}>
        <form className={s.pila} onSubmit={e=>{e.preventDefault();void enviar();}}>
          <label className={s.campo}><span>{m.capturaAyuda}</span>
            <textarea ref={campoCaptura} className={s.entradaCampo} data-enfoque-inicial="" rows={4} value={grabando?[texto.trimEnd(),voz.parcial].filter(Boolean).join(" "):texto} disabled={ocupada||grabando}
              onChange={e=>{teclaCapturaMedida();escribir(e.target.value);id.current=null;}} placeholder={m.capturaCampo}/>
          </label>
          <GrabadoraVoz voz={voz.controles} grabando={voz.escuchando} preparando={voz.preparando} niveles={voz.niveles} segundos={voz.segundos} bloqueada={ocupada}
            abrir={()=>{campoCaptura.current?.focus();if(!voz.controles.disponible())voz.setEstadoVoz(textos.vozError);}}/>
          <span role="status" className={voz.estadoPasajero?s.soloLector:undefined}>{voz.estadoVoz}</span>
          {aviso&&<p role="status">{aviso}</p>}
          <Boton principal type="submit" disabled={ocupada||grabando||!texto.trim()}>{ocupada?m.guardando:m.enviara}</Boton>
        </form>
      </HojaInferior>}>
      {enLinea&&estadoOffline!=="lista"&&<p className={s.suave} role="status">{estadoOffline==="preparando"?textos.offlinePreparando:textos.offlineNoDisponible}</p>}
      {enLinea&&estadoOffline==="lista"&&<p className={s.suave} role="status">{textos.offlineLista}</p>}
      {!enLinea&&<section className={s.tarjeta} role="status"><p>{m.sinConexion}</p><p className={s.suave}>{textos.ayudaSinConexion}</p></section>}
      {enLinea&&borradores.length>0&&<section className={s.tarjeta} aria-label={textos.borradoresTitulo}>
        <p>{textos.borradoresAviso(borradores.length)}</p>
        <Boton texto onClick={()=>ponerRevisarBorradores(v=>!v)}>{revisarBorradores?m.cerrar:textos.borradoresRevisar}</Boton>
        {revisarBorradores&&borradores.map(b=><div key={b.id} className={s.capturaGuardada}><p className={s.capturaTitulo}>{b.texto}</p><Boton disabled={moviendo} onClick={()=>void adoptarBorrador(b)}>{textos.borradoresAsignar}</Boton></div>)}
      </section>}
      {pendientes>0&&<section className={s.tarjeta} role="status"><p>{textos.pendientes(pendientes)}</p>
        <Boton texto disabled={!enLinea} onClick={()=>void sincronizar()}>{m.reintentar}</Boton>
      </section>}
      {!abierta&&!editando&&aviso&&<p role="status" className={`${s.aviso} ${s.avisoCaptura}`}>{aviso}</p>}
      {!abierta&&!editando&&(aviso===textos.guardada||aviso===textos.enCola)&&reciboMedido&&<MedicionRecibo key={reciboMedido.numero} origen={reciboMedido.origen}/>}
      {resultado&&<ResultadoCaptura filas={[{id:resultado.id,titulo:resultado.titulo,tipo:"tarea",porRevisar:true}]}
        ocupada={ocupada||!enLinea} editar={id=>{if(id===resultado.id)abrirGestion(resultado);}}
        deshacer={()=>void cambiar(true,resultado)} cerrar={()=>{ponerResultado(null);ponerErrorEdicion("");}}
        error={errorEdicion&&!editando&&<p role="alert">{errorEdicion}</p>}/>}
      {children}
    </Marco>
    </gestionCaptura.Provider>
  </captura.Provider>;
}
