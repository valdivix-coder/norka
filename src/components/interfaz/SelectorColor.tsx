"use client";
import {useState,type CSSProperties} from "react";
import {Icono} from "@/components/Icono";
import {colorGuia,rellenoPersona} from "@/core/usecases/color-persona";
import {interfaz as m} from "@/mensajes/es-CL";
import s from "./interfaz.module.css";

export type UsoColor={color:string;nombre:string};
/** Los ocho colores de persona de la guía 4.4. «usados» muestra la inicial de quien ya tiene cada uno. */
export function SelectorColor({valor,cambiar,ayuda,usados=[]}:{valor:string;cambiar:(color:string)=>void;ayuda?:string;usados?:readonly UsoColor[]}){
 const actual=colorGuia(valor);
 return <fieldset className={s.grupo}>
  <legend className={s.leyendaCampo}>{m.color}</legend>
  {ayuda&&<p className={s.suave}>{ayuda}</p>}
  <div className={s.colores}>{m.colores.map((nombre,n)=>{
   const c=`persona-${n+1}`,mio=actual===c,quienes=usados.filter(u=>colorGuia(u.color)===c).map(u=>u.nombre);
   return <button key={c} type="button" className={s.colorPersona} aria-pressed={mio} aria-label={quienes.length?m.colorDeOtra(nombre,quienes.join(", ")):nombre}
    style={{"--color-persona":rellenoPersona(c)} as CSSProperties} onClick={()=>cambiar(c)}>
    <i aria-hidden="true">{mio?<Icono tipo="hecho"/>:quienes[0]?.slice(0,1).toLocaleUpperCase("es-CL")}</i><span>{nombre}</span></button>;})}</div>
 </fieldset>;
}

/** Para un formulario que se envía al servidor (perfil): lleva el color en un campo oculto. */
export function CampoColor({inicial,...resto}:{inicial:string;ayuda?:string;usados?:readonly UsoColor[]}){
 const [color,elegir]=useState(()=>colorGuia(inicial));
 return <><input type="hidden" name="color" value={color}/><SelectorColor valor={color} cambiar={elegir} {...resto}/></>;
}
