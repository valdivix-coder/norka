"use client";
import {createContext,useCallback,useContext,useEffect,useMemo,useRef,useState,type ReactNode} from "react";
import {usePathname,useRouter} from "next/navigation";
import {leerAvisosAccion} from "@/app/familia/avisos-acciones";
import type {Bandeja} from "@/core/usecases/propuestas";

// 4.2 · La bandeja propia, compartida por la campana y la pantalla Avisos. Sin conexiones permanentes (§9.2.19):
// se actualiza al llegar un aviso al teléfono, al volver a la app, al tirar hacia abajo y cada 30 s mientras Avisos o Actividad están abiertas.
const CADA_MS=30_000;
type Valor={familiaId:string;cuentaId:string;nombres:ReadonlyMap<string,string>;conTelefono:boolean;
 bandeja:Bandeja|null;cambiar:(f:(b:Bandeja)=>Bandeja)=>void;recargar:()=>Promise<void>};
const contexto=createContext<Valor|null>(null);
export function useAvisos():Valor{
 const v=useContext(contexto);
 if(!v)throw new Error("AVISOS_SIN_PROVEEDOR");
 return v;
}

export function AvisosFamilia({familiaId,cuentaId,integrantes,conTelefono,inicial,children}:{
 familiaId:string;cuentaId:string;integrantes:readonly {id:string;nombre:string}[];conTelefono:boolean;inicial:Bandeja|null;children:ReactNode;
}){
 const [bandeja,poner]=useState(inicial);
 const [recibida,ponerRecibida]=useState(inicial);
 // Un refresco del servidor (tirar hacia abajo) trae una bandeja nueva; si no se pudo leer, queda la anterior.
 if(inicial!==recibida){ponerRecibida(inicial);if(inicial)poner(inicial);}
 // Una lectura que empezó antes de un cambio local llega vieja y se descarta.
 const cambios=useRef(0);
 const cambiar=useCallback((f:(b:Bandeja)=>Bandeja)=>{cambios.current++;poner(b=>b&&f(b));},[]);
 const recargar=useCallback(async()=>{
  if(!navigator.onLine)return;
  const antes=cambios.current;
  try{const r=await leerAvisosAccion(familiaId,cuentaId);if(r.ok&&cambios.current===antes)poner(r.valor);}catch{/* queda lo último leído */}
 },[familiaId,cuentaId]);
 const ruta=usePathname(),router=useRouter();
 const seguido=/\/(avisos|actividad)$/.test(ruta);
 useEffect(()=>{
  const volver=()=>{if(document.visibilityState==="visible")void recargar();};
  document.addEventListener("visibilitychange",volver);
  const reloj=seguido?setInterval(volver,CADA_MS):undefined;
  return()=>{document.removeEventListener("visibilitychange",volver);clearInterval(reloj);};
 },[recargar,seguido]);
 const enEquilibrio=ruta.endsWith("/equilibrio");
 useEffect(()=>{
  const sw=navigator.serviceWorker;
  const llego=(e:MessageEvent)=>{if(e.data?.tipo!=="AVISO_NUEVO")return;void recargar();if(enEquilibrio)router.refresh();};
  sw?.addEventListener("message",llego);
  return()=>sw?.removeEventListener("message",llego);
 },[recargar,enEquilibrio,router]);
 const nombres=useMemo(()=>new Map(integrantes.map(i=>[i.id,i.nombre])),[integrantes]);
 const valor=useMemo(()=>({familiaId,cuentaId,nombres,conTelefono,bandeja,cambiar,recargar}),[familiaId,cuentaId,nombres,conTelefono,bandeja,cambiar,recargar]);
 return <contexto.Provider value={valor}>{children}</contexto.Provider>;
}
