"use client";
import {prepararVistaPrevia,fichasDeVista,elegirEnVista,ESPERA_VISTA_PREVIA_MS,type VistaPrevia,type EleccionPrevia} from "@/core/usecases/vista-previa";
import {flushSync} from "react-dom";
import {recordarFamiliaAccion} from "@/app/familia/ultima-acciones";
import {MedicionRecibo,tocarCapturaMedida,teclaCapturaMedida,guardarCapturaMedida} from "@/lib/medicion-captura-web";
import { createContext,useContext,useState,useSyncExternalStore,useEffect,useLayoutEffect,useRef,useCallback,useMemo,type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {useAvisos} from "./AvisosFamilia";
import { useDictado } from "@/components/voz/useDictado";
import { GrabadoraVoz } from "@/components/laboratorio/GrabadoraVoz";
import { Marco } from "@/components/recorrido/MarcoRecorrido";
import {TarjetaEntendi} from "./TarjetaEntendi";
import {cierraSola,ESPERA_CIERRE_VOZ_MS} from "@/core/usecases/cierre-entendi";
import {entenderCapturaAccion,ajustarResultadoAccion,deshacerEntendidasAccion,editarEntendidaAccion,guardarApodosAccion} from "@/app/familia/entender-acciones";
import {proponerObjetoAccion} from "@/app/familia/propuestas-acciones";
import {datosAjuste,fichaTrasAjuste,cambiosDeshacer,contextoLocal,type ContextoComprension,type FichaEntendida,type AjustePrevio} from "@/core/usecases/comprension";
import {palabrasPista} from "@/core/usecases/entender-cl";
import { ResultadoCaptura } from "./ResultadoCaptura";
import { Boton } from "@/components/interfaz/Elementos";
import { HojaInferior } from "@/components/interfaz/HojaInferior";
import { interfaz as m, captura as textos } from "@/mensajes/es-CL";
import { guardarCapturaAccion, editarCapturaAccion } from "@/app/familia/captura-acciones";
import { prepararCapturaSinConexion, type EstadoCapturaOffline } from "@/data/captura-offline-web";
import { colaCapturasWeb, listarBorradoresLocales, asignarBorradorLocal } from "@/data/cola-capturas-web";
import { coordinarSincronizacionCaptura } from "@/lib/familia/coordinar-sincronizacion-captura";
import { diaCaptura, sincronizarCapturas } from "@/core/usecases/capturas";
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
export function MarcoReal({ children, familiaId, cuentaId, nombre, color, logotipo, isotipo, contextoComprension=null }: {
  contextoComprension?:ContextoComprension|null;children:ReactNode;familiaId:string;cuentaId:string;nombre:string;color:string;logotipo:ReactNode;isotipo:ReactNode;
}) {
  useEffect(()=>{void recordarFamiliaAccion(familiaId,cuentaId).catch(()=>{});},[familiaId,cuentaId]);
  const campoCaptura=useRef<HTMLTextAreaElement>(null);
  const [abierta,abrir]=useState(false);
  const origen=useRef<"texto"|"voz">("texto");
  const [texto,escribir]=useState("");
  const [previa,ponerPrevia]=useState<{texto:string;plan:VistaPrevia}|null>(null);
  const [textoCalculado,ponerTextoCalculado]=useState("");
  const [eleccion,ponerEleccion]=useState<EleccionPrevia|null>(null);
  // Solo memoria de esta visita. Los ajustes nunca se escriben en IndexedDB.
  const eleccionesEnVuelo=useRef(new Map<string,EleccionPrevia>());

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
  const [entendidas,ponerEntendidas]=useState<FichaEntendida[]|null>(null);
  const [editandoEntendida,ponerEditandoEntendida]=useState<number|null>(null);
  const [errorEntendi,ponerErrorEntendi]=useState("");
  const [origenEntendida,ponerOrigenEntendida]=useState<"texto"|"voz">("texto");
  const tocadaEntendida=useRef(false),ultimaComprension=useRef(0);
  const contextoActual=useRef(contextoComprension);
  useLayoutEffect(()=>{contextoActual.current=contextoComprension;});
  useEffect(()=>{if(!entendidas||!cierraSola(entendidas,origenEntendida))return;const reloj=setTimeout(()=>{if(!tocadaEntendida.current)ponerEntendidas(null);},ESPERA_CIERRE_VOZ_MS);return()=>clearTimeout(reloj);},[entendidas,origenEntendida]);
  const [resultado,ponerResultado]=useState<TareaCapturada|null>(null);
  const [objetivo,ponerObjetivo]=useState<{tarea:TareaCapturada;descartar:boolean}|null>(null);
  const editando=objetivo!==null||editandoEntendida!==null;
  const [borrador,ponerBorrador]=useState("");
  const [errorEdicion,ponerErrorEdicion]=useState("");
  const cambiando=useRef(false);
  const [estadoOffline,ponerEstadoOffline]=useState<EstadoCapturaOffline>("preparando");
  useEffect(()=>{let activa=true;const preparar=()=>{void prepararCapturaSinConexion(cuentaId,familiaId).then(e=>{if(activa)ponerEstadoOffline(e);});};preparar();window.addEventListener("online",preparar);return()=>{activa=false;window.removeEventListener("online",preparar);};},[cuentaId,familiaId]);
  const enLinea=useSyncExternalStore(escucharConexion,conectado,conectadoServidor);
  const router=useRouter();
  const sinLeer=useAvisos().bandeja?.sinLeer??0;
  const enviando=useRef(false);
  const id=useRef<string|null>(null);
  const guardar=useCallback(async (entrada:unknown)=>{
    const r=await guardarCapturaAccion(familiaId,cuentaId,entrada);
    if(!r.ok) throw new Error("CAPTURA_NO_GUARDADA");
    return r.guardada;
  },[familiaId,cuentaId]);
  const mostrarComprension=useCallback((fichas:FichaEntendida[],fuente:"texto"|"voz")=>{
    tocadaEntendida.current=false;ponerErrorEntendi("");ponerOrigenEntendida(fuente);ponerEntendidas(fichas);ponerResultado(null);
  },[]);
  const comprender=useCallback(async(capturaId:string,fuente:"texto"|"voz",capturadaEl:string|null,e?:EleccionPrevia,mostrar=true)=>{
    if(!contextoActual.current)return;
    const intento=++ultimaComprension.current;
    try{const r=await entenderCapturaAccion(familiaId,cuentaId,{capturaId,capturadaEl,titulosVistos:e?.titulosVistos??[],vistos:e?.vistos??[],ajustes:e?.ajustes??[]});
      if(intento!==ultimaComprension.current)return;
      if(r.ok&&r.estado==="revisar"&&r.motivo==="ajustes"&&e?.ajustes.length){ponerEntendidas(null);avisar(textos.revisarAjustes);}
      if(r.ok&&r.estado==="aplicada"){if(mostrar){mostrarComprension(r.fichas,fuente);router.refresh();}return r.fichas;}
    }catch{/* El recibo guardado y el resultado anterior permanecen disponibles. */}
  },[familiaId,cuentaId,router,mostrarComprension]);
  const sincronizador=useRef<ReturnType<typeof coordinarSincronizacionCaptura>|null>(null);
  useLayoutEffect(()=>{sincronizador.current=coordinarSincronizacionCaptura(async ()=>{
    try{
      if(navigator.onLine){
        ponerBorradores(await listarBorradoresLocales().catch(()=>[]));
        const r=await sincronizarCapturas(colaCapturasWeb,cuentaId,familiaId,{guardar},5);
        ponerPendientes(r.pendientes);
        if(r.enviadas){
          avisar(textos.guardada);
          if(r.ultima){ponerEntendidas(null);ponerResultado({id:r.ultima.guardada.tarea_id,captura_id:r.ultima.guardada.captura_id,familia_id:familiaId,titulo:r.ultima.entrada.texto,revision:0});}
          let ultimaAplicada:{fichas:FichaEntendida[];origen:"texto"|"voz"}|null=null;
          for(const {entrada,guardada} of r.guardadas){
            const fichas=await comprender(guardada.captura_id,entrada.origen,entrada.capturadaEl??null,eleccionesEnVuelo.current.get(entrada.id),false);
            eleccionesEnVuelo.current.delete(entrada.id);
            if(fichas)ultimaAplicada={fichas,origen:entrada.origen};
          }
          if(ultimaAplicada)mostrarComprension(ultimaAplicada.fichas,ultimaAplicada.origen);
          router.refresh();
          if(r.pendientes&&r.enviadas===5)void sincronizador.current?.();
        }
      }else ponerPendientes((await colaCapturasWeb.listar(cuentaId,familiaId)).length);
    }catch{/* La cola persistente se conserva; no se confirma un envío fallido. */}
  });return()=>{sincronizador.current=null;};},[cuentaId,familiaId,guardar,router,comprender,mostrarComprension]);
  const sincronizar=useCallback(()=>sincronizador.current?.()??Promise.resolve(),[]);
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
    const entrada:CapturaPendiente={id:id.current??crypto.randomUUID(),texto:valor,origen:fuente,familiaId,cuentaId,capturadaEl:diaCaptura()};
    id.current=entrada.id;
    const elegida=eleccion??(previa?{titulosVistos:previa.plan.titulosVistos,vistos:previa.plan.vistos,ajustes:[]}:undefined);
    if(elegida)eleccionesEnVuelo.current.set(entrada.id,elegida);

    try{
      // Guardar en el teléfono antes de la red. Si no hay almacenamiento, solo
      // confirmar tras respuesta del servidor; si falla, conservar el texto.
      let local=false;
      try{await colaCapturasWeb.guardar(entrada);local=true;}catch{/* alternativa en línea */}
      if(!local){const r=await guardar(entrada);ponerEntendidas(null);ponerResultado({id:r.tarea_id,captura_id:r.captura_id,familia_id:familiaId,titulo:entrada.texto,revision:0});avisar(textos.guardada);router.refresh();await comprender(r.captura_id,fuente,entrada.capturadaEl??null,elegida);eleccionesEnVuelo.current.delete(entrada.id);}
      else {ponerPendientes((await colaCapturasWeb.listar(cuentaId,familiaId)).length);avisar(textos.enCola);}
      ponerReciboMedido(r=>({numero:(r?.numero??0)+1,origen:fuente}));
      escribir("");ponerPrevia(null);ponerEleccion(null);id.current=null;origen.current="texto";abrir(false);
      if(local){
        if(navigator.onLine)await sincronizar();
        if(eleccionesEnVuelo.current.has(entrada.id)&&elegida?.ajustes.length)avisar(textos.ajustesSinConexion);
      }
      eleccionesEnVuelo.current.delete(entrada.id);
    }catch{eleccionesEnVuelo.current.delete(entrada.id);escribir(valor);origen.current=fuente;abrir(true);avisar(m.errorGuardar);}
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
  const contextoPrevia=contextoComprension?{...contextoComprension,hoy:new Intl.DateTimeFormat("en-CA",{timeZone:"America/Santiago",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date())}:null;
  useEffect(()=>{
    if(!abierta||grabando||!texto.trim()||!contextoComprension)return;
    const reloj=setTimeout(()=>{
      const ctx={...contextoComprension,hoy:new Intl.DateTimeFormat("en-CA",{timeZone:"America/Santiago",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date())};
      ponerTextoCalculado(texto);const plan=prepararVistaPrevia(texto,ctx,true);ponerPrevia(plan?{texto,plan}:null);
    },ESPERA_VISTA_PREVIA_MS);
    return()=>clearTimeout(reloj);
  },[texto,grabando,abierta,contextoComprension]);
  const vistaLista=!!previa&&previa.texto===texto;
  function elegirPrevia(indice:number,campo:AjustePrevio["campo"],valor:string|null){
    if(!previa||!vistaLista)return;
    ponerEleccion(actual=>elegirEnVista(previa.plan,actual,{indice,campo,valor}));
  }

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
  async function elegirEntendida(indice:number,campo:AjustePrevio["campo"],valor:string|null){
    const f=entendidas?.find(f=>f.indice===indice),ctx=contextoActual.current;if(!f||!ctx||cambiando.current||!enLinea)return;
    tocadaEntendida.current=true;cambiando.current=true;ocupar(true);ponerErrorEntendi("");
    try{const datos=datosAjuste(f,campo,valor),r=await ajustarResultadoAccion(familiaId,cuentaId,{tipo:f.tipoObjeto,id:f.id,revision:f.revision,datos,palabras:campo==="ambito_id"?palabrasPista(f.titulo,contextoLocal(ctx,f.titulo)):[]});
      if(!r.ok){ponerErrorEntendi(r.motivo==="conflicto"?textos.entendi.errorConflicto:textos.entendi.errorGuardar);return;}
      ponerEntendidas(actual=>actual?.map(v=>v.id===f.id?fichaTrasAjuste(v,datos,r.resultado):v)??null);
      if(r.aprendido)avisar(textos.entendi.aprendido);router.refresh();
    }catch{ponerErrorEntendi(textos.entendi.errorGuardar);}finally{cambiando.current=false;ocupar(false);}
  }
  async function guardarApodoEntendida(_indice:number,personaId:string,apodo:string){
    const ctx=contextoActual.current,p=ctx?.personas.find(p=>p.id===personaId);if(!p||p.apodos.length>=5||cambiando.current||!enLinea)return;
    tocadaEntendida.current=true;cambiando.current=true;ocupar(true);ponerErrorEntendi("");
    try{const r=await guardarApodosAccion(familiaId,cuentaId,{personaId,integranteId:null,apodos:[...p.apodos,apodo]});
      if(r.ok){avisar(textos.apodos.guardado(apodo));router.refresh();}
      else ponerErrorEntendi(r.motivo==="apodo_es_nombre"||r.motivo==="apodo_en_uso"||r.motivo==="apodo_invalido"||r.motivo==="apodo_repetido"?textos.apodos[r.motivo]:textos.entendi.errorGuardar);
    }catch{ponerErrorEntendi(textos.entendi.errorGuardar);}finally{cambiando.current=false;ocupar(false);}
  }
  async function pedirEntendida(indice:number,integranteId:string){
    const f=entendidas?.find(f=>f.indice===indice);if(!f||f.dudas.length||cambiando.current||!enLinea)return;
    tocadaEntendida.current=true;cambiando.current=true;ocupar(true);ponerErrorEntendi("");
    const pedido={objeto:f.tipoObjeto,objetoId:f.id,revision:f.revision,paraId:integranteId,propuestaId:crypto.randomUUID()};
    try{const r=await proponerObjetoAccion(familiaId,cuentaId,pedido);
      if(!r.ok){ponerErrorEntendi(r.motivo==="CONFLICTO_REVISION"?textos.entendi.errorConflicto:textos.entendi.errorGuardar);return;}
      ponerEntendidas(actual=>actual?.map(v=>v.id===f.id?{...v,dirigida_a_id:integranteId,propuesta_id:pedido.propuestaId}:v)??null);router.refresh();
    }catch{ponerErrorEntendi(textos.entendi.errorGuardar);}finally{cambiando.current=false;ocupar(false);}
  }
  async function deshacerEntendidas(){
    if(!entendidas?.length||cambiando.current||!enLinea)return;cambiando.current=true;ocupar(true);ponerErrorEntendi("");
    try{const r=await deshacerEntendidasAccion(familiaId,cuentaId,{capturaId:entendidas[0].captura_id,cambios:cambiosDeshacer(entendidas)});
      if(!r.ok){ponerErrorEntendi(r.motivo==="conflicto"?textos.entendi.errorConflicto:textos.entendi.errorGuardar);return;}
      ponerEntendidas(null);avisar(textos.deshecha);router.refresh();
    }catch{ponerErrorEntendi(textos.entendi.errorGuardar);}finally{cambiando.current=false;ocupar(false);}
  }
  async function editarEntendida(){
    const f=entendidas?.find(f=>f.indice===editandoEntendida);if(!f||cambiando.current||!borrador.trim())return;
    cambiando.current=true;ocupar(true);ponerErrorEdicion("");
    try{const r=await editarEntendidaAccion(familiaId,cuentaId,{capturaId:f.captura_id,cambio:{id:f.id,tipo:f.tipoObjeto,revision:f.revision,revision_propuesta:f.propuesta_id?0:null,titulo:borrador}});
      if(!r.ok){ponerErrorEdicion(r.motivo==="conflicto"?textos.errorConflicto:textos.errorEdicion);return;}
      ponerEntendidas(actual=>actual?.map(v=>v.id===f.id?{...v,titulo:borrador,revision:v.revision+1}:v)??null);ponerEditandoEntendida(null);router.refresh();
    }catch{ponerErrorEdicion(textos.errorEdicion);}finally{cambiando.current=false;ocupar(false);}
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
    <Marco sinLeer={sinLeer} baseRuta={`/familia/${familiaId}`} nombrePerfil={nombre} colorPerfil={color}
      logotipo={logotipo} isotipo={isotipo} abrirCaptura={abrirCaptura}
      extra={editandoEntendida!==null?<HojaInferior titulo={textos.editar} cerrar={()=>{if(!cambiando.current){ponerEditandoEntendida(null);ponerErrorEdicion("");}}}>
        <form className={s.pila} onSubmit={e=>{e.preventDefault();void editarEntendida();}}>
          <label className={s.campo}><span>{textos.titulo}</span><textarea data-enfoque-inicial="" className={s.entradaCampo} rows={3} value={borrador} onChange={e=>ponerBorrador(e.target.value)} disabled={ocupada}/></label>
          {errorEdicion&&<p role="alert">{errorEdicion}</p>}<Boton principal type="submit" disabled={ocupada||!borrador.trim()}>{m.guardar}</Boton>
        </form>
      </HojaInferior>:objetivo?<HojaInferior titulo={objetivo.descartar?textos.eliminar:textos.editar} cerrar={()=>{if(!cambiando.current){ponerObjetivo(null);ponerErrorEdicion("");}}}>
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
      </HojaInferior>:abierta&&<HojaInferior titulo={m.capturar} cerrar={()=>{voz.controles.cancelar();ponerEleccion(null);ponerPrevia(null);abrir(false);}}>
        <form className={s.pila} onSubmit={e=>{e.preventDefault();void enviar();}}>
          <label className={s.campo}><span>{m.capturaAyuda}</span>
            <textarea ref={campoCaptura} className={s.entradaCampo} data-enfoque-inicial="" rows={4} value={grabando?[texto.trimEnd(),voz.parcial].filter(Boolean).join(" "):texto} disabled={ocupada||grabando}
              onChange={e=>{teclaCapturaMedida();ponerTextoCalculado("");escribir(e.target.value);id.current=null;}} placeholder={m.capturaCampo}/>
          </label>
          <GrabadoraVoz voz={voz.controles} grabando={voz.escuchando} preparando={voz.preparando} niveles={voz.niveles} segundos={voz.segundos} bloqueada={ocupada}
            abrir={()=>{campoCaptura.current?.focus();if(!voz.controles.disponible())voz.setEstadoVoz(textos.vozError);}}/>
          {!grabando&&contextoPrevia&&texto.trim()&&(textoCalculado!==texto?<div className={s.siluetaEntendi} aria-hidden="true"/>:previa&&<TarjetaEntendi modo="previa" contexto={contextoPrevia} fichas={fichasDeVista(texto,previa.plan,contextoPrevia,eleccion)} ocupada={ocupada} elegir={elegirPrevia}/>)}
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
      {entendidas&&contextoComprension&&<div onClickCapture={()=>{tocadaEntendida.current=true;}}><TarjetaEntendi key={entendidas[0]?.captura_id} fichas={entendidas} contexto={contextoComprension} modo="resultado" ocupada={ocupada||!enLinea}
        guardarApodo={(i,id,a)=>void guardarApodoEntendida(i,id,a)} elegir={(i,c,v)=>void elegirEntendida(i,c,v)} pedirA={(i,id)=>void pedirEntendida(i,id)} deshacer={()=>void deshacerEntendidas()}
        cerrar={()=>{ponerEntendidas(null);ponerErrorEntendi("");}} editar={indice=>{const f=entendidas.find(f=>f.indice===indice);if(f){ponerBorrador(f.titulo);ponerErrorEdicion("");ponerEditandoEntendida(indice);}}}
        error={errorEntendi&&<p role="alert">{errorEntendi}</p>}/></div>}
      {!entendidas&&resultado&&<ResultadoCaptura filas={[{id:resultado.id,titulo:resultado.titulo,tipo:"tarea",porRevisar:true}]}
        ocupada={ocupada||!enLinea} editar={id=>{if(id===resultado.id)abrirGestion(resultado);}}
        deshacer={()=>void cambiar(true,resultado)} cerrar={()=>{ponerResultado(null);ponerErrorEdicion("");}}
        error={errorEdicion&&!editando&&<p role="alert">{errorEdicion}</p>}/>}
      {children}
    </Marco>
    </gestionCaptura.Provider>
  </captura.Provider>;
}
