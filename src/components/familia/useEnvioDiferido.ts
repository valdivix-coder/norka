"use client";
import {useCallback,useEffect,useLayoutEffect,useRef} from "react";
import {DURACION_DESHACER_MS} from "@/core/usecases/cambiar-tarea";

/**
 * Lo que le llega a otra persona se envía cuando se cierra «Deshacer». Preparar otro envío, salir de la
 * pantalla u ocultar la app lo envía de inmediato: nada queda sin enviar.
 */
export function useEnvioDiferido<T>(enviar:(envio:T)=>unknown){
 const pendiente=useRef<{envio:T;reloj:ReturnType<typeof setTimeout>}|null>(null);
 const ultimo=useRef(enviar);
 useLayoutEffect(()=>{ultimo.current=enviar;});
 const soltar=useCallback(()=>{
  const p=pendiente.current;
  if(!p)return;
  clearTimeout(p.reloj);pendiente.current=null;ultimo.current(p.envio);
 },[]);
 const preparar=useCallback((envio:T)=>{soltar();pendiente.current={envio,reloj:setTimeout(soltar,DURACION_DESHACER_MS)};},[soltar]);
 /** Devuelve falso si ya se había enviado. */
 const cancelar=useCallback(()=>{
  if(!pendiente.current)return false;
  clearTimeout(pendiente.current.reloj);pendiente.current=null;return true;
 },[]);
 useEffect(()=>{
  const ocultar=()=>{if(document.visibilityState==="hidden")soltar();};
  document.addEventListener("visibilitychange",ocultar);window.addEventListener("pagehide",soltar);
  return()=>{document.removeEventListener("visibilitychange",ocultar);window.removeEventListener("pagehide",soltar);soltar();};
 },[soltar]);
 return {preparar,cancelar};
}
