"use client";
import {useEffect,useRef,type ReactNode} from "react";
import {vibrar} from "@/data/haptica";
import {movimientoReducido,valorToken,volverConResorte} from "@/lib/movimiento";
import s from "@/components/interfaz/interfaz.module.css";

// 4.2 · Deslizar una tarjeta de Avisos con los mismos umbrales que la fila de tarea (guía §7.3 y §9.2).
// Cada gesto tiene su botón visible; los toques en botones no inician el gesto.
type Lado={texto:ReactNode;hacer:()=>void};
type Contacto={id:number;x:number;y:number;eje:boolean;dx:number;ultimoX:number;ultimoT:number;velocidad:number;cruzado:boolean};
export function TarjetaDeslizable({derecha,izquierda,children}:{derecha?:Lado;izquierda?:Lado;children:ReactNode}){
 const frente=useRef<HTMLDivElement>(null),fondo=useRef<HTMLDivElement>(null),contacto=useRef<Contacto|null>(null);
 const cancelar=useRef<(()=>void)|undefined>(undefined);
 useEffect(()=>()=>cancelar.current?.(),[]);
 function mover(dx:number){
  if(frente.current)frente.current.style.transform=dx?`translateX(${dx}px)`:"";
  if(fondo.current)fondo.current.dataset.lado=dx>0?"derecha":dx<0?"izquierda":"";
 }
 function terminar(e:React.PointerEvent,anular:boolean){
  const c=contacto.current;contacto.current=null;
  fondo.current?.removeAttribute("data-cruzado");
  if(!c||!c.eje||!frente.current)return;
  const parte=Math.abs(c.dx)/frente.current.clientWidth;
  // Decide la posición al soltar, no la máxima alcanzada. Un segundo dedo cancela.
  const rapido=Math.abs(c.velocidad)>=valorToken("--gesto-velocidad")&&Math.sign(c.velocidad)===Math.sign(c.dx)&&parte>=0.25;
  const vale=!anular&&c.id===e.pointerId&&(parte>=valorToken("--gesto-fila-umbral")||rapido);
  if(movimientoReducido())mover(0);else cancelar.current=volverConResorte(frente.current,c.dx,()=>mover(0),"X");
  if(vale)(c.dx>0?derecha:izquierda)?.hacer();
 }
 return <div className={s.deslizable}>
  <div ref={fondo} className={s.deslizableFondo} aria-hidden="true">
   {derecha&&<span data-de="derecha">{derecha.texto}</span>}{izquierda&&<span data-de="izquierda">{izquierda.texto}</span>}
  </div>
  <div ref={frente} className={s.deslizableFrente}
   onPointerDown={e=>{
    if(contacto.current){terminar(e,true);return;}
    if((e.pointerType==="mouse"&&e.button!==0)||(e.target as HTMLElement).closest("button,a"))return;
    // Los bordes de la pantalla son del sistema (§9.2).
    const borde=valorToken("--gesto-borde-sistema");
    if(e.clientX<borde||e.clientX>window.innerWidth-borde)return;
    cancelar.current?.();
    contacto.current={id:e.pointerId,x:e.clientX,y:e.clientY,eje:false,dx:0,ultimoX:e.clientX,ultimoT:e.timeStamp,velocidad:0,cruzado:false};
   }}
   onPointerMove={e=>{
    const c=contacto.current;
    if(!c||c.id!==e.pointerId)return;
    const dx=e.clientX-c.x,dy=e.clientY-c.y;
    if(!c.eje){
     if(Math.hypot(dx,dy)<valorToken("--gesto-reconoce"))return;
     // Bloqueo de eje: se decide una vez por contacto; horizontal si el ángulo es de 30° o menos.
     if(Math.abs(dx)<1.73*Math.abs(dy)){contacto.current=null;return;}
     c.eje=true;e.currentTarget.setPointerCapture(e.pointerId);
    }
    c.velocidad=(e.clientX-c.ultimoX)/Math.max(1,e.timeStamp-c.ultimoT)*1000;c.ultimoX=e.clientX;c.ultimoT=e.timeStamp;
    // Hacia un lado sin acción, la tarjeta no se mueve.
    c.dx=(dx>0?derecha:izquierda)?dx:0;mover(c.dx);
    const cruzado=Math.abs(c.dx)>=e.currentTarget.clientWidth*valorToken("--gesto-fila-umbral");
    if(cruzado!==c.cruzado){if(cruzado)vibrar();fondo.current?.toggleAttribute("data-cruzado",cruzado);c.cruzado=cruzado;}
   }}
   onPointerUp={e=>terminar(e,false)} onPointerCancel={e=>terminar(e,true)}>{children}</div>
 </div>;
}
