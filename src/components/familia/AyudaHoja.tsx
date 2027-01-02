"use client";
import {useState,type FormEvent} from "react";
import {Boton} from "@/components/interfaz/Elementos";
import s from "@/components/interfaz/interfaz.module.css";
import {diasSemana} from "@/core/contracts/recurrencia";
import type {EleccionAyuda} from "@/core/contracts/ayudas";
import {recurrenciaDe} from "@/core/usecases/ayudas";
import {sumarDias} from "@/core/usecases/recurrencia";
import type {AyudaEnPantalla} from "@/lib/familia/anticipacion";
import {ayudas as m,familia as mf,hoyTareas as mh} from "@/mensajes/es-CL";

// 5.7 · Lo que se elige en cada ayuda: un toque y queda.
export function AyudaHoja({x,yo,hoy,elegir}:{x:AyudaEnPantalla;yo:string;hoy:string;elegir:(con:EleccionAyuda,texto:string)=>void}){
 const [otra,ponerOtra]=useState(false),[fecha,ponerFecha]=useState(hoy),[dia,ponerDia]=useState(""),[mes,ponerMes]=useState("");
 const opcion=(nombre:string,hacer:()=>void)=><Boton key={nombre} className={s.opcion} onClick={hacer}>{nombre}</Boton>;
 const persona=(i:{id:string;nombre:string})=>opcion(i.id===yo?m.yo:i.nombre,()=>elegir({tipo:"persona",para:i.id,propuestaId:crypto.randomUUID()},i.id===yo?m.titular:m.propuesta(i.nombre)));
 const otras=x.integrantes.filter(i=>i.id!==yo);
 if(x.regla==="R6"&&x.dia){
  const r=(cada:"dia"|"semana"|"mes")=>()=>elegir({tipo:"repetir",cada,id:crypto.randomUUID()},m.fija),semana=diasSemana.find(d=>recurrenciaDe("semana",x.dia!,hoy).dias.includes(d))!;
  return <div className={s.pila}><p className={s.suave}>{m.repetir}</p>
   <div className={s.opciones}>{opcion(m.cada.semana(semana),r("semana"))}{opcion(m.cada.mes(Number(x.dia.slice(8))),r("mes"))}{opcion(m.cada.dia,r("dia"))}</div></div>;
 }
 if(x.regla==="R7")return <div className={s.pila}><p className={s.suave}>{m.quien}</p>
  <div className={s.opciones}>{x.integrantes.filter(i=>i.id===yo).map(persona)}{otras.map(persona)}</div>
  {otras.length>0&&<p className={s.suave}>{m.ayudaProponer}</p>}</div>;
 if(x.regla==="R8"){
  const plazo=(f:string)=>()=>elegir({tipo:"plazo",fecha:f},m.plazo);
  return <div className={s.pila}>
   {otras.length>0&&<div className={s.pila} role="group" aria-label={m.proponerA}><p className={s.suave}>{m.proponerA}</p><div className={s.opciones}>{otras.map(persona)}</div></div>}
   <div className={s.pila} role="group" aria-label={m.cambiarPlazo}><p className={s.suave}>{m.cambiarPlazo}</p>
    <div className={s.opciones}>{opcion(mh.hoy,plazo(hoy))}{opcion(mh.manana,plazo(sumarDias(hoy,1)))}{opcion(mh.en3Dias,plazo(sumarDias(hoy,3)))}
     <Boton className={s.opcion} aria-pressed={otra} aria-expanded={otra} onClick={()=>ponerOtra(!otra)}>{mh.elegirFecha}</Boton></div>
    {otra&&<form className={s.pila} onSubmit={(e:FormEvent)=>{e.preventDefault();plazo(fecha)();}}>
     <label className={s.campo}><span>{mh.fecha}</span><input autoFocus type="date" required className={s.entradaCampo} min={hoy} value={fecha} onChange={e=>ponerFecha(e.target.value)}/></label>
     <Boton principal type="submit" disabled={!fecha}>{m.guardar}</Boton></form>}</div>
   <Boton onClick={()=>elegir({tipo:"quitar"},m.quitada)}>{m.descartar}</Boton>
  </div>;
 }
 // R13: el día y el mes, sin el año.
 const ultimo=mes?new Date(Date.UTC(2024,Number(mes),0)).getUTCDate():31,vale=Number(dia)>=1&&Number(dia)<=ultimo&&!!mes;
 return <form className={s.pila} onSubmit={(e:FormEvent)=>{e.preventDefault();if(vale)elegir({tipo:"cumple",dia:Number(dia),mes:Number(mes)},m.cumple);}}>
  <label className={s.campo}><span>{m.dia}</span><input className={s.entradaCampo} inputMode="numeric" maxLength={2} required value={dia} onChange={e=>ponerDia(e.target.value.replace(/\D/g,""))}/></label>
  <label className={s.campo}><span>{m.mes}</span><select className={s.entradaCampo} required value={mes} onChange={e=>ponerMes(e.target.value)}><option value=""/>{mf.meses.map((n,i)=><option key={n} value={i+1}>{n}</option>)}</select></label>
  <Boton principal type="submit" disabled={!vale}>{m.guardar}</Boton></form>;
}
