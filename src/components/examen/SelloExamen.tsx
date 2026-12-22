"use client";
import {useState,useTransition} from "react";
import {Boton} from "@/components/interfaz/Elementos";
import {HojaInferior} from "@/components/interfaz/HojaInferior";
import {sellarExamenAccion,retirarExamenAccion,type SelloVisible} from "@/app/familia/examen-acciones";
import type {EstadoExamen} from "@/data/examen-supabase";
import {examen as t} from "@/mensajes/es-CL";
import e from "./examen.module.css";

export function SelloExamen({familiaId,cuentaId,sello,cambiar,retirado}:{familiaId:string;cuentaId:string;sello:SelloVisible|null;cambiar:(s:SelloVisible)=>void;retirado:(s:EstadoExamen)=>void}){
 const [checks,marcar]=useState({sin_ia:false,voz_sin_corregir:false,acuerdo:false});
 const [aviso,avisar]=useState<{error:boolean;texto:string}|null>(null),[confirmar,abrir]=useState(false);
 const [ocupada,iniciar]=useTransition();
 const sellar=()=>iniciar(async()=>{
  try{const r=await sellarExamenAccion(familiaId,cuentaId,checks);
   if(!r.ok){avisar({error:true,texto:t.errores[r.motivo]});return;}avisar(null);cambiar(r.sello);
  }catch{avisar({error:true,texto:t.errores.conexion});}
 });
 const retirar=()=>iniciar(async()=>{
  try{const r=await retirarExamenAccion(familiaId,cuentaId);
   if(!r.ok){avisar({error:true,texto:t.errores[r.motivo]});return;}
   abrir(false);retirado(r.estado);
  }catch{avisar({error:true,texto:t.errores.conexion});}
 });
 const copiar=async()=>{
  if(!sello)return;
  try{await navigator.clipboard.writeText(JSON.stringify({remo_examen:1,...sello}));avisar({error:false,texto:t.sello.copiado});}
  catch{avisar({error:true,texto:t.errores.copiar});}
 };
 return <section className={e.sello} aria-label={sello?t.sello.sellado:t.sello.titulo}>
  <h2>{sello?t.sello.sellado:t.sello.titulo}</h2>
  {sello?<>
   <p className={e.codigo}>{t.sello.codigo("")}<code>{sello.huella}</code></p>
   <p>{t.sello.resultado(sello.medicion.a5.exactas)}</p><p>{t.sello.ayuda}</p>
   <Boton onClick={()=>void copiar()}>{t.sello.copiar}</Boton>
   <Boton texto onClick={()=>abrir(true)}>{t.sello.retirar}</Boton>
  </>:<>
   <p>{t.sello.texto}</p>
   {(Object.keys(checks) as (keyof typeof checks)[]).map(k=><label className={e.confirmacion} key={k}>
    <input type="checkbox" checked={checks[k]} disabled={ocupada} onChange={ev=>marcar({...checks,[k]:ev.target.checked})}/><span>{t.sello.confirmaciones[k]}</span>
   </label>)}
   <Boton principal className={e.selloPrincipal} disabled={ocupada} onClick={sellar}>{ocupada?t.sello.sellando:t.sello.sellar}</Boton>
  </>}
  {aviso&&<p role={aviso.error?"alert":"status"}>{aviso.texto}</p>}
  {confirmar&&<HojaInferior titulo={t.sello.retirar} cerrar={()=>abrir(false)}><div className={e.sello}>
   <p>{t.sello.retirarTexto}</p><Boton principal className={e.selloPrincipal} disabled={ocupada} onClick={retirar}>{t.sello.retirarSi}</Boton>
   <Boton texto disabled={ocupada} onClick={()=>abrir(false)}>{t.sello.cancelar}</Boton>
  </div></HojaInferior>}
 </section>;
}
