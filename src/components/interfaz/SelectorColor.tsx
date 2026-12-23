"use client";
import {useId,useState,type CSSProperties,type PointerEvent} from "react";
import {Icono} from "@/components/Icono";
import {aHsv,deHsv,esColorLibre,normalizarColor,rellenoPersona,textoSobre,type Hsv} from "@/core/usecases/color-persona";
import {interfaz as m} from "@/mensajes/es-CL";
import {Boton} from "./Elementos";
import s from "./interfaz.module.css";
import e from "./selector-color.module.css";

/** Los ocho colores de la guía y un círculo «+» que abre la rosa cromática: cualquier color, de 000000 a FFFFFF. */
export function SelectorColor({valor,cambiar,ayuda}:{valor:string;cambiar:(color:string)=>void;ayuda?:string}){
 const actual=normalizarColor(valor)??"persona-1",libre=esColorLibre(actual);
 const [abierto,abrir]=useState(false);
 return <fieldset className={s.grupo}>
  <legend className={s.leyendaCampo}>{m.color}</legend>
  {ayuda&&<p className={s.suave}>{ayuda}</p>}
  <div className={s.opciones}>
   {m.colores.map((nombre,n)=>{const c=`persona-${n+1}`;return <Boton key={c} className={s.color} aria-label={nombre} aria-pressed={actual===c}
     style={{"--color-persona":rellenoPersona(c)} as CSSProperties} onClick={()=>{cambiar(c);abrir(false);}}><span>{actual===c&&<Icono tipo="hecho"/>}</span></Boton>;})}
   <Boton className={`${s.color} ${e.otro}`} aria-label={m.colorPropio} aria-pressed={libre} aria-expanded={abierto} data-libre={libre||undefined}
    style={libre?{"--color-persona":actual,"--sobre-color":textoSobre(actual)} as CSSProperties:undefined} onClick={()=>abrir(a=>!a)}><span><Icono tipo={libre&&!abierto?"hecho":"capturar"}/></span></Boton>
  </div>
  {abierto&&<Rosa inicial={libre?actual:null} cambiar={cambiar}/>}
 </fieldset>;
}

function Rosa({inicial,cambiar}:{inicial:string|null;cambiar:(color:string)=>void}){
 const [hsv,poner]=useState<Hsv>(()=>inicial?aHsv(inicial):{h:250,s:55,v:95});
 const [texto,escribir]=useState(()=>deHsv(hsv).slice(1).toUpperCase()),mal=!/^[0-9a-f]{6}$/i.test(texto);
 const color=deHsv(hsv),campo=useId();
 function elegir(n:Hsv){poner(n);const c=deHsv(n);escribir(c.slice(1).toUpperCase());cambiar(c);}
 function apuntar(x:PointerEvent<HTMLDivElement>){
  const r=x.currentTarget.getBoundingClientRect(),dx=x.clientX-r.left-r.width/2,dy=x.clientY-r.top-r.height/2;
  elegir({...hsv,h:Math.round(Math.atan2(dx,-dy)*180/Math.PI+360)%360,s:Math.round(Math.min(1,Math.hypot(dx,dy)/(r.width/2))*100)});
 }
 const giro=hsv.h*Math.PI/180;
 return <div className={e.rosa} style={{"--elegido":color,"--puro":deHsv({...hsv,v:100})} as CSSProperties}>
  <div className={e.disco} data-rosa="" onPointerDown={x=>{if(x.button!==0)return;x.currentTarget.setPointerCapture(x.pointerId);apuntar(x);}}
   onPointerMove={x=>{if(x.currentTarget.hasPointerCapture(x.pointerId))apuntar(x);}}>
   <span className={e.sombra} style={{opacity:1-hsv.v/100}}/>
   <span className={e.mira} style={{left:`${50+Math.sin(giro)*hsv.s/2}%`,top:`${50-Math.cos(giro)*hsv.s/2}%`}}>
    <input type="range" min={0} max={359} value={Math.round(hsv.h)%360} aria-label={m.colorTono} aria-valuetext={`${Math.round(hsv.h)}°`} onChange={x=>elegir({...hsv,h:x.target.valueAsNumber})}/>
    <input type="range" min={0} max={100} value={Math.round(hsv.s)} aria-label={m.colorEspectro} onChange={x=>elegir({...hsv,s:x.target.valueAsNumber})}/>
   </span>
  </div>
  <label className={e.brillo}><span>{m.colorBrillo}</span><input type="range" min={0} max={100} value={Math.round(hsv.v)} onChange={x=>elegir({...hsv,v:x.target.valueAsNumber})}/></label>
  <div className={e.codigo}><label htmlFor={campo}>{m.colorCodigo}</label><span className={e.casilla}><i aria-hidden="true"/><b aria-hidden="true">#</b>
   <input id={campo} type="text" value={texto} maxLength={7} autoCapitalize="characters" autoComplete="off" spellCheck={false} aria-invalid={mal||undefined}
    onKeyDown={x=>{if(x.key==="Enter")x.preventDefault();}}
    onChange={x=>{const t=x.target.value.replace("#","").trim().toUpperCase().slice(0,6);escribir(t);if(/^[0-9A-F]{6}$/.test(t)){const c="#"+t.toLowerCase();poner(aHsv(c));cambiar(c);}}}/></span></div>
  {mal&&<p className={s.suave} role="status">{m.colorCodigoMal}</p>}
 </div>;
}

/** Para un formulario que se envía al servidor (perfil): lleva el color en un campo oculto. */
export function CampoColor({inicial,ayuda}:{inicial:string;ayuda?:string}){
 const [color,elegir]=useState(normalizarColor(inicial)??"persona-1");
 return <><input type="hidden" name="color" value={color}/><SelectorColor valor={color} cambiar={elegir} ayuda={ayuda}/></>;
}
