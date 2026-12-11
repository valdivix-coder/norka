"use client";
import {useEffect,useState,useSyncExternalStore} from "react";
import {medirCaptura,type MarcasCaptura} from "./medicion-captura";
import {captura as t} from "@/mensajes/es-CL";
import { Boton } from "@/components/interfaz/Elementos";
import { MOSTRAR_PRUEBAS_CAPTURA } from "./version";
import s from "@/components/interfaz/interfaz.module.css";

let activa=false,inicio=0;
let marcas:Omit<MarcasCaptura,"recibo"|"guardar"|"origen">|null=null;
let guardar:number|null=null;
// Solo el interruptor persiste. Las marcas viven en memoria y carecen de IDs.
export function escucharMedicionCaptura(){
 const configurar=()=>{
   const anterior=activa;
   const opcion=new URL(location.href).searchParams.get("medir");
   if(opcion==="1"||opcion==="0"){
     activa=opcion==="1";
     try{localStorage.setItem("remo-medir",opcion);}catch{/* almacenamiento restringido */}
   }else try{activa=localStorage.getItem("remo-medir")==="1";}catch{activa=false;}
   if(!MOSTRAR_PRUEBAS_CAPTURA)activa=false;
   if(!activa){marcas=null;guardar=null;}
   if(anterior!==activa)window.dispatchEvent(new Event("remo-medicion"));
 };
 configurar();
 const visible=()=>{if(document.visibilityState==="visible"){inicio=performance.now();configurar();}};
 const presionar=(e:PointerEvent)=>{
   if(e.target instanceof Element && e.target.closest('button[aria-label="Capturar"]'))tocarCapturaMedida();
 };
 document.addEventListener("visibilitychange",visible);
 document.addEventListener("pointerdown",presionar,true);
 window.addEventListener("popstate",configurar);
 return()=>{document.removeEventListener("visibilitychange",visible);document.removeEventListener("pointerdown",presionar,true);window.removeEventListener("popstate",configurar);};
}
function suscribirMedicion(cambio:()=>void){
 window.addEventListener("remo-medicion",cambio);
 return()=>window.removeEventListener("remo-medicion",cambio);
}
const estadoMedicion=()=>activa;
const estadoServidor=()=>false;
export function ControlMedicionCaptura(){
 const habilitada=useSyncExternalStore(suscribirMedicion,estadoMedicion,estadoServidor);
 if(!MOSTRAR_PRUEBAS_CAPTURA)return null;
 return <section className={`${s.tarjeta} ${s.pila}`} aria-label={t.cronometro}>
   <h2 className={s.seccionTitulo}>{t.cronometro}</h2>
   <p className={s.suave}>{t.cronometroAyuda}</p>
   <Boton aria-pressed={habilitada} onClick={()=>{
     activa=!activa;
     try{localStorage.setItem("remo-medir",activa?"1":"0");}catch{/* Activo durante esta sesión si no hay almacenamiento. */}
     // El botón prevalece sobre un enlace de activación abierto anteriormente.
     const url=new URL(location.href);url.searchParams.delete("medir");
     history.replaceState(history.state,"",url);
     marcas=null;guardar=null;
     window.dispatchEvent(new Event("remo-medicion"));
   }}>{habilitada?t.cronometroDesactivar:t.cronometroActivar}</Boton>
   <p role="status">{habilitada?t.cronometroActivo:t.cronometroInactivo}</p>
 </section>;
}
export function tocarCapturaMedida(){
 if(activa){marcas={inicio,capturar:performance.now()};guardar=null;}
}
export function teclaCapturaMedida(){
 if(!activa||!marcas)return;
 const ahora=performance.now();
 marcas.primeraTecla??=ahora;marcas.ultimaTecla=ahora;
}
export function guardarCapturaMedida(){
 if(activa&&marcas)guardar=performance.now();
}
export function MedicionRecibo({origen}:{origen:"texto"|"voz"}){
 const habilitada=useSyncExternalStore(suscribirMedicion,estadoMedicion,estadoServidor);
 const [valor,poner]=useState<ReturnType<typeof medirCaptura>>(null);
 useEffect(()=>{
   // Se lee después del commit que muestra el recibo de persistencia.
   const cuadro=requestAnimationFrame(()=>{
     if(activa&&marcas&&guardar!==null)poner(medirCaptura({...marcas,guardar,origen,recibo:performance.now()}));
   });
   return()=>cancelAnimationFrame(cuadro);
 },[origen]);
 if(!habilitada||!valor)return null;
 return <p className={s.suave}>{valor.origen==="voz"?t.medicionVoz(valor.total):t.medicionTexto(valor.total,valor.app,valor.escritura)}</p>;
}
