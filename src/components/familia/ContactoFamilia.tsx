'use client';
import {rellenoPersona,textoSobre} from "@/core/usecases/color-persona";
import Link from '@/components/interfaz/Enlace';
import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import {Boton} from '@/components/interfaz/Elementos';
import {HojaInferior} from '@/components/interfaz/HojaInferior';
import {Icono} from '@/components/Icono';
import {contactoContextual} from '@/lib/contacto';
import type {ContextoContacto} from '@/core/usecases/contacto';
import {pedirTelefonoAccion,referentesTareaAccion} from '@/app/familia/contacto-acciones';
import {contactoFamilia as m} from '@/mensajes/es-CL';
import s from '@/components/interfaz/interfaz.module.css';
import e from './ContactoFamilia.module.css';
type Persona={id:string;nombre:string;telefono:string|null;rol:string;color:string};
const Contexto=createContext<{familiaId:string;cuentaId:string;yoId:string;personas:Persona[]}|null>(null);
export function ContactosFamilia({familiaId,cuentaId,yoId,personas,children}:{familiaId:string;cuentaId:string;yoId:string;personas:Persona[];children:ReactNode}){return <Contexto.Provider value={{familiaId,cuentaId,yoId,personas}}>{children}</Contexto.Provider>;}
export function ContactoTelefono({nombre,telefono,contexto}:{nombre:string|null;telefono:string|null;contexto:ContextoContacto}){
 const e=contactoContextual(nombre,telefono,contexto);if(!e)return null;
 return <div className={s.opciones} data-contacto><a className={`${s.boton} ${s.principal}`} href={e.tel}><Icono tipo="llamar"/>{m.llamar}</a><a className={s.boton} href={e.whatsapp} target="_blank" rel="noopener noreferrer"><Icono tipo="enviar"/>{m.whatsapp}</a></div>;
}
export function ContactoIntegrante({id,contexto={tipo:'perfil'}}:{id:string;contexto?:ContextoContacto}){
 const c=useContext(Contexto),[aviso,avisar]=useState(''),[ocupado,ocupar]=useState(false),intento=useRef<string|null>(null),activo=useRef(false);const p=c?.personas.find(p=>p.id===id);if(!p||!c)return null;
 const enlaces=contactoContextual(p.nombre,p.telefono,contexto);
 return <section data-contacto-integrante={id}>{contexto.tipo!=='perfil'&&<p>{m.preguntarle(p.nombre)}</p>}{!enlaces&&id===c.yoId?<Link className={s.boton} href={`/familia/${c.familiaId}/perfil`}>{m.agregarTelefono}</Link>:enlaces?<ContactoTelefono nombre={p.nombre} telefono={p.telefono} contexto={contexto}/>:<Boton disabled={ocupado} onClick={()=>{if(activo.current)return;activo.current=true;ocupar(true);intento.current??=crypto.randomUUID();void pedirTelefonoAccion(c.familiaId,c.cuentaId,{id:intento.current,paraId:id}).then(r=>avisar(r.ok?r.valor.estado==='enviado'?m.pedidoEnviado:r.valor.estado==='ya_pedido'?m.pedidoReciente:m.numeroDisponible:m.error),()=>avisar(m.error)).finally(()=>{activo.current=false;ocupar(false);});}}>{m.pedir}</Boton>}<p aria-live="polite">{aviso}</p></section>;
}
export function AvatarContacto({id,children}:{id:string;children:ReactNode}){const c=useContext(Contexto),[abierta,abrir]=useState(false);const p=c?.personas.find(x=>x.id===id);if(!p)return <>{children}</>;return <><Boton className={e.botonAvatar} aria-label={m.verPersona(p.nombre)} onClick={()=>abrir(true)}>{children}</Boton>{abierta&&<HojaInferior titulo={p.nombre} cerrar={()=>abrir(false)}><span className={e.avatar} style={{background:rellenoPersona(p.color),color:textoSobre(p.color)}} aria-hidden="true">{p.nombre.slice(0,1)}</span><p>{p.rol}</p><ContactoIntegrante id={id}/></HojaInferior>}</>;}

export function ContactoDeTarea({tareaId,titulo,plazo}:{tareaId:string;titulo:string;plazo:string|null}){
 const c=useContext(Contexto);const [datos,poner]=useState<{ids:string[];telefono:string|null}|null>(null),[error,fallar]=useState(false);
 useEffect(()=>{let vigente=true;if(c)void referentesTareaAccion(c.familiaId,c.cuentaId,tareaId).then(r=>{if(vigente){if(r.ok)poner(r);else fallar(true);}},()=>{if(vigente)fallar(true);});return()=>{vigente=false;};},[c,tareaId]);
 if(error)return <p>{m.error}</p>;if(!datos)return null;return <>{datos.ids.map(id=><ContactoIntegrante key={id} id={id} contexto={{tipo:'tarea',titulo,plazo}}/>)}{datos.telefono&&<ContactoTelefono nombre={null} telefono={datos.telefono} contexto={{tipo:'tarea',titulo,plazo}}/>}</>;
}
