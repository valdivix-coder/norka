"use client";
import {useCallback,useEffect,useRef,useState,type FormEvent} from "react";
import {cambiarFechaAccion} from "@/app/familia/fechas-acciones";
import {Icono} from "@/components/Icono";
import {Boton} from "@/components/interfaz/Elementos";
import Link from "@/components/interfaz/Enlace";
import {HojaInferior} from "@/components/interfaz/HojaInferior";
import s from "@/components/interfaz/interfaz.module.css";
import {MAXIMO_DIAS_ANTES,MAXIMO_PASOS,type CambioFecha} from "@/core/contracts/fechas-familia";
import {DURACION_DESHACER_MS} from "@/core/usecases/cambiar-tarea";
import type {FilaFecha,GrupoFecha,PasoFecha} from "@/core/usecases/fechas-familia";
import {vibrar,vibrarDeshacer} from "@/data/haptica";
import type {FechasEnPantalla} from "@/lib/familia/fechas";
import {fechasClave as m} from "@/mensajes/es-CL";
import {useEnvioDiferido} from "./useEnvioDiferido";
import e from "./fechasClave.module.css";

// 5.5 · «Fechas clave». Un toque enciende o apaga; tocar la fecha abre su día y sus tareas.
type Hoja={tipo:"fecha";id:string}|{tipo:"nueva"}|{tipo:"editar";id:string}|{tipo:"paso";id:string;paso:PasoFecha|null};
type Aviso={texto:string;deshacer?:boolean};
const GRUPOS:readonly GrupoFecha[]=["cumpleanos","celebracion","colegio","propia"];
const formato=new Intl.DateTimeFormat("es-CL",{timeZone:"UTC",weekday:"short",day:"numeric",month:"long"});
const larga=(f:string,hoy:string)=>formato.format(new Date(f+"T12:00:00Z")).replace(".","")+(f.slice(0,4)===hoy.slice(0,4)?"":` de ${f.slice(0,4)}`);

export function FechasClave({familiaId,inicial,nueva}:{familiaId:string;inicial:FechasEnPantalla;nueva:boolean}){
 const [datos,ponerDatos]=useState(inicial),[hoja,abrir]=useState<Hoja|null>(null),[ocupado,ocupar]=useState(false);
 const [aviso,ponerAviso]=useState<Aviso|null>(null),[error,ponerError]=useState(""),[fuera,ponerFuera]=useState<string|null>(null);
 // Lo que el interruptor ya muestra mientras se guarda.
 const [marcas,ponerMarcas]=useState<Readonly<Record<string,boolean>>>({});
 const reloj=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 const mostrar=useCallback((a:Aviso|null)=>{
  clearTimeout(reloj.current);ponerAviso(a);
  if(a)reloj.current=setTimeout(()=>ponerAviso(x=>x===a?null:x),DURACION_DESHACER_MS);
 },[]);
 useEffect(()=>()=>clearTimeout(reloj.current),[]);
 // Desde Buscar se llega directo a una fecha (#fecha-…).
 const conocidas=useRef(inicial.filas);
 useEffect(()=>{
  const espera=setTimeout(()=>{
   const id=/^#fecha-([0-9a-f-]{36})$/.exec(window.location.hash)?.[1];
   if(!id)return;
   window.history.replaceState(window.history.state,"",window.location.pathname);
   if(conocidas.current.some(f=>f.id===id))abrir({tipo:"fecha",id});
  },0);
  return()=>clearTimeout(espera);
 },[]);
 async function enviar(pedido:CambioFecha):Promise<string|null>{
  let r:Awaited<ReturnType<typeof cambiarFechaAccion>>;
  try{r=await cambiarFechaAccion(familiaId,datos.cuentaId,pedido);}catch{r={ok:false,motivo:"conexion",datos:null};}
  if(r.datos)ponerDatos(r.datos);
  if(r.ok)return null;
  return r.motivo==="cambio"?m.cambio:r.motivo==="datos"?m.revisa:navigator.onLine?m.errorGuardar:m.sinConexion;
 }
 async function guardar(pedido:CambioFecha,texto:string,despues:Hoja|null){
  if(ocupado)return;
  ocupar(true);ponerError("");
  const falla=await enviar(pedido);
  ocupar(false);
  if(falla){ponerError(falla);return;}
  vibrar();abrir(despues);mostrar({texto});
 }
 async function encender(f:FilaFecha,activa:boolean){
  vibrar();ponerMarcas(x=>({...x,[f.id]:activa}));
  const falla=await enviar({accion:"activar",id:f.id,activa});
  ponerMarcas(x=>{const y={...x};delete y[f.id];return y;});
  if(falla)mostrar({texto:falla});else ponerDatos(d=>({...d,filas:d.filas.map(x=>x.id===f.id?{...x,activa}:x)}));
 }
 const {preparar,cancelar}=useEnvioDiferido<string>(async id=>{
  const falla=await enviar({accion:"quitar",id});
  if(falla){ponerFuera(null);mostrar({texto:falla});}
  else{ponerDatos(d=>({...d,filas:d.filas.filter(x=>x.id!==id)}));ponerFuera(x=>x===id?null:x);}
 });
 const ir=(h:Hoja|null)=>{ponerError("");abrir(h);};
 const filas=datos.filas.filter(f=>f.id!==fuera),actual=hoja&&"id" in hoja?filas.find(f=>f.id===hoja.id):undefined;
 const dia=(f:FilaFecha)=>f.fecha?(f.fin?m.desdeHasta(larga(f.fecha,datos.hoy),larga(f.fin,datos.hoy)):larga(f.fecha,datos.hoy)):f.seRepite||f.grupo==="colegio"?m.sinFecha:m.yaPaso;
 const guardarPasos=(f:FilaFecha,pasos:{id:string|null;titulo:string;diasAntes:number;ambitoId:string}[],texto:string)=>
  void guardar({accion:"plan",planId:f.plan!.id,revision:f.plan!.revision,pasos:[...pasos].sort((a,b)=>b.diasAntes-a.diasAntes)},texto,{tipo:"fecha",id:f.id});
 const titulo=hoja?.tipo==="nueva"?m.agregar:hoja?.tipo==="paso"?(hoja.paso?m.editarTarea:m.agregarTarea):actual?.titulo??m.titulo;
 return <>
  <p className={s.suave}>{nueva?m.ayudaNueva:m.ayuda}</p>
  {GRUPOS.map(g=>{
   const suyas=filas.filter(f=>f.grupo===g);
   if(!suyas.length&&g!=="propia")return null;
   return <section key={g} className={s.pila} aria-labelledby={`grupo-${g}`} data-grupo={g}>
    <h2 id={`grupo-${g}`} className={s.seccionTitulo}>{m.grupos[g]}</h2>
    {suyas.length>0&&<ul className={`${s.lista} ${e.lista}`}>{suyas.map(f=>{
     const activa=marcas[f.id]??f.activa;
     return <li key={f.id} className={e.fila} data-fecha={f.id}>
      <button type="button" className={e.abrir} onClick={()=>ir({tipo:"fecha",id:f.id})}><span>{f.titulo}</span><span>{dia(f)}</span></button>
      <label className={`${s.interruptor} ${e.marca}`}><input type="checkbox" role="switch" aria-label={m.vigilar(f.titulo)} checked={activa} disabled={f.id in marcas} onChange={ev=>void encender(f,ev.target.checked)}/></label>
     </li>;
    })}</ul>}
    {g==="propia"&&<><p className={s.suave}>{suyas.length?m.ayudaPropiasMas:m.ayudaPropias}</p><Boton onClick={()=>ir({tipo:"nueva"})}><Icono tipo="capturar"/>{m.agregar}</Boton></>}
   </section>;
  })}
  {nueva&&<Link className={`${s.boton} ${s.principal} ${s.ancho}`} href={`/familia/${familiaId}`}>{m.listo}</Link>}
  {hoja&&(hoja.tipo==="nueva"||actual)&&<HojaInferior key={hoja.tipo+("paso" in hoja?hoja.paso?.id??"":"")} titulo={titulo} cerrar={()=>ir(null)}>
   {error&&<p role="alert" className={s.mensajeError}>{error}</p>}
   {hoja.tipo==="nueva"&&<Propia f={null} datos={datos} ocupado={ocupado} guardar={x=>void guardar(x,m.agregada,{tipo:"fecha",id:x.id})}/>}
   {hoja.tipo==="editar"&&actual&&(actual.grupo==="colegio"
    ?<Escolar f={actual} hoy={datos.hoy} ocupado={ocupado} guardar={(inicio,fin)=>void guardar({accion:"escolar",id:actual.id,revision:actual.revision,inicio,fin},m.guardada,{tipo:"fecha",id:actual.id})}/>
    :<Propia f={actual} datos={datos} ocupado={ocupado} guardar={x=>void guardar(x,m.guardada,{tipo:"fecha",id:x.id})}/>)}
   {hoja.tipo==="paso"&&actual?.plan&&<Paso paso={hoja.paso} ambitos={datos.ambitos} ocupado={ocupado}
    guardar={p=>guardarPasos(actual,hoja.paso?actual.plan!.pasos.map(x=>x.id===p.id?{...p,id:x.id}:x):[...actual.plan!.pasos,p],m.tareaGuardada)}
    quitar={()=>guardarPasos(actual,actual.plan!.pasos.filter(x=>x.id!==hoja.paso?.id),m.tareaQuitada)}/>}
   {hoja.tipo==="fecha"&&actual&&<div className={s.pila}>
    <div className={s.repartida}><strong>{dia(actual)}</strong>
     {(actual.grupo==="propia"||actual.grupo==="colegio")&&<Boton onClick={()=>ir({tipo:"editar",id:actual.id})}>{actual.fecha?m.cambiarFecha:m.elegirFecha}</Boton>}</div>
    {actual.persona&&(actual.persona.integrante
     ?actual.persona.id===datos.yo?<Link className={`${s.boton} ${s.texto}`} href={`/familia/${familiaId}/perfil`}>{m.cumpleEnPerfil}</Link>:<p className={s.suave}>{m.cumpleSuyo}</p>
     :<Link className={`${s.boton} ${s.texto}`} href={`/familia/${familiaId}/persona?id=${actual.persona.id}`}>{m.cumpleEnFicha}</Link>)}
    {actual.plan&&<>
     <h3 className={s.seccionTitulo}>{m.tareas}</h3>
     <p className={s.suave}>{actual.plan.pasos.length?m.avisa(actual.plan.avisa):m.sinTareas}</p>
     {actual.plan.compartido.length>0&&<p className={s.suave}>{m.compartido(actual.plan.compartido)}</p>}
     {actual.plan.pasos.length>0&&<ul className={e.pasos}>{actual.plan.pasos.map(p=><li key={p.id}>
      <button type="button" aria-label={m.editar(p.titulo)} onClick={()=>ir({tipo:"paso",id:actual.id,paso:p})}><span>{p.titulo}</span><span>{m.antes(p.diasAntes)}</span><Icono tipo="siguiente"/></button></li>)}</ul>}
     {actual.plan.pasos.length<MAXIMO_PASOS&&<Boton onClick={()=>ir({tipo:"paso",id:actual.id,paso:null})}><Icono tipo="capturar"/>{m.agregarTarea}</Boton>}
    </>}
    {actual.grupo==="propia"&&<Boton texto className={s.ancho} onClick={()=>{ir(null);vibrar();ponerFuera(actual.id);mostrar({texto:m.quitada,deshacer:true});preparar(actual.id);}}>{m.quitar}</Boton>}
   </div>}
  </HojaInferior>}
  {aviso&&<div className={`${s.aviso} ${s.avisoDeshacer}`} role="status" aria-live="polite" data-aviso-fechas="">
   <span>{aviso.texto}</span>
   {aviso.deshacer&&<span className={s.avisoAcciones}><button type="button" onClick={()=>{if(cancelar()){vibrarDeshacer();ponerFuera(null);}mostrar(null);}}>{m.deshacer}</button></span>}
  </div>}
 </>;
}

function Propia({f,datos,ocupado,guardar}:{f:FilaFecha|null;datos:FechasEnPantalla;ocupado:boolean;guardar:(x:Extract<CambioFecha,{accion:"propia"}>)=>void}){
 const [id]=useState(()=>f?.id??crypto.randomUUID()),[titulo,ponerTitulo]=useState(f?.titulo??""),[fecha,ponerFecha]=useState(f?.fecha??""),[repite,ponerRepite]=useState(f?.seRepite??true),[como,ponerComo]=useState("");
 return <form className={s.formulario} onSubmit={(ev:FormEvent)=>{ev.preventDefault();guardar({accion:"propia",id,revision:f?.revision??null,titulo:titulo.trim(),fecha,seRepite:repite,como:como||null});}}>
  <label className={s.campo}><span>{m.nombre}</span><input className={s.entradaCampo} required maxLength={80} autoComplete="off" placeholder={m.nombreEjemplo} value={titulo} onChange={ev=>ponerTitulo(ev.target.value)}/></label>
  <label className={s.campo}><span>{m.dia}</span><input className={s.entradaCampo} type="date" required min={repite?undefined:datos.hoy} value={fecha} onChange={ev=>ponerFecha(ev.target.value)}/></label>
  <label className={s.interruptor}><span>{m.repite}</span><input type="checkbox" role="switch" checked={repite} onChange={ev=>ponerRepite(ev.target.checked)}/></label>
  {!f&&<label className={s.campo}><span>{m.tareas}</span><select className={s.entradaCampo} value={como} onChange={ev=>ponerComo(ev.target.value)}>
   <option value="">{m.lasPongoYo}</option>{datos.planes.map(p=><option key={p.id} value={p.id}>{m.comoEn(p.nombre)}</option>)}</select></label>}
  <Boton principal type="submit" disabled={ocupado||!titulo.trim()||!fecha}>{m.guardar}</Boton>
 </form>;
}

function Escolar({f,hoy,ocupado,guardar}:{f:FilaFecha;hoy:string;ocupado:boolean;guardar:(inicio:string,fin:string|null)=>void}){
 const [inicio,ponerInicio]=useState(f.fecha??""),[fin,ponerFin]=useState(f.fin??"");
 const comun={type:"date",className:s.entradaCampo,required:true,max:`${Number(hoy.slice(0,4))+1}-12-31`} as const;
 return <form className={s.formulario} onSubmit={(ev:FormEvent)=>{ev.preventDefault();guardar(inicio,f.conFin?fin:null);}}>
  <label className={s.campo}><span>{m.primerDia}</span><input {...comun} min={hoy} value={inicio} onChange={ev=>ponerInicio(ev.target.value)}/></label>
  {f.conFin&&<label className={s.campo}><span>{m.ultimoDia}</span><input {...comun} min={inicio||hoy} value={fin} onChange={ev=>ponerFin(ev.target.value)}/></label>}
  <Boton principal type="submit" disabled={ocupado||!inicio||(f.conFin&&!fin)}>{m.guardar}</Boton>
 </form>;
}

const CUANDO=[0,1,3,7,14,30];
function Paso({paso,ambitos,ocupado,guardar,quitar}:{paso:PasoFecha|null;ambitos:FechasEnPantalla["ambitos"];ocupado:boolean;guardar:(p:{id:string|null;titulo:string;diasAntes:number;ambitoId:string})=>void;quitar:()=>void}){
 const elegibles=ambitos.filter(a=>!a.archivado||a.id===paso?.ambitoId);
 const [titulo,ponerTitulo]=useState(paso?.titulo??""),[dias,ponerDias]=useState(String(paso?.diasAntes??7)),[otro,ponerOtro]=useState(false),[ambito,ponerAmbito]=useState(paso?.ambitoId??"");
 const n=/^\d{1,3}$/.test(dias)&&Number(dias)<=MAXIMO_DIAS_ANTES?Number(dias):null,opciones=paso&&!CUANDO.includes(paso.diasAntes)?[...CUANDO,paso.diasAntes].sort((a,b)=>a-b):CUANDO;
 return <form className={s.formulario} onSubmit={(ev:FormEvent)=>{ev.preventDefault();if(n!==null)guardar({id:paso?.id??null,titulo:titulo.trim(),diasAntes:n,ambitoId:ambito});}}>
  <label className={s.campo}><span>{m.tarea}</span><input className={s.entradaCampo} required maxLength={200} autoComplete="off" value={titulo} onChange={ev=>ponerTitulo(ev.target.value)}/></label>
  <div className={s.campo} role="group" aria-label={m.cuando}><span>{m.cuando}</span>
   <div className={s.opciones}>{opciones.map(d=><Boton key={d} className={s.opcion} aria-pressed={!otro&&n===d} onClick={()=>{ponerOtro(false);ponerDias(String(d));}}>{m.antes(d)}</Boton>)}
    <Boton className={s.opcion} aria-pressed={otro} onClick={()=>ponerOtro(true)}>{m.otro}</Boton></div>
   {otro&&<input className={s.entradaCampo} inputMode="numeric" maxLength={3} aria-label={m.diasAntes} aria-invalid={n===null} value={dias} onChange={ev=>ponerDias(ev.target.value)}/>}</div>
  <label className={s.campo}><span>{m.ambito}</span><select className={s.entradaCampo} required value={ambito} onChange={ev=>ponerAmbito(ev.target.value)}>
   <option value="" disabled>{m.elegir}</option>{elegibles.map(a=><option key={a.id} value={a.id}>{a.nombre}</option>)}</select></label>
  <Boton principal type="submit" disabled={ocupado||!titulo.trim()||n===null||!ambito}>{m.guardar}</Boton>
  {paso&&<Boton texto disabled={ocupado} onClick={quitar}>{m.quitarTarea}</Boton>}
 </form>;
}
