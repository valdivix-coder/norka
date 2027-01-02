"use client";
import {useEffect,useLayoutEffect,useRef,useState} from "react";
import {useRouter} from "next/navigation";
import {marcarAvisosAccion,responderPropuestaAccion} from "@/app/familia/avisos-acciones";
import {Icono} from "@/components/Icono";
import {SeViene} from "./SeViene";
import {haySeViene} from "@/core/usecases/anticipacion";
import type {SeVieneEnPantalla} from "@/lib/familia/anticipacion";
import {Boton,Vacio} from "@/components/interfaz/Elementos";
import Link from "@/components/interfaz/Enlace";
import {HojaInferior} from "@/components/interfaz/HojaInferior";
import {DURACION_DESHACER_MS} from "@/core/usecases/cambiar-tarea";
import {cambiarAvisos,FRASES_AJUSTE,puedeResponder,respuestaInvalida,type Aviso,type PropuestaEnAviso,type RespuestaPropuesta,type TareaEnAviso} from "@/core/usecases/propuestas";
import {sumarDias} from "@/core/usecases/recurrencia";
import {vibrar,vibrarDeshacer} from "@/data/haptica";
import {sonar} from "@/data/sonidos";
import {diaYMes} from "@/lib/familia/formato-entendi";
import {avisosFamilia as m,casas as mk,contactoFamilia as mc,interfaz as mi} from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
import {useAvisos} from "./AvisosFamilia";
import {EncabezadoReal} from "./PantallaReal";
import {TarjetaDeslizable} from "./TarjetaDeslizable";

// 4.2 · Avisos (prompt maestro §6.6; guía 4.0 §2.5, §7.12, §9.2 y §9.3).
// Una respuesta le llega a otra persona: se envía cuando se cierra «Deshacer», para que un error no le llegue a nadie.
type Respuesta={avisoId:string;propuesta:PropuestaEnAviso;respuesta:RespuestaPropuesta};
type Mensaje={texto:string;deshacer?:()=>void;reintentar?:()=>void};
type Hoja={aviso:Aviso;propuesta:PropuestaEnAviso;vista:"opciones"|"ajustar"};
const enSantiago=(d:Date)=>new Intl.DateTimeFormat("en-CA",{timeZone:"America/Santiago",year:"numeric",month:"2-digit",day:"2-digit"}).format(d);

export function PantallaAvisos({seViene}:{seViene?:SeVieneEnPantalla}){
 const {familiaId,cuentaId,nombres,conTelefono,bandeja,cambiar,recargar}=useAvisos();
 const router=useRouter();
 const [hoy]=useState(()=>enSantiago(new Date()));
 const [mensaje,ponerMensaje]=useState<Mensaje|null>(null);
 const [hoja,ponerHoja]=useState<Hoja|null>(null);
 // Lo respondido se ve al instante, aunque todavía no se haya enviado.
 const [respondidas,ponerRespondidas]=useState<ReadonlyMap<string,RespuestaPropuesta>>(new Map());
 const pendiente=useRef<(Respuesta&{reloj:ReturnType<typeof setTimeout>})|null>(null);
 const relojMensaje=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 const lista=useRef<HTMLUListElement>(null);

 function mostrar(a:Mensaje|null){
  clearTimeout(relojMensaje.current);ponerMensaje(a);
  if(a&&!a.reintentar)relojMensaje.current=setTimeout(()=>ponerMensaje(v=>v===a?null:v),DURACION_DESHACER_MS);
 }
 const olvidar=(id:string)=>ponerRespondidas(v=>{const n=new Map(v);n.delete(id);return n;});
 async function enviar(r:Respuesta){
  let motivo:string;
  try{
   if(!navigator.onLine)motivo="conexion";
   else{
    const v=await responderPropuestaAccion(familiaId,cuentaId,{propuestaId:r.propuesta.id,tipo:r.propuesta.tipo,revision:r.propuesta.revision,respuesta:r.respuesta});
    if(v.ok){
     const ajuste=r.respuesta.respuesta==="ajustada"?r.respuesta:null;
     cambiar(b=>cambiarAvisos(b,a=>a.id!==r.avisoId||!a.propuesta?a:{...a,leido:true,propuesta:{...a.propuesta,estado:v.valor.estado,revision:v.valor.revision,
      respuestaFecha:ajuste?.fecha??null,respuestaNota:ajuste?.nota??null}}));
     olvidar(r.propuesta.id);router.refresh();return;
    }
    motivo=v.motivo;
   }
  }catch{motivo="conexion";}
  // No quedó guardado: la tarjeta vuelve a mostrar sus botones y se dice por qué.
  olvidar(r.propuesta.id);
  if(motivo==="conexion"||motivo==="respuesta"){mostrar({texto:navigator.onLine?m.errorGuardar:m.sinConexion,reintentar:()=>responder(r)});return;}
  if(motivo==="sesion"){router.refresh();return;}
  mostrar({texto:motivo==="tomada"?m.tomada:motivo==="no_disponible"?m.noDisponible:m.cambio});
  void recargar();
 }
 /** Envía ya lo que esperaba el cierre del aviso (otra respuesta, salir de la pantalla u ocultar la app). */
 function soltar(){
  const p=pendiente.current;
  if(!p)return;
  clearTimeout(p.reloj);pendiente.current=null;void enviar(p);
 }
 const ultima=useRef(soltar);
 useLayoutEffect(()=>{ultima.current=soltar;});
 useEffect(()=>{
  const irse=()=>ultima.current(),ocultar=()=>{if(document.visibilityState==="hidden")irse();};
  document.addEventListener("visibilitychange",ocultar);window.addEventListener("pagehide",irse);
  return()=>{document.removeEventListener("visibilitychange",ocultar);window.removeEventListener("pagehide",irse);irse();clearTimeout(relojMensaje.current);};
 },[]);
 function responder(r:Respuesta){
  if(respuestaInvalida(r.propuesta.tipo,r.respuesta))return;
  soltar();ponerHoja(null);vibrar();
  if(r.respuesta.respuesta!=="declinada")sonar("acuerdo");
  ponerRespondidas(v=>new Map(v).set(r.propuesta.id,r.respuesta));
  pendiente.current={...r,reloj:setTimeout(()=>ultima.current(),DURACION_DESHACER_MS)};
  mostrar({texto:m.hecho[r.respuesta.respuesta](r.propuesta.titulo),deshacer:()=>{
   if(pendiente.current?.propuesta.id!==r.propuesta.id)return;
   clearTimeout(pendiente.current.reloj);pendiente.current=null;
   olvidar(r.propuesta.id);vibrarDeshacer();sonar("deshacer");mostrar(null);
  }});
  // Los botones desaparecen: el foco queda en la tarjeta.
  document.getElementById("aviso-"+r.avisoId)?.focus({preventScroll:true});
 }
 async function marcar(pedido:{accion:"leer";ids:string[]|null}|{accion:"archivar"|"recuperar";ids:string[]}){
  let ok=false;
  try{ok=(await marcarAvisosAccion(familiaId,cuentaId,pedido)).ok;}catch{/* sin red */}
  return ok;
 }
 async function archivar(a:Aviso){
  // Todavía no le llega a nadie más: se guarda enseguida y «Deshacer» lo recupera.
  cambiar(b=>cambiarAvisos(b,x=>x.id===a.id?null:x));
  const guardado=marcar({accion:"archivar",ids:[a.id]});
  soltar();
  mostrar({texto:m.archivado,deshacer:()=>{vibrarDeshacer();sonar("deshacer");mostrar(null);
   void guardado.then(()=>marcar({accion:"recuperar",ids:[a.id]})).then(()=>recargar());}});
  if(!await guardado){mostrar({texto:m.errorGuardar});void recargar();}
 }
 async function leerTodo(){
  cambiar(b=>({sinLeer:0,avisos:b.avisos.map(a=>({...a,leido:true}))}));
  if(!await marcar({accion:"leer",ids:null})){mostrar({texto:m.errorGuardar});void recargar();}
 }
 // Un aviso queda leído al verlo en pantalla (§6.6). Los que se ven juntos se marcan en un solo envío.
 const vistos=useRef(new Set<string>());
 const nuevos=bandeja?.avisos.filter(a=>!a.leido).map(a=>a.id).join()??"";
 const verLeidos=useRef<(ids:string[])=>void>(()=>{});
 useLayoutEffect(()=>{verLeidos.current=ids=>{
  ids.forEach(id=>vistos.current.add(id));
  cambiar(b=>cambiarAvisos(b,a=>ids.includes(a.id)?{...a,leido:true}:a));
  void marcar({accion:"leer",ids}).then(ok=>{if(!ok)ids.forEach(id=>vistos.current.delete(id));});
 };});
 useEffect(()=>{
  if(!nuevos||!lista.current)return;
  const juntos=new Set<string>();let reloj:ReturnType<typeof setTimeout>|undefined;
  const mirar=()=>{clearTimeout(reloj);if(juntos.size&&document.visibilityState==="visible")reloj=setTimeout(()=>verLeidos.current([...juntos]),1000);};
  const ojo=new IntersectionObserver(l=>{
   for(const e of l){const id=(e.target as HTMLElement).dataset.aviso!;if(e.isIntersecting&&!vistos.current.has(id))juntos.add(id);else juntos.delete(id);}
   mirar();
  },{threshold:.6});
  const ids=new Set(nuevos.split(","));
  lista.current.querySelectorAll<HTMLElement>("[data-aviso]").forEach(n=>{if(ids.has(n.dataset.aviso!))ojo.observe(n);});
  document.addEventListener("visibilitychange",mirar);
  return()=>{ojo.disconnect();clearTimeout(reloj);document.removeEventListener("visibilitychange",mirar);};
 },[nuevos]);

 // 4.3: al tocar un aviso del teléfono (#aviso-…) la lista baja hasta esa tarjeta y le da el foco.
 useEffect(()=>{
  const ir=()=>{
   const id=/^#(aviso-[0-9a-f-]{36})$/.exec(window.location.hash)?.[1],n=id?document.getElementById(id):null;
   if(n){n.scrollIntoView({block:"center"});n.focus({preventScroll:true});}
  };
  const reloj=setTimeout(ir,0);
  window.addEventListener("hashchange",ir);
  return()=>{clearTimeout(reloj);window.removeEventListener("hashchange",ir);};
 },[]);

 // «Aceptar» o «Declinar» tocados en el propio aviso del teléfono: queda respondido, con «Deshacer» a la vista. El ancla se usa una sola vez.
 const desdeAviso=useRef<()=>void>(()=>{});
 useLayoutEffect(()=>{desdeAviso.current=()=>{
  const [,accion,id]=/^#(aceptar|declinar)-([0-9a-f-]{36})$/.exec(window.location.hash)??[];
  const a=id?bandeja?.avisos.find(x=>x.id===id):undefined;
  if(!a)return;
  window.history.replaceState(window.history.state,"",window.location.pathname);
  document.getElementById("aviso-"+id)?.scrollIntoView({block:"center"});
  if(a.propuesta&&puedeResponder(a)&&!respondidas.has(a.propuesta.id))responder({avisoId:a.id,propuesta:a.propuesta,respuesta:{respuesta:accion==="aceptar"?"aceptada":"declinada"}});
 };});
 useEffect(()=>{
  const ir=()=>desdeAviso.current(),reloj=setTimeout(ir,0);
  window.addEventListener("hashchange",ir);
  return()=>{clearTimeout(reloj);window.removeEventListener("hashchange",ir);};
 },[bandeja]);

 const base=`/familia/${familiaId}`;
 /** Un recordatorio que ya llegó: lleva a su tarea en Hoy, donde están «Hecho» y «Posponer». */
 function recordatorio(a:Aviso,t:TareaEnAviso){
  const vencida=t.plazoFecha<hoy;
  const cuando=vencida?m.vencida(diaYMes(t.plazoFecha)):t.plazoFecha===hoy?m.venceHoy:t.plazoFecha===sumarDias(hoy,1)?m.venceManana:m.venceEl(diaYMes(t.plazoFecha));
  return <li key={a.id} id={"aviso-"+a.id} data-aviso={a.id} data-nuevo={a.leido?undefined:""} tabIndex={-1} className={s.avisoTarjeta}>
   <TarjetaDeslizable izquierda={{texto:m.archivar,hacer:()=>void archivar(a)}}>
    <p className={s.avisoTexto}>{!a.leido&&<span className={s.avisoNuevo}><span className={s.soloLector}>{m.nuevo}</span></span>}{t.titulo}</p>
    <p className={s.recordatorioDato}>{vencida&&<Icono tipo="reloj"/>}{m.vence(cuando,t.plazoHora)}</p>
    <div className={s.opciones}>
     {vencida&&<Link className={s.boton} aria-label={m.cambiarPlazoDe(t.titulo)} href={`${base}/hoy#plazo-${t.id}`}>{m.cambiarPlazo}</Link>}
     <Link className={s.boton} aria-label={m.verTareaDe(t.titulo)} href={`${base}/hoy#tarea-${t.id}`}>{m.verTarea}</Link>
     <Boton texto aria-label={m.archivarDe(t.titulo)} onClick={()=>void archivar(a)}>{m.archivar}</Boton>
    </div>
   </TarjetaDeslizable>
  </li>;
 }
 function tarjeta(a:Aviso){
  if(a.tarea)return recordatorio(a,a.tarea);
  const p=a.propuesta,nombre=(a.deId&&nombres.get(a.deId))||m.alguien;
  const local=p?respondidas.get(p.id):undefined;
  const abierta=puedeResponder(a)&&!local;
  const estado=local?.respuesta??p?.estado;
  const r=(respuesta:RespuestaPropuesta)=>p&&responder({avisoId:a.id,propuesta:p,respuesta});
  const fecha=local?.respuesta==="ajustada"?local.fecha:p?.respuestaFecha,nota=local?.respuesta==="ajustada"?local.nota:p?.respuestaNota;
  let texto:string;
  const acuerdo=Object.hasOwn(m.acuerdo,a.tipo)?m.acuerdo[a.tipo](nombre):null;
  const persona=a.persona;
  if(acuerdo)texto=acuerdo;
  else if(persona)texto=mk.aviso(nombre,persona.nombre);
  else if(!p)texto=conTelefono?m.pidioNumero:mc.avisoTelefono;
  else if(a.tipo==="respuesta")texto=p.estado==="enviada"?p.titulo:m.respuesta[p.estado](nombre,p.titulo);
  else texto=m.propone(nombre,p.titulo);
  return <li key={a.id} id={"aviso-"+a.id} data-aviso={a.id} data-nuevo={a.leido?undefined:""} tabIndex={-1} className={s.avisoTarjeta}>
   <TarjetaDeslizable derecha={abierta?{texto:<><Icono tipo="hecho"/>{m.aceptar}</>,hacer:()=>r({respuesta:"aceptada"})}:undefined}
    izquierda={abierta?{texto:m.ajustar,hacer:()=>ponerHoja({aviso:a,propuesta:p!,vista:"opciones"})}:{texto:m.archivar,hacer:()=>void archivar(a)}}>
    <p className={s.avisoTexto}>{!a.leido&&<span className={s.avisoNuevo}><span className={s.soloLector}>{m.nuevo}</span></span>}{texto}</p>
    <p className={s.suave}>{diaYMes(enSantiago(new Date(a.creadoEn)))}{a.tipo==="propuesta"&&p?.plazoFecha&&!fecha?" · "+m.plazo(diaYMes(p.plazoFecha)):""}</p>
    {a.tipo==="propuesta"&&estado&&estado!=="enviada"&&<p className={s.avisoEstado}>{m.miRespuesta[estado]}</p>}
    {fecha&&<p>{m.nuevaFecha(diaYMes(fecha))}</p>}
    {nota&&<p className={s.avisoNota}>{m.nota(nota)}</p>}
    <div className={s.opciones}>
     {abierta?<>
      <Boton principal aria-label={m.aceptarDe(p!.titulo)} onClick={()=>r({respuesta:"aceptada"})}>{m.aceptar}</Boton>
      <Boton aria-label={m.ajustarDe(p!.titulo)} onClick={()=>ponerHoja({aviso:a,propuesta:p!,vista:"ajustar"})}>{m.ajustar}</Boton>
      <Boton texto aria-label={m.declinarDe(p!.titulo)} onClick={()=>r({respuesta:"declinada"})}>{m.declinar}</Boton>
     </>:<>
      {acuerdo&&<Link className={s.boton} href={base+"/equilibrio#acuerdo"}>{m.verEquilibrio}</Link>}
      {persona&&<Link className={s.boton} aria-label={mk.verDe(persona.nombre)} href={`${base}/persona?id=${persona.id}`}>{mk.ver}</Link>}
      {!acuerdo&&!persona&&!p&&!conTelefono&&<Link className={s.boton} href={base+"/perfil"}>{mc.agregarTelefono}</Link>}
      {!local&&<Boton texto aria-label={m.archivarDe(texto)} onClick={()=>void archivar(a)}>{m.archivar}</Boton>}
     </>}
    </div>
   </TarjetaDeslizable>
  </li>;
 }
 return <>
  <EncabezadoReal pantalla="avisos"/>
  {seViene&&<div className={s.pila}><SeViene familiaId={familiaId} datos={seViene}/></div>}
  {!bandeja?<section className={s.tarjeta}><p role="alert">{m.noSePudo}</p><Boton onClick={()=>router.refresh()}>{m.reintentar}</Boton></section>
   :bandeja.avisos.length===0?!haySeViene(seViene)&&<Vacio tipo="avisos" titulo={mi.sinAvisos} ayuda={mi.ayudaAvisos}><Link className={`${s.boton} ${s.principal}`} href={base+"/hoy"}>{mi.volverHoy}</Link></Vacio>
   :<div className={s.pila}>
     {bandeja.sinLeer>0&&<Boton texto className={s.avisosLeerTodo} onClick={()=>void leerTodo()}>{m.leerTodo}</Boton>}
     <ul ref={lista} className={s.listaAvisos}>{bandeja.avisos.map(tarjeta)}</ul>
    </div>}
  {hoja&&<HojaInferior titulo={hoja.vista==="ajustar"?m.ajustar:hoja.propuesta.titulo} cerrar={()=>ponerHoja(null)}>
   {hoja.vista==="opciones"?<div className={s.pila}>
     <Boton onClick={()=>ponerHoja({...hoja,vista:"ajustar"})}>{m.ajustar}</Boton>
     <Boton onClick={()=>responder({avisoId:hoja.aviso.id,propuesta:hoja.propuesta,respuesta:{respuesta:"declinada"}})}>{m.declinar}</Boton>
    </div>
    :<Ajustar propuesta={hoja.propuesta} guardar={respuesta=>responder({avisoId:hoja.aviso.id,propuesta:hoja.propuesta,respuesta})}/>}
  </HojaInferior>}
  {mensaje&&<div className={`${s.aviso} ${s.avisoDeshacer}`} role="status" aria-live="polite" data-aviso-respuesta="">
   <span>{mensaje.texto}</span>
   <span className={s.avisoAcciones}>
    {mensaje.deshacer&&<button type="button" onClick={mensaje.deshacer}>{mi.deshacer}</button>}
    {mensaje.reintentar&&<button type="button" onClick={()=>{const f=mensaje.reintentar!;mostrar(null);f();}}>{m.reintentar}</button>}
   </span>
  </div>}
 </>;
}

function Ajustar({propuesta,guardar}:{propuesta:PropuestaEnAviso;guardar:(r:RespuestaPropuesta)=>void}){
 const [hoy]=useState(()=>enSantiago(new Date()));
 const [fecha,ponerFecha]=useState<string|null>(null),[nota,ponerNota]=useState<string|null>(null);
 const respuesta:RespuestaPropuesta={respuesta:"ajustada",fecha,nota};
 return <form className={s.pila} onSubmit={e=>{e.preventDefault();if(!respuestaInvalida(propuesta.tipo,respuesta))guardar(respuesta);}}>
  <p className={s.suave}>{propuesta.tipo==="tarea"?m.ayudaAjustarTarea:m.ayudaAjustar}</p>
  {propuesta.tipo==="tarea"?<>
   <div className={s.opciones} role="group" aria-label={m.otraFecha}>{([[m.manana,1],[m.en3Dias,3],[m.enUnaSemana,7]] as const).map(([texto,dias])=>{
    const f=sumarDias(hoy,dias);
    return <Boton key={dias} type="button" className={s.opcion} aria-pressed={fecha===f} onClick={()=>ponerFecha(fecha===f?null:f)}>{texto}</Boton>;})}</div>
   <label className={s.campo}><span>{m.otraFecha}</span><input className={s.entradaCampo} type="date" min={hoy} value={fecha??""} onChange={e=>ponerFecha(e.target.value||null)}/></label>
  </>
  // 4.8: sin texto libre. Se elige una frase; volver a tocarla la quita.
  :<div className={s.opciones} role="group" aria-label={m.frases}>{FRASES_AJUSTE.map(f=>
    <Boton key={f} type="button" className={s.opcion} aria-pressed={nota===f} onClick={()=>ponerNota(nota===f?null:f)}>{f}</Boton>)}</div>}
  <Boton principal type="submit" disabled={respuestaInvalida(propuesta.tipo,respuesta)!==null}>{m.tomarAsi}</Boton>
 </form>;
}
