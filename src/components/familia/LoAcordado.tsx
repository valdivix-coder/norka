"use client";
import {useEffect,useRef,useState} from "react";
import {useRouter} from "next/navigation";
import {proponerAcuerdoAccion,responderAcuerdoAccion} from "@/app/familia/acuerdo-acciones";
import {Boton} from "@/components/interfaz/Elementos";
import {HojaInferior} from "@/components/interfaz/HojaInferior";
import {cambiarParte,divisionCercana,mismoAcuerdo,moverDivision,partesValidas,sumaPartes,type Acuerdo,type Parte,type RespuestaAcuerdo} from "@/core/usecases/acuerdo";
import {vibrar,vibrarDeshacer,vibrarPaso} from "@/data/haptica";
import {sonar} from "@/data/sonidos";
import type {IntegranteEnEquilibrio} from "@/lib/familia/equilibrio-presentacion";
import {diaYMes} from "@/lib/familia/formato-entendi";
import {equilibrio as m,interfaz as mi} from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
import {Barra,colorDe} from "./BarraReparto";
import e from "./equilibrio.module.css";
import {useEnvioDiferido} from "./useEnvioDiferido";

type Aviso={texto:string;deshacer?:boolean};
const PASO=5;
/** 4.5 · «Cambiar lo acordado»: se propone a los demás corresponsables y rige cuando todos aceptan. */
export function LoAcordado({familiaId,cuentaId,yo,partes,integrantes,acuerdo}:{
 familiaId:string;cuentaId:string;yo:string;partes:readonly Parte[];integrantes:ReadonlyMap<string,IntegranteEnEquilibrio>;acuerdo:Acuerdo|null;
}){
 const router=useRouter(),nombre=(id:string)=>integrantes.get(id)?.nombre??"",zona=useRef<HTMLElement>(null);
 const [cambiando,cambiar]=useState(false),[aviso,avisar]=useState<Aviso|null>(null),[elegida,elegir]=useState<RespuestaAcuerdo|null>(null);
 const [recibido,recibir]=useState(acuerdo);
 if(recibido!==acuerdo){recibir(acuerdo);elegir(null);}
 // Desde un aviso (#acuerdo) la propuesta se abre en una hoja, sin tener que buscarla más abajo.
 const [directa,abrirDirecta]=useState(false);
 useEffect(()=>{
  const mirar=()=>{if(window.location.hash!=="#acuerdo")return;window.history.replaceState(window.history.state,"",window.location.pathname);abrirDirecta(true);};
  const reloj=setTimeout(mirar,0);
  window.addEventListener("hashchange",mirar);
  return()=>{clearTimeout(reloj);window.removeEventListener("hashchange",mirar);};
 },[]);
 const porResponder=!!acuerdo&&acuerdo.deId!==yo&&!acuerdo.acepte&&!elegida;
 function fallo(motivo:string,desde?:string){
  elegir(null);
  if(desde){avisar({texto:m.repartoEnPausa(diaYMes(desde))});return;}
  avisar({texto:motivo==="conexion"?navigator.onLine?m.errorGuardar:m.sinConexion:motivo==="en_espera"?m.yaHayUno:m.cambio});
  if(motivo!=="conexion")router.refresh();
 }
 const {preparar,cancelar}=useEnvioDiferido(async({id,respuesta}:{id:string;respuesta:RespuestaAcuerdo})=>{
  try{
   const r=await responderAcuerdoAccion(familiaId,cuentaId,{id,respuesta});
   if(!r.ok){fallo(r.motivo);return;}
   avisar(r.estado==="vencido"?{texto:m.cambio}:r.estado==="vigente"?{texto:m.rige}:null);router.refresh();
  }catch{fallo("conexion");}
 });
 function responder(respuesta:RespuestaAcuerdo){
  elegir(respuesta);vibrar();if(respuesta==="aceptar")sonar("acuerdo");
  preparar({id:acuerdo!.id,respuesta});avisar({texto:m.respondiste[respuesta],deshacer:true});
  // Desde la hoja, la sección puede estar más abajo: se muestra con su «Deshacer».
  if(directa)zona.current?.scrollIntoView({block:"end"});
  abrirDirecta(false);zona.current?.focus({preventScroll:true});
 }
 const describir=(l:readonly Parte[])=>partes.map(p=>m.parte(nombre(p.id),l.find(x=>x.id===p.id)?.proporcion??0)).join(" · ");
 const detalle=(a:Acuerdo)=><>
  <p>{a.deId===yo?m.propusisteAcuerdo:m.proponeAcuerdo(nombre(a.deId))}</p>
  <Barra partes={partes.map(p=>({id:p.id,proporcion:a.partes.find(x=>x.id===p.id)?.proporcion??0}))} integrantes={integrantes}/>
  <p><strong>{describir(a.partes)}</strong></p>
 </>;
 const botones=<div className={s.opciones}><Boton principal onClick={()=>responder("aceptar")}>{m.aceptarAcuerdo}</Boton><Boton texto onClick={()=>responder("declinar")}>{m.declinarAcuerdo}</Boton></div>;
 return <section ref={zona} id="acuerdo" tabIndex={-1} className={s.pila}>
  <h2 className={s.seccionTitulo}>{m.loAcordado}</h2>
  <Barra partes={partes} integrantes={integrantes}/>
  <p>{describir(partes)}</p>
  {acuerdo?<div className={`${s.tarjeta} ${s.pila}`} data-acuerdo={acuerdo.deId===yo?"mio":acuerdo.acepte?"aceptado":"recibido"}>
    {detalle(acuerdo)}
    <p className={s.suave}>{(acuerdo.acepte&&acuerdo.deId!==yo)||elegida==="aceptar"?m.aceptasteAcuerdo+" ":""}{m.cuandoAcepten}</p>
    {!elegida&&(acuerdo.deId===yo?<div className={s.opciones}><Boton onClick={()=>responder("retirar")}>{m.retirar}</Boton></div>
     :!acuerdo.acepte&&botones)}
   </div>
   :<div className={s.opciones}><Boton onClick={()=>{avisar(null);cambiar(true);}}>{m.cambiarAcordado}</Boton></div>}
  {aviso&&<p role="status" aria-live="polite" className={e.avisoAcuerdo}>{aviso.texto}
   {aviso.deshacer&&elegida&&<Boton texto onClick={()=>{if(!cancelar())return;elegir(null);avisar(null);vibrarDeshacer();sonar("deshacer");}}>{mi.deshacer}</Boton>}</p>}
  {directa&&porResponder&&<HojaInferior titulo={m.loAcordado} cerrar={()=>abrirDirecta(false)}>
   <div className={s.pila}>{detalle(acuerdo)}<p className={s.suave}>{m.ahora(partes.map(p=>p.proporcion))}. {m.cuandoAcepten}</p>{botones}</div>
  </HojaInferior>}
  {cambiando&&<HojaInferior titulo={m.cambiarAcordado} cerrar={()=>cambiar(false)}>
   <Cambiar actuales={partes} integrantes={integrantes} enviar={async(id,nuevas)=>{
    try{
     const r=await proponerAcuerdoAccion(familiaId,cuentaId,{id,partes:nuevas});
     if(!r.ok&&r.motivo==="conexion")return false;
     cambiar(false);
     if(r.ok){vibrar();sonar("acuerdo");router.refresh();}else fallo(r.motivo,r.desde);
     return true;
    }catch{return false;}
   }}/>
  </HojaInferior>}
 </section>;
}

/** Una sola barra con el color de cada persona: se arrastra la división, se usan las flechas o se escribe el número. */
function Cambiar({actuales,integrantes,enviar}:{actuales:readonly Parte[];integrantes:ReadonlyMap<string,IntegranteEnEquilibrio>;enviar:(id:string,partes:Parte[])=>Promise<boolean>}){
 const [partes,poner]=useState<Parte[]>(()=>[...actuales]),[ocupado,ocupar]=useState(false),[error,fallar]=useState(false);
 // El mismo intento conserva su identificador: reintentar no crea dos propuestas.
 const [intento]=useState(()=>crypto.randomUUID()),suma=sumaPartes(partes);
 const pista=useRef<HTMLDivElement>(null),[tomada,tomar]=useState<number|null>(null);
 const nombre=(id:string)=>integrantes.get(id)?.nombre??"",limite=(i:number)=>sumaPartes(partes.slice(0,i+1));
 const punto=(x:number)=>{const r=pista.current!.getBoundingClientRect();return Math.min(1,Math.max(0,(x-r.left)/r.width))*suma;};
 // La barra avanza de 5 en 5, con el dedo o con las flechas, y cada escalón se siente. Escribiendo se elige cualquier número.
 const llevar=(i:number,hasta:number)=>{const nuevas=moverDivision(partes,i,hasta);if(!mismoAcuerdo(nuevas,partes)){poner(nuevas);vibrarPaso();}};
 const arrastrar=(i:number,x:number)=>llevar(i,Math.round(punto(x)/PASO)*PASO);
 const flecha=(i:number,sube:boolean)=>llevar(i,sube?(Math.floor(limite(i)/PASO)+1)*PASO:(Math.ceil(limite(i)/PASO)-1)*PASO);
 const hoy=actuales.slice(0,-1).map((_,i)=>sumaPartes(actuales.slice(0,i+1)));
 const soltar=()=>tomar(null);
 return <form className={s.pila} onSubmit={async x=>{x.preventDefault();if(ocupado)return;ocupar(true);fallar(false);if(!await enviar(intento,partes)){ocupar(false);fallar(true);}}}>
  <ul className={e.acuerdo} data-par={partes.length===2||undefined}>{partes.map(p=><li key={p.id}>
   <label className={e.nombre} htmlFor={"parte-"+p.id}><span className={e.punto} style={colorDe(integrantes.get(p.id)!.color)} aria-hidden="true"/>{nombre(p.id)}</label>
   <span className={e.numero}><input id={"parte-"+p.id} type="number" inputMode="numeric" min={0} max={100} step={1} value={String(p.proporcion)} style={{width:`${String(p.proporcion).length}ch`}}
     onFocus={x=>x.target.select()} onChange={x=>poner(l=>cambiarParte(l,p.id,x.target.valueAsNumber))}/><span aria-hidden="true">%</span></span></li>)}</ul>
  <div ref={pista} className={e.pista} data-pista="" data-tomada={tomada!==null||undefined}
   onPointerDown={x=>{if(x.button!==0||ocupado)return;const i=divisionCercana(partes,punto(x.clientX));if(i===null)return;x.currentTarget.setPointerCapture(x.pointerId);tomar(i);arrastrar(i,x.clientX);}}
   onPointerMove={x=>{if(tomada!==null)arrastrar(tomada,x.clientX);}} onPointerUp={soltar} onPointerCancel={soltar} onLostPointerCapture={soltar}>
   <div className={e.tramosPista} aria-hidden="true">{partes.map(p=><span key={p.id} style={{...colorDe(integrantes.get(p.id)!.color),flexGrow:p.proporcion}}/>)}</div>
   {hoy.map((n,i)=><i key={i} className={e.marcaHoy} aria-hidden="true" style={{left:`${n}%`}}/>)}
   {partes.slice(0,-1).map((p,i)=>{const otra=partes[i+1],par=p.proporcion+otra.proporcion;return <span key={p.id} className={e.asa} data-tomada={tomada===i||undefined} style={{left:`${suma?limite(i)/suma*100:50}%`}}>
    <input type="range" min={0} max={par} step={1} value={p.proporcion} aria-label={m.entre(nombre(p.id),nombre(otra.id))}
     aria-valuetext={`${m.parte(nombre(p.id),p.proporcion)}, ${m.parte(nombre(otra.id),otra.proporcion)}`}
     onChange={x=>flecha(i,x.target.valueAsNumber>p.proporcion)}/></span>;})}
  </div>
  <div className={e.piePista}><p role="status" aria-live="polite" data-falta={suma!==100||undefined}>{suma===100?m.mover:m.sumaOtra(suma)}</p><p>{m.ahora(actuales.map(p=>p.proporcion))}</p></div>
  {error&&<p role="alert">{navigator.onLine?m.errorGuardar:m.sinConexion}</p>}
  <Boton principal type="submit" disabled={ocupado||!partesValidas(partes)||mismoAcuerdo(partes,actuales)}>{m.proponerAcuerdo}</Boton>
  <p className={`${s.suave} ${e.centrado}`}>{m.cuandoAcepten}</p>
 </form>;
}
