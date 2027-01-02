"use client";
import {useState} from "react";
import {Boton} from "@/components/interfaz/Elementos";
import {HojaInferior} from "@/components/interfaz/HojaInferior";
import s from "@/components/interfaz/interfaz.module.css";
import {sumarDias} from "@/core/usecases/recurrencia";
import {opcionesProxima} from "@/core/usecases/seguimiento";
import {proxima as m} from "@/mensajes/es-CL";

// 5.6 · «¿Cuándo toca la próxima?» (guía 7.10 y 7.11). Elegir guarda al instante; cerrar es lo mismo que «No hace falta».
export function HojaProxima({hoy,meses,elegir,cerrar}:{hoy:string;meses:number|null;elegir:(fecha:string)=>void;cerrar:()=>void}){
 const [otra,ponerOtra]=useState(false),[fecha,ponerFecha]=useState("");
 return <HojaInferior titulo={m.titulo} cerrar={cerrar}>
  <div className={s.opciones} role="group" aria-label={m.titulo}>
   {opcionesProxima(meses,hoy).map(o=><Boton key={o.meses} className={s.opcion} aria-pressed={o.marcada&&!otra} onClick={()=>elegir(o.fecha)}>{m.meses(o.meses)}</Boton>)}
   <Boton className={s.opcion} aria-pressed={otra} aria-expanded={otra} onClick={()=>ponerOtra(!otra)}>{m.elegirFecha}</Boton>
   <Boton className={s.opcion} onClick={cerrar}>{m.noHaceFalta}</Boton>
  </div>
  {otra&&<form className={s.pila} onSubmit={e=>{e.preventDefault();if(fecha)elegir(fecha);}}>
   <label className={s.campo}><span>{m.fecha}</span><input autoFocus type="date" required className={s.entradaCampo} min={sumarDias(hoy,1)} max={sumarDias(hoy,3650)} value={fecha} onChange={e=>ponerFecha(e.target.value)}/></label>
   <Boton principal type="submit" disabled={!fecha}>{m.guardar}</Boton></form>}
  <p className={s.suave}>{m.nota}</p>
 </HojaInferior>;
}
