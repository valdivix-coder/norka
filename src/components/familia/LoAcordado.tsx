"use client";
import {useRef,useState} from "react";
import {useRouter} from "next/navigation";
import {proponerAcuerdoAccion,responderAcuerdoAccion} from "@/app/familia/acuerdo-acciones";
import {Boton} from "@/components/interfaz/Elementos";
import {HojaInferior} from "@/components/interfaz/HojaInferior";
import {cambiarParte,mismoAcuerdo,partesValidas,sumaPartes,type Acuerdo,type Parte,type RespuestaAcuerdo} from "@/core/usecases/acuerdo";
import {vibrar,vibrarDeshacer} from "@/data/haptica";
import {sonar} from "@/data/sonidos";
import type {IntegranteEnEquilibrio} from "@/lib/familia/equilibrio-presentacion";
import {equilibrio as m,interfaz as mi} from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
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
 function fallo(motivo:string){
  elegir(null);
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
  preparar({id:acuerdo!.id,respuesta});avisar({texto:m.respondiste[respuesta],deshacer:true});zona.current?.focus({preventScroll:true});
 }
 const describir=(l:readonly Parte[])=>partes.map(p=>m.parte(nombre(p.id),l.find(x=>x.id===p.id)?.proporcion??0)).join(" · ");
 return <section ref={zona} id="acuerdo" tabIndex={-1} className={s.pila}>
  <h2 className={s.seccionTitulo}>{m.loAcordado}</h2>
  <p>{describir(partes)}</p>
  {acuerdo?<div className={`${s.tarjeta} ${s.pila}`} data-acuerdo={acuerdo.deId===yo?"mio":acuerdo.acepte?"aceptado":"recibido"}>
    <p>{acuerdo.deId===yo?m.propusisteAcuerdo:m.proponeAcuerdo(nombre(acuerdo.deId))}</p>
    <p><strong>{describir(acuerdo.partes)}</strong></p>
    <p className={s.suave}>{(acuerdo.acepte&&acuerdo.deId!==yo)||elegida==="aceptar"?m.aceptasteAcuerdo+" ":""}{m.cuandoAcepten}</p>
    {!elegida&&(acuerdo.deId===yo?<div className={s.opciones}><Boton onClick={()=>responder("retirar")}>{m.retirar}</Boton></div>
     :!acuerdo.acepte&&<div className={s.opciones}><Boton principal onClick={()=>responder("aceptar")}>{m.aceptarAcuerdo}</Boton><Boton texto onClick={()=>responder("declinar")}>{m.declinarAcuerdo}</Boton></div>)}
   </div>
   :<div className={s.opciones}><Boton onClick={()=>{avisar(null);cambiar(true);}}>{m.cambiarAcordado}</Boton></div>}
  {aviso&&<p role="status" aria-live="polite" className={e.avisoAcuerdo}>{aviso.texto}
   {aviso.deshacer&&elegida&&<Boton texto onClick={()=>{if(!cancelar())return;elegir(null);avisar(null);vibrarDeshacer();sonar("deshacer");}}>{mi.deshacer}</Boton>}</p>}
  {cambiando&&<HojaInferior titulo={m.cambiarAcordado} cerrar={()=>cambiar(false)}>
   <Cambiar actuales={partes} nombre={nombre} enviar={async(id,nuevas)=>{
    try{
     const r=await proponerAcuerdoAccion(familiaId,cuentaId,{id,partes:nuevas});
     if(!r.ok&&r.motivo==="conexion")return false;
     cambiar(false);
     if(r.ok){vibrar();sonar("acuerdo");router.refresh();}else fallo(r.motivo);
     return true;
    }catch{return false;}
   }}/>
  </HojaInferior>}
 </section>;
}

function Cambiar({actuales,nombre,enviar}:{actuales:readonly Parte[];nombre:(id:string)=>string;enviar:(id:string,partes:Parte[])=>Promise<boolean>}){
 const [partes,poner]=useState<Parte[]>(()=>[...actuales]),[ocupado,ocupar]=useState(false),[error,fallar]=useState(false);
 // El mismo intento conserva su identificador: reintentar no crea dos propuestas.
 const [intento]=useState(()=>crypto.randomUUID()),suma=sumaPartes(partes);
 const cambiar=(id:string,n:number)=>poner(l=>cambiarParte(l,id,n));
 return <form className={s.pila} onSubmit={async x=>{x.preventDefault();if(ocupado)return;ocupar(true);fallar(false);if(!await enviar(intento,partes)){ocupar(false);fallar(true);}}}>
  <ul className={e.acuerdo}>{partes.map(p=><li key={p.id}>
   <label htmlFor={"parte-"+p.id}>{nombre(p.id)}</label>
   <span className={e.pasos}>
    <Boton aria-label={m.menos(nombre(p.id))} disabled={p.proporcion<=0} onClick={()=>cambiar(p.id,p.proporcion-PASO)}>−</Boton>
    <input id={"parte-"+p.id} className={s.entradaCampo} type="number" inputMode="numeric" min={0} max={100} step={1} value={p.proporcion} onChange={x=>cambiar(p.id,x.target.valueAsNumber)}/>
    <span aria-hidden="true">%</span>
    <Boton aria-label={m.mas(nombre(p.id))} disabled={p.proporcion>=100} onClick={()=>cambiar(p.id,p.proporcion+PASO)}>+</Boton>
   </span></li>)}</ul>
  <p className={s.suave} role="status" aria-live="polite">{suma===100?m.sumaCien:m.sumaOtra(suma)}</p>
  <p className={s.suave}>{m.cuandoAcepten}</p>
  {error&&<p role="alert">{navigator.onLine?m.errorGuardar:m.sinConexion}</p>}
  <Boton principal type="submit" disabled={ocupado||!partesValidas(partes)||mismoAcuerdo(partes,actuales)}>{m.proponerAcuerdo}</Boton>
 </form>;
}
