"use client";
import {useCallback,useEffect,useLayoutEffect,useRef,useState,type FormEvent} from "react";
import {useRouter} from "next/navigation";
import {responderSugerenciaAccion} from "@/app/familia/anticipacion-acciones";
import {Icono} from "@/components/Icono";
import {Boton} from "@/components/interfaz/Elementos";
import {HojaInferior} from "@/components/interfaz/HojaInferior";
import s from "@/components/interfaz/interfaz.module.css";
import type {PedidoSugerencia} from "@/core/contracts/anticipacion";
import {MAXIMO_A_LA_VISTA} from "@/core/usecases/anticipacion";
import {DURACION_DESHACER_MS} from "@/core/usecases/cambiar-tarea";
import {vibrar,vibrarDeshacer} from "@/data/haptica";
import type {SeVieneEnPantalla,SugerenciaEnPantalla} from "@/lib/familia/anticipacion";
import {seViene as m} from "@/mensajes/es-CL";
import {TarjetaDeslizable} from "./TarjetaDeslizable";
import {useEnvioDiferido} from "./useEnvioDiferido";
import e from "./seViene.module.css";

// 5.4 · «Se viene» en Hoy. La tarjeta se va al instante; lo elegido se envía cuando se cierra «Deshacer».
type Envio={clave:string;pedido:PedidoSugerencia};
type Aviso={texto:string;deshacer?:string;reintentar?:Envio};
const claveDe=(x:Pick<SugerenciaEnPantalla,"regla"|"objetoTipo"|"objetoId"|"anio">)=>[x.regla,x.objetoTipo,x.objetoId,x.anio].join("|");
const cualDe=({regla,objetoTipo,objetoId,anio}:SugerenciaEnPantalla)=>({regla,objetoTipo,objetoId,anio});
const diaCorto=new Intl.DateTimeFormat("es-CL",{timeZone:"UTC",day:"numeric",month:"short"});
const corta=(f:string)=>diaCorto.format(new Date(f+"T12:00:00Z")).replace(".","");

export function SeViene({familiaId,datos}:{familiaId:string;datos:SeVieneEnPantalla}){
 const router=useRouter();
 const [fuera,ponerFuera]=useState<ReadonlySet<string>>(new Set()),[todas,ponerTodas]=useState(false);
 const [aviso,ponerAviso]=useState<Aviso|null>(null),[abierta,abrir]=useState<SugerenciaEnPantalla|null>(null);
 const reloj=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 const mostrar=useCallback((a:Aviso|null)=>{
  clearTimeout(reloj.current);ponerAviso(a);
  if(a&&!a.reintentar)reloj.current=setTimeout(()=>ponerAviso(x=>x===a?null:x),DURACION_DESHACER_MS);
 },[]);
 useEffect(()=>()=>clearTimeout(reloj.current),[]);
 // Al tocar el aviso del teléfono se abre su plan (#se-viene-…). La marca se retira para no abrirlo otra vez.
 const conocidas=useRef(datos.sugerencias);
 useLayoutEffect(()=>{conocidas.current=datos.sugerencias;});
 useEffect(()=>{
  const ir=()=>{
   const id=/^#se-viene-([0-9a-f-]{36})$/.exec(window.location.hash)?.[1];
   if(!id)return;
   window.history.replaceState(window.history.state,"",window.location.pathname);
   const x=conocidas.current.find(y=>y.objetoId===id);
   if(x)abrir(x);else mostrar({texto:m.yaRespondida});
  };
  const espera=setTimeout(ir,0);
  window.addEventListener("hashchange",ir);
  return()=>{clearTimeout(espera);window.removeEventListener("hashchange",ir);};
 },[mostrar]);
 const volver=useCallback((clave:string)=>ponerFuera(x=>{const y=new Set(x);y.delete(clave);return y;}),[]);
 const {preparar,cancelar}=useEnvioDiferido<Envio>(async envio=>{
  let r:Awaited<ReturnType<typeof responderSugerenciaAccion>>;
  try{r=await responderSugerenciaAccion(familiaId,datos.cuentaId,envio.pedido);}catch{r={ok:false,motivo:"conexion"};}
  if(r.ok||r.motivo==="sesion"){router.refresh();return;}
  volver(envio.clave);
  if(r.motivo==="conexion"){mostrar({texto:navigator.onLine?m.errorGuardar:m.sinConexion,reintentar:envio});return;}
  mostrar({texto:m.cambio});router.refresh();
 });
 function responder(x:SugerenciaEnPantalla,pedido:PedidoSugerencia,texto:string){
  const clave=claveDe(x);
  abrir(null);vibrar();ponerFuera(y=>new Set(y).add(clave));
  mostrar({texto,deshacer:clave});preparar({clave,pedido});
 }
 const vivas=datos.sugerencias.filter(x=>!fuera.has(claveDe(x))),vista=todas?vivas:vivas.slice(0,MAXIMO_A_LA_VISTA);
 return <>
  {vivas.length>0&&<section className={s.pila} aria-label={m.titulo} data-se-viene={vivas.length}>
   {vista.map(x=>{
    const aplazar=()=>responder(x,{accion:"aplazar",cual:cualDe(x)},m.vuelve);
    return <div key={claveDe(x)} className={e.tarjeta} data-sugerencia={x.objetoTipo}>
     <TarjetaDeslizable izquierda={{texto:m.ahoraNo,hacer:aplazar}}>
      <h2 className={e.etiqueta}>{m.titulo}</h2>
      <p className={e.texto}>{x.texto}</p>
      <div className={e.acciones}>
       <Boton className={e.tinta} onClick={()=>abrir(x)}>{x.objetoTipo==="fecha_clave"?m.armar:m.elegirFecha}</Boton>
       <Boton texto onClick={aplazar}>{m.ahoraNo}</Boton>
      </div>
     </TarjetaDeslizable>
    </div>;
   })}
   {vivas.length>MAXIMO_A_LA_VISTA&&<Boton texto aria-expanded={todas} onClick={()=>ponerTodas(!todas)}>{todas?m.verMenos:m.verTodas(vivas.length)}</Boton>}
  </section>}
  {abierta&&<HojaInferior titulo={abierta.titulo} cerrar={()=>abrir(null)}>
   {abierta.objetoTipo==="fecha_clave"
    ?<Plan x={abierta} yo={datos.yo} elegir={(para,pasos)=>{
      const otra=para===datos.yo?undefined:abierta.integrantes.find(i=>i.id===para);
      responder(abierta,{accion:"aceptar",cual:cualDe(abierta),responsabilidadId:crypto.randomUUID(),para,pasos},otra?m.propuesto(otra.nombre):m.armado(pasos.length));
     }}/>
    :<Fecha x={abierta} hoy={datos.hoy} elegir={(inicio,fin)=>responder(abierta,{accion:"fecha",cual:cualDe(abierta),inicio,fin},m.fechaGuardada)}/>}
   {/* La tarjeta lleva los dos botones de la guía 7.5; la tercera acción de §6.9 va aquí. */}
   <Boton texto className={s.ancho} onClick={()=>responder(abierta,{accion:"descartar",cual:cualDe(abierta)},m.descartada)}>{m.noSugerir}</Boton>
  </HojaInferior>}
  {aviso&&<div className={`${s.aviso} ${s.avisoDeshacer}`} role="status" aria-live="polite" data-aviso-se-viene="">
   <span>{aviso.texto}</span>
   <span className={s.avisoAcciones}>
    {aviso.deshacer&&<button type="button" onClick={()=>{if(cancelar()){vibrarDeshacer();volver(aviso.deshacer!);}mostrar(null);}}>{m.deshacer}</button>}
    {aviso.reintentar&&<button type="button" onClick={()=>{const r=aviso.reintentar!;mostrar(null);ponerFuera(y=>new Set(y).add(r.clave));preparar(r);}}>{m.reintentar}</button>}
   </span>
  </div>}
 </>;
}

function Plan({x,yo,elegir}:{x:SugerenciaEnPantalla;yo:string;elegir:(para:string,pasos:string[])=>void}){
 const [para,marcar]=useState(x.titular),[quitados,ponerQuitados]=useState<ReadonlySet<string>>(new Set());
 const otra=para===yo?undefined:x.integrantes.find(i=>i.id===para),pasos=x.pasos.filter(p=>!quitados.has(p.id)).map(p=>p.id);
 return <div className={s.pila}>
  {x.integrantes.length>1&&<div className={s.pila} role="group" aria-label={m.quien}>
   <p className={s.suave}>{m.quien}</p>
   <div className={s.opciones}>{x.integrantes.map(i=><Boton key={i.id} className={s.opcion} aria-pressed={para===i.id} onClick={()=>marcar(i.id)}>{i.id===yo?m.yo(i.nombre):i.nombre}</Boton>)}</div>
   {otra&&<p className={s.suave}>{m.ayudaProponer}</p>}
  </div>}
  <ul className={e.pasos} aria-label={m.pasos}>{x.pasos.map(p=>{
   const va=!quitados.has(p.id);
   return <li key={p.id}><button type="button" aria-pressed={va} aria-label={va?m.quitar(p.titulo):m.poner(p.titulo)}
    onClick={()=>ponerQuitados(y=>{const z=new Set(y);if(va)z.add(p.id);else z.delete(p.id);return z;})}>
    <span>{p.titulo}</span><span>{corta(p.plazo)}</span>{va?<Icono tipo="cerrar"/>:<Icono tipo="volver"/>}</button></li>;
  })}</ul>
  <Boton principal disabled={!pasos.length} onClick={()=>elegir(para,pasos)}>{otra?m.proponerA(otra.nombre):m.armar}</Boton>
 </div>;
}

function Fecha({x,hoy,elegir}:{x:SugerenciaEnPantalla;hoy:string;elegir:(inicio:string,fin:string|null)=>void}){
 const [inicio,ponerInicio]=useState(""),[fin,ponerFin]=useState("");
 const limites={type:"date",className:s.entradaCampo,required:true,max:`${x.anio}-12-31`} as const;
 return <form className={s.pila} onSubmit={(ev:FormEvent)=>{ev.preventDefault();elegir(inicio,x.conFin?fin:null);}}>
  <p className={s.suave}>{x.texto}</p>
  <label className={s.campo}><span>{m.primerDia}</span><input {...limites} min={hoy} value={inicio} onChange={ev=>ponerInicio(ev.target.value)}/></label>
  {x.conFin&&<label className={s.campo}><span>{m.ultimoDia}</span><input {...limites} min={inicio||hoy} value={fin} onChange={ev=>ponerFin(ev.target.value)}/></label>}
  <Boton principal type="submit" disabled={!inicio||(x.conFin&&!fin)}>{m.guardar}</Boton>
 </form>;
}
