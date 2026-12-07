"use client";
import {useEffect} from "react";
import {escucharSalidaCaptura} from "@/data/captura-offline-web";
import {esGestoActualizar} from "@/lib/gesto-actualizar";
export function SalidaCapturaOffline(){
 useEffect(()=>escucharSalidaCaptura(),[]);
 useEffect(()=>{
  let inicio:{x:number;y:number}|null=null;
  const segura=()=>["/","/entrar","/cuenta"].includes(location.pathname)&&!location.search&&navigator.onLine&&window.scrollY<=0;
  const empezar=(e:TouchEvent)=>{
   inicio=null;
   if(!segura()||e.touches.length!==1||!(e.target instanceof Element)||e.target.closest("button,a,input,textarea,select,form,[contenteditable], [role=dialog]"))return;
   // No interceptar desplazamiento de contenedores interiores.
   for(let n:Element|null=e.target;n&&n!==document.body;n=n.parentElement){if(n.scrollHeight>n.clientHeight+1&&/auto|scroll/.test(getComputedStyle(n).overflowY))return;}
   inicio={x:e.touches[0].clientX,y:e.touches[0].clientY};
  };
  const cancelar=()=>{inicio=null;};
  const mover=(e:TouchEvent)=>{if(e.touches.length!==1)cancelar();};
  const terminar=(e:TouchEvent)=>{
   const origen=inicio;inicio=null;
   if(!origen||!segura()||e.changedTouches.length!==1)return;
   const t=e.changedTouches[0];
   if(esGestoActualizar(t.clientX-origen.x,t.clientY-origen.y)){
    // Recargar solo superficies sin borradores ni operaciones pendientes.
    void navigator.serviceWorker?.getRegistration().then(r=>r?.update()).catch(()=>{});
    location.reload();
   }
  };
  document.addEventListener("touchstart",empezar,{passive:true});
  document.addEventListener("touchmove",mover,{passive:true});
  document.addEventListener("touchend",terminar,{passive:true});
  document.addEventListener("touchcancel",cancelar,{passive:true});
  return ()=>{document.removeEventListener("touchstart",empezar);document.removeEventListener("touchmove",mover);document.removeEventListener("touchend",terminar);document.removeEventListener("touchcancel",cancelar);};
 },[]);
 return null;
}
