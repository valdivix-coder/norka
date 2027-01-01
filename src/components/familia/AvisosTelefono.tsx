"use client";
import {useEffect,useRef,useState} from "react";
import {usePathname} from "next/navigation";
import {activarTelefonoAccion,desactivarTelefonoAccion,guardarAjustesAvisosAccion} from "@/app/familia/avisos-telefono-acciones";
import {Boton} from "@/components/interfaz/Elementos";
import {HojaInferior} from "@/components/interfaz/HojaInferior";
import type {CambiosAvisos,FilaAjustes} from "@/core/contracts/avisos-telefono";
import {activarTelefono,desactivarTelefono,estadoTelefono,suscripcionActual,type EstadoTelefono} from "@/data/avisos-telefono-web";
import {avisosTelefono as m} from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";

// 4.3 · Avisos al teléfono (§6.15): permiso con pantalla previa, y ajustes en Perfil.
type Datos={familiaId:string;cuentaId:string;publica:string};
async function activar({familiaId,cuentaId,publica}:Datos):Promise<EstadoTelefono|"error">{
 try{
  const r=await activarTelefono(publica);
  if(r==="negado")return "negado";
  if(!r)return "inactivo";
  if(await activarTelefonoAccion(familiaId,cuentaId,r))return "activo";
  await desactivarTelefono();return "error";
 }catch{return "error";}
}

/** Mantiene al día este teléfono al abrir la app y ofrece activarlo una sola vez, tras la primera tarea propia. */
export function PermisoAvisos({ajustes,...d}:Datos&{ajustes:FilaAjustes}){
 const {familiaId,cuentaId,publica}=d;
 const enHoy=usePathname().endsWith("/hoy"),ofrecer=!ajustes.permiso_visto&&ajustes.con_tareas&&enHoy;
 const [abierta,abrir]=useState(false),[ocupado,ocupar]=useState(false),resuelta=useRef(false);
 useEffect(()=>{
  void (async()=>{try{if(Notification.permission!=="granted")return;const x=await suscripcionActual();if(x)await activarTelefonoAccion(familiaId,cuentaId,x);}catch{/* se repite al volver a abrir */}})();
 },[familiaId,cuentaId]);
 useEffect(()=>{
  if(!ofrecer||resuelta.current)return;
  // Espera a que no haya otra hoja abierta: no interrumpe una captura.
  const reloj=setInterval(()=>{
   if(document.visibilityState!=="visible"||document.querySelector("dialog[open]"))return;
   clearInterval(reloj);
   void estadoTelefono().then(e=>{if(e==="inactivo"&&Notification.permission==="default")abrir(true);}).catch(()=>{});
  },1500);
  return()=>clearInterval(reloj);
 },[ofrecer]);
 function cerrar(){resuelta.current=true;abrir(false);void guardarAjustesAvisosAccion(familiaId,cuentaId,{permiso_visto:true}).catch(()=>{});}
 if(!abierta)return null;
 return <HojaInferior titulo={m.titulo} cerrar={()=>{if(!ocupado)cerrar();}}><div className={s.pila}>
  <p>{m.previa}</p><p className={s.suave}>{m.previaDetalle}</p>
  <Boton principal disabled={ocupado} onClick={async()=>{ocupar(true);await activar({familiaId,cuentaId,publica});ocupar(false);cerrar();}}>{m.activar}</Boton>
  <Boton texto disabled={ocupado} onClick={cerrar}>{m.ahoraNo}</Boton>
 </div></HojaInferior>;
}

const OPCIONES={propuestas:["telefono","solo_app"],recordatorios:["telefono","solo_app","apagado"],sugerencias:["telefono","solo_app"],tu_dia:["telefono","apagado"],tu_semana:["telefono","apagado"]} as const;
export function AjustesAvisosTelefono({inicial,...d}:Datos&{inicial:FilaAjustes}){
 const [ajustes,poner]=useState(inicial),[estado,ponerEstado]=useState<EstadoTelefono|null>(null),[ocupado,ocupar]=useState(false),[error,ponerError]=useState("");
 const turno=useRef(0);
 useEffect(()=>{void estadoTelefono().then(ponerEstado).catch(()=>ponerEstado("no_compatible"));},[]);
 // Cambia al instante; si no se guardó, vuelve a como estaba.
 async function cambiar(c:CambiosAvisos){
  const previo=ajustes,n=++turno.current;
  poner({...ajustes,...c});ponerError("");
  const r=await guardarAjustesAvisosAccion(d.familiaId,d.cuentaId,c).catch(()=>null);
  if(n!==turno.current)return;
  if(r)poner(r);else{poner(previo);ponerError(m.noSePudo);}
 }
 async function alternar(){
  ocupar(true);ponerError("");
  if(estado==="activo"){
   const x=await suscripcionActual().catch(()=>null);
   if(x&&!await desactivarTelefonoAccion(d.familiaId,d.cuentaId,x.endpoint).catch(()=>false))ponerError(m.noSePudo);
   else{await desactivarTelefono().catch(()=>{});ponerEstado("inactivo");}
  }else{const r=await activar(d);if(r==="error")ponerError(m.noActivo);else ponerEstado(r);}
  ocupar(false);
 }
 const hora=(clave:"hora_tu_dia"|"hora_tu_semana"|"silencio_desde"|"silencio_hasta",nombre:string)=><label className={s.campo}><span>{nombre}</span>
  <input className={s.entradaCampo} type="time" required value={ajustes[clave]} onChange={e=>{if(e.target.value)void cambiar({[clave]:e.target.value.slice(0,5)});}}/></label>;
 return <section className={`${s.tarjeta} ${s.pila}`} aria-labelledby="avisos-telefono" data-telefono={estado??undefined}>
  <h2 id="avisos-telefono" className={s.seccionTitulo}>{m.titulo}</h2>
  <p role="status">{estado===null?"":estado==="activo"?m.activos:estado==="negado"?m.negado:estado==="instalar"?m.instalar:estado==="no_compatible"?m.noCompatible:m.inactivos}</p>
  {(estado==="activo"||estado==="inactivo")&&<Boton principal={estado==="inactivo"} disabled={ocupado} onClick={()=>void alternar()}>{estado==="activo"?m.desactivar:m.activar}</Boton>}
  {(Object.keys(OPCIONES) as (keyof typeof OPCIONES)[]).filter(k=>ajustes[k]).map(k=><div key={k} className={s.pila}>
   <label className={s.campo}><span>{m.categorias[k]}</span>
    <select className={s.entradaCampo} value={ajustes[k]} onChange={e=>void cambiar({[k]:e.target.value})}>{OPCIONES[k].map(c=><option key={c} value={c}>{m.canales[c]}</option>)}</select></label>
   {k==="tu_dia"&&ajustes.tu_dia==="telefono"&&hora("hora_tu_dia",m.horaDe(m.tuDia))}
   {k==="tu_semana"&&ajustes.tu_semana==="telefono"&&hora("hora_tu_semana",m.horaDe(m.tuSemana))}
  </div>)}
  <fieldset className={s.campo}><legend className={s.leyendaCampo}>{m.silencio}</legend>{hora("silencio_desde",m.desde)}{hora("silencio_hasta",m.hasta)}</fieldset>
  <label className={s.campo}><span>{m.maximo}</span>
   <select className={s.entradaCampo} value={ajustes.maximo} onChange={e=>void cambiar({maximo:Number(e.target.value)})}>{Array.from({length:20},(_,i)=><option key={i} value={i+1}>{i+1}</option>)}</select></label>
  <p className={s.suave}>{m.ayudaSilencio}</p>
  {error&&<p role="alert">{error}</p>}
 </section>;
}
