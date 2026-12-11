'use client';
import {useEffect,useRef,useState,useTransition} from 'react';
import {useRouter} from 'next/navigation';
import {Boton} from '@/components/interfaz/Elementos';
import {recuperarArchivoAccion,deshacerRecuperacionAccion} from '@/app/familia/gestion-acciones';
import {ZONA_FAMILIA} from '@/core/usecases/recurrencia';
import {sePuedeRecuperar} from '@/core/usecases/gestion-familia';
import type {GestionEnPantalla} from '@/lib/familia/gestion';
import {gestionFamilia as m,interfaz as mi} from '@/mensajes/es-CL';
import s from '@/components/interfaz/interfaz.module.css';
export function ArchivosFamilia({familiaId,datos}:{familiaId:string;datos:GestionEnPantalla}){
 const router=useRouter(),[aviso,avisar]=useState('');const [pendiente,transicion]=useTransition();const activo=useRef(false);
 const [vuelta,volver]=useState<{tipo:'persona'|'tarea'|'responsabilidad'|'ambito'|'plantilla';id:string;revision:number}|null>(null);const reloj=useRef<ReturnType<typeof setTimeout>|null>(null);const titulo=useRef<HTMLHeadingElement>(null);
 useEffect(()=>()=>{if(reloj.current)clearTimeout(reloj.current);},[]);useEffect(()=>{if(aviso&&document.activeElement===document.body)titulo.current?.focus();},[datos,aviso]);
 const filas=[...datos.personasArchivadas.map(p=>({tipo:'persona' as const,id:p.id,titulo:p.nombre,revision:p.revision,fecha:p.archivada_en})),...datos.ambitos.filter(a=>a.archivada).map(a=>({tipo:'ambito' as const,id:a.id,titulo:a.nombre,revision:a.revision,fecha:a.archivada_en??null})),...datos.responsabilidades.filter(r=>r.estado==='archivada').map(r=>({tipo:'responsabilidad' as const,...r,fecha:r.archivada_en??null})),...datos.tareas.filter(t=>t.estado==='descartada').map(t=>({tipo:'tarea' as const,...t,fecha:t.archivada_en??null})),...datos.plantillas.filter(p=>p.archivada).map(p=>({tipo:'plantilla' as const,...p,fecha:p.archivada_en??null}))];
 async function recuperar(f:typeof filas[number]){if(activo.current)return;activo.current=true;avisar(m.guardando);try{const r=await recuperarArchivoAccion(familiaId,datos.cuentaId,{tipo:f.tipo,id:f.id,revision:f.revision});avisar(r.ok?m.guardado:r.motivo==='ARCHIVO_EXPIRADO'?m.expirado:['PERSONA_INVALIDA','AMBITO_INVALIDO'].includes(r.motivo)?m.contextoArchivado:m.error);if(r.ok){volver({tipo:f.tipo,id:f.id,revision:r.valor.revision});if(reloj.current)clearTimeout(reloj.current);reloj.current=setTimeout(()=>volver(null),5000);transicion(()=>router.refresh());}}catch{avisar(m.error);}finally{activo.current=false;}}
 async function deshacer(){if(!vuelta||activo.current)return;activo.current=true;if(reloj.current)clearTimeout(reloj.current);avisar(m.guardando);try{const r=await deshacerRecuperacionAccion(familiaId,datos.cuentaId,vuelta);avisar(r.ok?m.deshEcho:m.error);if(r.ok){volver(null);transicion(()=>router.refresh());}}catch{avisar(m.error);}finally{activo.current=false;}}
 return <section className={s.pila} data-archivos-familia><h2 ref={titulo} tabIndex={-1}>{m.archivados}</h2><p className={s.suave}>{m.recuperacion}</p>{filas.length===0?<p>{m.ninguna}</p>:<ul className={s.lista}>{filas.map(f=><li key={f.tipo+f.id} className={s.filaLista}><div><strong>{f.titulo}</strong><p className={s.suave}>{f.tipo==='persona'?mi.persona:m.tipos[f.tipo]} · {f.fecha?new Intl.DateTimeFormat('es-CL',{dateStyle:'medium',timeZone:ZONA_FAMILIA}).format(new Date(f.fecha)):m.sinFecha}</p></div>{sePuedeRecuperar(f.fecha,datos.ahoraMs)?<Boton disabled={pendiente} onClick={()=>void recuperar(f)}>{m.nombreAccion(m.restaurar,f.titulo)}</Boton>:<span>{m.expirado}</span>}</li>)}</ul>}<p role="status" aria-live="polite">{aviso}{vuelta&&<Boton onClick={()=>void deshacer()}>{m.deshacer}</Boton>}</p></section>;
}
