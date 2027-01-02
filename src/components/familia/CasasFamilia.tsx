"use client";
import {useCallback,useEffect,useRef,useState,type CSSProperties,type FormEvent,type ReactNode} from "react";
import {cambiarCasaAccion} from "@/app/familia/casas-acciones";
import {Icono} from "@/components/Icono";
import {Boton} from "@/components/interfaz/Elementos";
import Link from "@/components/interfaz/Enlace";
import {HojaInferior} from "@/components/interfaz/HojaInferior";
import s from "@/components/interfaz/interfaz.module.css";
import type {CambioCasa} from "@/core/contracts/casas";
import {DURACION_DESHACER_MS} from "@/core/usecases/cambiar-tarea";
import {LARGO_CASA,MAXIMO_CASAS,MOTIVOS_NOCHE,formaEstadia,lunesDe,nochesSemanas,nombresSugeridos,type Casa,type CasasEnPantalla,type MotivoNoche,type PastillaHoy,type PersonaEnCasas} from "@/core/usecases/casas";
import {vibrar} from "@/data/haptica";
import {valorToken} from "@/lib/movimiento";
import {casas as m} from "@/mensajes/es-CL";
import e from "./casas.module.css";

// 5.9 · Más de una casa. Con una sola, ninguna de estas piezas dibuja nada fuera de su propia pantalla.
const formato=new Intl.DateTimeFormat("es-CL",{timeZone:"UTC",weekday:"long",day:"numeric",month:"long"});
const larga=(f:string)=>formato.format(new Date(f+"T12:00:00Z"));
const color=(orden:number)=>`var(--casa-${orden})`;

function Pastilla({orden,children}:{orden:number;children:ReactNode}){
 return <span className={e.pastilla} style={{color:color(orden)} as CSSProperties}><Icono tipo="puerta"/>{children}</span>;
}
/** En Hoy: cada persona a cargo con su casa de hoy. Nada si no hay dos casas o no está anotado. */
export function CasasEnHoy({familiaId,personas}:{familiaId:string;personas:readonly PastillaHoy[]}){
 return personas.length===0?null:<section aria-label={m.hoy} data-casas-hoy=""><ul className={e.hoy}>{personas.map(p=><li key={p.id}>
  <Link href={`/familia/${familiaId}/persona?id=${p.id}`}><span>{p.nombre}</span><Pastilla orden={p.orden}>{p.cambiaHoy?m.hoyCambia(p.casa):m.en(p.casa)}</Pastilla></Link></li>)}</ul></section>;
}

type Hoja={tipo:"casa";id:string|null}|{tipo:"semanas"|"dias";persona:string}|{tipo:"noche";persona:string;fecha:string};
function useCasas(familiaId:string,inicial:CasasEnPantalla){
 const [datos,ponerDatos]=useState(inicial),[ocupado,ocupar]=useState(false),[error,ponerError]=useState(""),[aviso,ponerAviso]=useState("");
 const [hoja,abrir]=useState<Hoja|null>(null),reloj=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 useEffect(()=>()=>clearTimeout(reloj.current),[]);
 const ir=useCallback((h:Hoja|null)=>{ponerError("");abrir(h);},[]);
 async function guardar(pedido:CambioCasa){
  if(ocupado)return;
  ocupar(true);ponerError("");clearTimeout(reloj.current);ponerAviso("");
  let r:Awaited<ReturnType<typeof cambiarCasaAccion>>;
  try{r=await cambiarCasaAccion(familiaId,datos.cuentaId,pedido);}catch{r={ok:false,motivo:"conexion",datos:null};}
  ocupar(false);
  if(r.datos)ponerDatos(r.datos);
  if(r.ok){vibrar();abrir(null);ponerAviso(m.guardado);reloj.current=setTimeout(()=>ponerAviso(""),DURACION_DESHACER_MS);return;}
  ponerError(r.motivo==="cambio"?m.cambio:r.motivo==="datos"?m.revisa:navigator.onLine?m.errorGuardar:m.sinConexion);
 }
 return {datos,ocupado,error,aviso,hoja,ir,guardar};
}
type Estado=ReturnType<typeof useCasas>;

/** Las dos semanas desde el lunes (guía 7.26). Mantener presionado un día, o tocarlo, abre «Cambiar este día». */
function Tira({p,datos,abrir}:{p:PersonaEnCasas;datos:CasasEnPantalla;abrir:((fecha:string)=>void)|null}){
 const mantener=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 useEffect(()=>()=>clearTimeout(mantener.current),[]);
 const soltar=()=>clearTimeout(mantener.current);
 const casa=new Map(datos.casas.map(c=>[c.id,c]));
 return <div className={e.tira} role="group" aria-label={m.estadiaDe(p.nombre)} data-tira={p.id}>{p.dias.map((d,i)=>{
  const c=d.casaId?casa.get(d.casaId):undefined,clase=`${e.dia} ${c?"":e.sin} ${d.fecha===datos.hoy?e.hoyDia:""}`,estilo=c?{background:color(c.orden)}:undefined,nombre=m.diaEn(larga(d.fecha),c?.nombre??null);
  return abrir&&d.fecha>=datos.hoy
   ?<button key={d.fecha} type="button" className={clase} style={estilo} aria-label={nombre} aria-current={d.fecha===datos.hoy?"date":undefined} onClick={()=>abrir(d.fecha)}
     onContextMenu={ev=>ev.preventDefault()} onPointerDown={()=>{soltar();mantener.current=setTimeout(()=>{vibrar();abrir(d.fecha);},valorToken("--gesto-mantener"));}} onPointerUp={soltar} onPointerCancel={soltar} onPointerLeave={soltar}>{m.letras[i%7]}</button>
   :<span key={d.fecha} className={clase} style={estilo} role="img" aria-label={nombre}>{m.letras[i%7]}</span>;
 })}</div>;
}
const Leyenda=({casas}:{casas:readonly Casa[]})=><ul className={e.leyenda}>{casas.map(c=><li key={c.id}><Pastilla orden={c.orden}>{c.nombre}</Pastilla></li>)}</ul>;

/** En la ficha: dónde duerme hoy, la tira y «Cambiar un día». */
export function CasaEnFicha({familiaId,personaId,inicial}:{familiaId:string;personaId:string;inicial:CasasEnPantalla}){
 const x=useCasas(familiaId,inicial),p=x.datos.personas.find(y=>y.id===personaId);
 if(!p)return null;
 const c=x.datos.casas.find(y=>y.id===p.hoyEn);
 return <section className={s.pila} aria-label={m.estadiaDe(p.nombre)} data-casa-ficha="">
  {c&&<div><Pastilla orden={c.orden}>{p.cambiaHoy?m.hoyCambia(c.nombre):m.en(c.nombre)}</Pastilla></div>}
  <Tira p={p} datos={x.datos} abrir={x.datos.puede?fecha=>x.ir({tipo:"noche",persona:p.id,fecha}):null}/>
  <Leyenda casas={x.datos.casas}/>
  {x.datos.puede&&<Boton onClick={()=>x.ir({tipo:"noche",persona:p.id,fecha:x.datos.hoy})}>{m.cambiarUno}</Boton>}
  <Hojas x={x}/><Aviso x={x}/>
 </section>;
}

export function CasasFamilia({familiaId,inicial}:{familiaId:string;inicial:CasasEnPantalla}){
 const x=useCasas(familiaId,inicial),{datos,ocupado,ir,guardar}=x,{casas}=datos,varias=casas.length>1;
 const estadia=(p:PersonaEnCasas,noches:string[])=>void guardar({accion:"estadia",personaId:p.id,revision:p.estadia?.revision??null,inicio:lunesDe(datos.hoy),noches});
 return <>
  <p className={s.suave}>{datos.puede?m.ayuda:m.soloLeer}</p>
  {x.error&&!x.hoja&&<p role="alert" className={s.mensajeError}>{x.error}</p>}
  <section className={s.pila} aria-labelledby="casas-titulo" data-paso="casas"><h2 id="casas-titulo" className={s.seccionTitulo}>{m.casas}</h2>
   {casas.length>0&&<ul className={`${s.lista} ${e.lista}`}>{casas.map(c=><li key={c.id}>{datos.puede
    ?<button type="button" className={`${s.filaLista} ${s.enlaceFila}`} aria-label={m.cambiar(c.nombre)} onClick={()=>ir({tipo:"casa",id:c.id})}><Pastilla orden={c.orden}>{c.nombre}</Pastilla><Icono tipo="siguiente"/></button>
    :<div className={s.filaLista}><Pastilla orden={c.orden}>{c.nombre}</Pastilla></div>}</li>)}</ul>}
   {datos.puede&&casas.length<MAXIMO_CASAS&&<div className={s.opciones}>
    {nombresSugeridos(datos,m.deQuien).map(n=><Boton key={n} className={s.opcion} disabled={ocupado} aria-label={m.agregar(n)} onClick={()=>void guardar({accion:"casa",id:crypto.randomUUID(),revision:null,nombre:n})}><Icono tipo="capturar"/>{n}</Boton>)}
    <Boton className={s.opcion} onClick={()=>ir({tipo:"casa",id:null})}>{m.otra}</Boton></div>}
  </section>
  {varias&&datos.puede&&<section className={s.pila} aria-labelledby="vive-titulo" data-paso="vive"><h2 id="vive-titulo" className={s.seccionTitulo}>{m.vive}</h2>
   {datos.integrantes.map(i=><div key={i.id} className={e.persona} role="group" aria-label={m.viveEn(i.nombre)}><strong>{i.nombre}</strong>
    <div className={s.opciones}>{[...casas,null].map(c=><Boton key={c?.id??"sin"} className={s.opcion} disabled={ocupado} aria-pressed={i.casaId===(c?.id??null)}
     onClick={()=>{if(i.casaId!==(c?.id??null))void guardar({accion:"vive",integranteId:i.id,casaId:c?.id??null});}}>{c?.nombre??m.sinFija}</Boton>)}</div></div>)}
  </section>}
  {varias&&<section className={s.pila} aria-labelledby="estadias-titulo" data-paso="estadias"><h2 id="estadias-titulo" className={s.seccionTitulo}>{m.estadias}</h2>
   {datos.personas.length===0?<p className={s.suave}>{m.sinPersonas}</p>:<Leyenda casas={casas}/>}
   {datos.personas.map(p=>{const f=formaEstadia(p.estadia,datos.hoy);return <div key={p.id} className={`${s.tarjeta} ${e.persona}`} data-estadia={p.id}><strong>{p.nombre}</strong>
    <Tira p={p} datos={datos} abrir={datos.puede?fecha=>ir({tipo:"noche",persona:p.id,fecha}):null}/>
    {datos.puede&&<div className={s.opciones} role="group" aria-label={m.estadiaDe(p.nombre)}>
     {casas.map(c=><Boton key={c.id} className={s.opcion} disabled={ocupado} aria-pressed={f?.tipo==="siempre"&&f.casaId===c.id} onClick={()=>estadia(p,Array<string>(7).fill(c.id))}>{m.siempre(c.nombre)}</Boton>)}
     <Boton className={s.opcion} disabled={ocupado} aria-pressed={f?.tipo==="semanas"} onClick={()=>ir({tipo:"semanas",persona:p.id})}>{m.semanas}</Boton>
     <Boton className={s.opcion} disabled={ocupado} aria-pressed={f?.tipo==="dias"} onClick={()=>ir({tipo:"dias",persona:p.id})}>{m.dias}</Boton>
     <Boton className={s.opcion} disabled={ocupado} aria-pressed={f?.tipo==="cada_vez"} onClick={()=>estadia(p,[])}>{m.cadaVez}</Boton></div>}
   </div>;})}
   <p className={s.suave}>{m.pie}</p>
  </section>}
  <Hojas x={x}/><Aviso x={x}/>
 </>;
}
const Aviso=({x}:{x:Estado})=><div role="status" aria-live="polite" data-aviso-casas="" className={x.aviso?`${s.aviso} ${s.avisoDeshacer}`:s.soloLector}><span>{x.aviso}</span></div>;

function Hojas({x}:{x:Estado}){
 const {hoja,datos}=x;
 if(!hoja)return null;
 const p=hoja.tipo==="casa"?undefined:datos.personas.find(y=>y.id===hoja.persona),c=hoja.tipo==="casa"&&hoja.id?datos.casas.find(y=>y.id===hoja.id):undefined;
 if(hoja.tipo==="casa"?hoja.id&&!c:!p)return null;
 const titulo=hoja.tipo==="casa"?c?m.editar:m.nueva:hoja.tipo==="semanas"?m.semanas:hoja.tipo==="dias"?m.dias:m.cambiarEste;
 return <HojaInferior key={hoja.tipo} titulo={titulo} cerrar={()=>x.ir(null)}>
  {x.error&&<p role="alert" className={s.mensajeError}>{x.error}</p>}
  {hoja.tipo==="casa"&&<HojaCasa x={x} casa={c??null}/>}
  {hoja.tipo==="semanas"&&p&&<HojaSemanas x={x} p={p}/>}
  {hoja.tipo==="dias"&&p&&<HojaDias x={x} p={p}/>}
  {hoja.tipo==="noche"&&p&&<HojaNoche x={x} p={p} fecha={hoja.fecha}/>}
 </HojaInferior>;
}
function HojaCasa({x,casa}:{x:Estado;casa:Casa|null}){
 const [id]=useState(()=>casa?.id??crypto.randomUUID()),[nombre,ponerNombre]=useState(casa?.nombre??""),[quitando,ponerQuitando]=useState(false);
 const limpio=nombre.trim(),repetida=x.datos.casas.some(c=>c.id!==id&&c.nombre.toLocaleLowerCase("es-CL")===limpio.toLocaleLowerCase("es-CL"));
 return <form className={s.formulario} onSubmit={(ev:FormEvent)=>{ev.preventDefault();if(limpio&&!repetida)void x.guardar({accion:"casa",id,revision:casa?.revision??null,nombre:limpio});}}>
  <label className={s.campo}><span>{m.nombre}</span><input className={s.entradaCampo} required maxLength={LARGO_CASA} autoComplete="off" aria-invalid={repetida} value={nombre} onChange={ev=>ponerNombre(ev.target.value)}/></label>
  {repetida&&<p role="alert">{m.repetida}</p>}
  <Boton principal type="submit" disabled={x.ocupado||!limpio||repetida}>{m.guardar}</Boton>
  {casa&&(quitando?<><p className={s.suave}>{m.quitarAyuda}</p><Boton disabled={x.ocupado} onClick={()=>void x.guardar({accion:"quitar_casa",id})}>{m.siQuitar}</Boton></>:<Boton texto onClick={()=>ponerQuitando(true)}>{m.quitar}</Boton>)}
 </form>;
}
function Elegir({titulo,casas,valor,elegir}:{titulo:string;casas:readonly Casa[];valor:string|null;elegir:(id:string)=>void}){
 return <div className={s.campo} role="group" aria-label={titulo}><span>{titulo}</span><div className={s.opciones}>{casas.map(c=><Boton key={c.id} className={s.opcion} aria-pressed={valor===c.id} onClick={()=>elegir(c.id)}>{c.nombre}</Boton>)}</div></div>;
}
function HojaSemanas({x,p}:{x:Estado;p:PersonaEnCasas}){
 const {casas,hoy}=x.datos,f=formaEstadia(p.estadia,hoy),[esta,ponerEsta]=useState<string|null>(f?.tipo==="semanas"?f.esta:null),[otra,ponerOtra]=useState<string|null>(f?.tipo==="semanas"?f.proxima:null);
 // Con dos casas, la próxima semana es la otra: no se pregunta.
 const proxima=casas.length===2?casas.find(c=>c.id!==esta)?.id??null:otra;
 return <div className={s.formulario}>
  <Elegir titulo={m.esta} casas={casas} valor={esta} elegir={ponerEsta}/>
  {casas.length>2&&<Elegir titulo={m.proxima} casas={casas} valor={otra} elegir={ponerOtra}/>}
  <Boton principal disabled={x.ocupado||!esta||!proxima||esta===proxima} onClick={()=>void x.guardar({accion:"estadia",personaId:p.id,revision:p.estadia?.revision??null,inicio:lunesDe(hoy),noches:nochesSemanas(esta!,proxima!)})}>{m.guardar}</Boton>
 </div>;
}
function HojaDias({x,p}:{x:Estado;p:PersonaEnCasas}){
 const {casas,hoy}=x.datos,primera=casas[0].id;
 // Parte de lo que ya se ve en la tira, sin los cambios de un día.
 const [noches,ponerNoches]=useState<string[]>(()=>{const n=p.estadia?.noches??[];
  if(n.length!==14)return n.length?[...n]:Array<string>(7).fill(primera);
  const corrida=Math.round((Date.parse(lunesDe(hoy))-Date.parse(p.estadia!.inicio))/6048e5)%2;return corrida?[...n.slice(7),...n.slice(0,7)]:[...n];});
 const dos=noches.length===14,casa=(id:string)=>casas.find(c=>c.id===id)??casas[0];
 return <div className={s.formulario}>
  <div className={s.opciones}><Boton className={s.opcion} aria-pressed={!dos} onClick={()=>ponerNoches(n=>n.slice(0,7))}>{m.cadaSemana}</Boton><Boton className={s.opcion} aria-pressed={dos} onClick={()=>ponerNoches(n=>n.length===14?n:[...n,...n])}>{m.cadaDos}</Boton></div>
  <p className={s.suave}>{m.tocaDia}</p>
  {(dos?[0,1]:[0]).map(w=><div key={w} className={e.persona}>{dos&&<strong>{w?m.proxima:m.esta}</strong>}<div className={e.semana} role="group" aria-label={m.semana(w+1)}>{noches.slice(w*7,w*7+7).map((id,i)=>{const n=w*7+i,c=casa(id);
   return <button key={n} type="button" style={{background:color(c.orden)}} aria-label={m.diaEn(larga(new Date(Date.parse(lunesDe(hoy)+"T12:00:00Z")+i*864e5).toISOString().slice(0,10)).split(",")[0],c.nombre)}
    onClick={()=>ponerNoches(l=>l.map((y,j)=>j===n?casas[(casas.indexOf(c)+1)%casas.length].id:y))}>{m.letras[i]}</button>;})}</div></div>)}
  <Leyenda casas={casas}/>
  <Boton principal disabled={x.ocupado} onClick={()=>void x.guardar({accion:"estadia",personaId:p.id,revision:p.estadia?.revision??null,inicio:lunesDe(hoy),noches})}>{m.guardar}</Boton>
 </div>;
}
function HojaNoche({x,p,fecha}:{x:Estado;p:PersonaEnCasas;fecha:string}){
 const {casas,hoy}=x.datos,[id]=useState(()=>crypto.randomUUID()),[desde,ponerDesde]=useState(fecha),[hasta,ponerHasta]=useState<string|null>(null),[motivo,ponerMotivo]=useState<MotivoNoche|null>(null);
 const dia=p.dias.find(d=>d.fecha===desde);
 // Con dos casas, cambiar es ir a la otra: ya viene marcada.
 const [elegida,elegir]=useState<string|null>(()=>casas.length===2&&dia?.casaId?casas.find(c=>c.id!==dia.casaId)!.id:null);
 const valido=!!desde&&desde>=hoy&&(hasta===null||(!!hasta&&hasta>=desde));
 return <form className={s.formulario} onSubmit={(ev:FormEvent)=>{ev.preventDefault();if(valido&&elegida)void x.guardar({accion:"noches",id,personaId:p.id,desde,hasta:hasta??desde,casaId:elegida,motivo});}}>
  <label className={s.campo}><span>{m.dia}</span><input className={s.entradaCampo} type="date" required min={hoy} value={desde} onChange={ev=>ponerDesde(ev.target.value)}/></label>
  <Elegir titulo={m.casa} casas={casas} valor={elegida} elegir={elegir}/>
  <div className={s.campo} role="group" aria-label={m.cuanto}><span>{m.cuanto}</span><div className={s.opciones}><Boton className={s.opcion} aria-pressed={hasta===null} onClick={()=>ponerHasta(null)}>{m.soloDia}</Boton><Boton className={s.opcion} aria-pressed={hasta!==null} onClick={()=>ponerHasta(h=>h??"")}>{m.hasta}</Boton></div></div>
  {hasta!==null&&<label className={s.campo}><span>{m.ultimo}</span><input className={s.entradaCampo} type="date" required min={desde||hoy} value={hasta} onChange={ev=>ponerHasta(ev.target.value)}/></label>}
  <div className={s.campo} role="group" aria-label={m.motivo}><span>{m.motivo}</span><div className={s.opciones}>{MOTIVOS_NOCHE.map(k=><Boton key={k} className={s.opcion} aria-pressed={motivo===k} onClick={()=>ponerMotivo(motivo===k?null:k)}>{m.motivos[k]}</Boton>)}</div></div>
  <Boton principal type="submit" disabled={x.ocupado||!elegida||!valido}>{m.guardar}</Boton>
  {dia?.cambioId&&<Boton texto disabled={x.ocupado} onClick={()=>void x.guardar({accion:"quitar_noches",id:dia.cambioId!})}>{m.volver}</Boton>}
 </form>;
}
