"use client";
import {rellenoPersona} from "@/core/usecases/color-persona";
import {useRef,useState,useSyncExternalStore,useTransition} from "react";
import {activarPlantillaAccion} from "@/app/familia/plantillas-acciones";
import type {EntradaActivarPlantilla} from "@/core/contracts/plantilla";
import {Boton,AvatarPersona,Vacio} from "@/components/interfaz/Elementos";
import Link from "@/components/interfaz/Enlace";
import {Icono} from "@/components/Icono";
import {EncabezadoReal} from "./PantallaReal";
import {interfaz as mi,plantillas as m} from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
import e from "./PlantillasFamilia.module.css";

type Oferta={id:string;titulo:string;ambito:string};
type Persona={id:string;nombre:string;tipo:keyof typeof mi.tipos;color:string;plantillas:Oferta[]};
type Integrante={id:string;nombre:string};
type Eleccion=Pick<EntradaActivarPlantilla,"modo"|"paraId">;
type Recibo=Awaited<ReturnType<typeof activarPlantillaAccion>>;
const ambitos={"Salud":["salud","salud"],"Colegio":["colegio","colegio"],"Pagos y finanzas":["pagos","pagos"],"Crianza diaria":["crianza","crianza"],"Hogar":["hogar","puerta"],"Mascotas":["mascotas","mascota"],"Trámites":["tramites","tramites"],"Compras":["compras","compras"]} as const;
function escuchar(cambio:()=>void){window.addEventListener("online",cambio);window.addEventListener("offline",cambio);return()=>{window.removeEventListener("online",cambio);window.removeEventListener("offline",cambio);};}
const conectado=()=>navigator.onLine;
const servidor=()=>true;
export function PlantillasFamilia({familiaId,autorId,personas,integrantes,activas=[],sugerido=null}:{sugerido?:string|null;activas?:{personaId:string;plantillaId:string|null}[];familiaId:string;autorId:string;personas:Persona[];integrantes:Integrante[]}){
 const [abierta,abrir]=useState<string|null>(null);
 const [ocupadas,ocupar]=useState<Record<string,boolean>>({});
 const [recibos,recibir]=useState<Record<string,Recibo>>({});
 const [nombresPropuesta,nombrarPropuesta]=useState<Record<string,string>>({});
 const intentos=useRef(new Map<string,{id:string;eleccion:Eleccion;confirmado:boolean}>());
 const botones=useRef(new Map<string,HTMLButtonElement>());
 const bloqueadas=useRef(new Set<string>());
 const [,transicion]=useTransition();
 const enLinea=useSyncExternalStore(escuchar,conectado,servidor);
 function activar(persona:Persona,p:Oferta,eleccion:Eleccion={}){
  const key=persona.id+":"+p.id;
  if(bloqueadas.current.has(key)||!enLinea)return;
  const anterior=intentos.current.get(key);
  // Solo un NUEVO toque después de un recibo confirmado abre otro intento; un error conserva UUID y elección.
  const intento=anterior&&!anterior.confirmado?anterior:{id:crypto.randomUUID(),eleccion:anterior?.eleccion??eleccion,confirmado:false};
  intentos.current.set(key,intento);
  bloqueadas.current.add(key);ocupar(v=>({...v,[key]:true}));abrir(null);
  transicion(async()=>{
   let recibo:Recibo;
   try{recibo=await activarPlantillaAccion({familiaId,personaId:persona.id,plantillaId:p.id,responsabilidadId:intento.id,...intento.eleccion});}
   catch{recibo={estado:"error",codigo:"NO_GUARDADA"};}
   if(recibo.estado!=="error")intento.confirmado=true;
   nombrarPropuesta(v=>({...v,[key]:integrantes.find(i=>i.id===intento.eleccion.paraId)?.nombre??mi.integrantes}));
   recibir(v=>({...v,[key]:recibo}));ocupar(v=>({...v,[key]:false}));bloqueadas.current.delete(key);
   // El botón original nunca se desmonta: conserva foco y permite reintento con el MISMO UUID.
   botones.current.get(key)?.focus({preventScroll:true});
  });
 }
 function textoRecibo(r:Recibo,nombrePropuesta:string){
  if(r.estado==="error")return m.errores[r.codigo];
  if(r.estado==="duplicada")return m.yaActiva;
  if(r.propuesta_id)return m.propuesta(nombrePropuesta);
  return r.titular_id?m.titular(integrantes.find(i=>i.id===r.titular_id)?.nombre??mi.integrantes):m.sinTitular;
 }
 const marcado=integrantes.find(i=>i.id===sugerido),esMarcada=(op:{modo:string;paraId:string|null})=>!!marcado&&(op.modo==="yo"?marcado.id===autorId:op.paraId===marcado.id);
 return <section className={`${s.pila} ${e.pantalla}`}>
  <EncabezadoReal pantalla="familia" titulo={m.titulo} contexto={m.contexto}/>
  <div className={e.saltar}><Link href={`/familia/${familiaId}`} className={`${s.boton} ${s.texto}`}>{m.saltar}</Link></div>
  <p className={s.suave}>{m.ayuda}</p>
  {!enLinea&&<p role="status" className={e.sinConexion}><Icono tipo="conexion"/>{m.sinConexion}</p>}
  {personas.length===0?<Vacio tipo="familia" titulo={m.vacio}><Link className={`${s.boton} ${s.principal}`} href={`/familia/${familiaId}`}>{m.volver}</Link></Vacio>:
   personas.map(persona=><section className={s.pila} key={persona.id} aria-labelledby={`persona-${persona.id}`}>
    <div className={s.fila}>
     <AvatarPersona nombre={persona.nombre} tipo={persona.tipo} color={persona.tipo==="hogar"?"var(--tinta-suave)":rellenoPersona(persona.color)}/>
     <div><h2 id={`persona-${persona.id}`} className={s.seccionTitulo}>{persona.nombre}</h2><span className={s.suave}>{mi.tipos[persona.tipo]}</span></div>
    </div>
    {persona.plantillas.length===0?<p className={s.suave}>{m.sinOferta}</p>:<div className={s.lista}>{persona.plantillas.map(p=>{
     const key=persona.id+":"+p.id;const r=recibos[key];const ambito=ambitos[p.ambito as keyof typeof ambitos];
     const yaActiva=activas.some(a=>a.personaId===persona.id&&a.plantillaId===p.id);
     const error=r?.estado==="error";const ocupada=!!ocupadas[key];
     return <div className={e.filaPlantilla} key={p.id} data-plantilla={p.id}>
      <div className={e.contenidoFila} ref={n=>{const b=n?.querySelector("button");if(b)botones.current.set(key,b);else botones.current.delete(key);}}>
       <span className={s.ambitoIcono} style={{color:`var(--ambito-${ambito[0]})`}}><Icono tipo={ambito[1]}/></span>
       <div className={e.datos}><span>{p.titulo}</span><span className={e.ambito}>{p.ambito}</span></div>
       <Boton aria-disabled={ocupada||!enLinea}
        aria-expanded={integrantes.length>1?abierta===key:undefined} aria-controls={abierta===key?`titular-${persona.id}-${p.id}`:undefined}
        aria-label={m.activarPara(p.titulo,persona.nombre)}
        onClick={()=>{if(ocupada||!enLinea)return;if(r?.estado==="error"&&["PARA_INVALIDO","MODO_REQUERIDO"].includes(r.codigo)){intentos.current.delete(key);abrir(key);return;}if(error||r||integrantes.length===1||yaActiva)activar(persona,p);else abrir(abierta===key?null:key);}}>
        {ocupada?m.activando:error?m.reintentar:r||yaActiva?m.yaActiva:m.activar}
       </Boton>
      </div>
      <p role="status" aria-live="polite" className={`${e.estado} ${error?e.error:""}`}>
       {ocupada?m.guardando:r?textoRecibo(r,nombresPropuesta[key]):yaActiva?m.yaActiva:""}
      </p>
      {abierta===key&&<fieldset className={s.grupo} id={`titular-${persona.id}-${p.id}`}>
       <legend>{m.elegirPara(p.titulo,persona.nombre)}</legend>
       {marcado&&<p id={`sugerido-${persona.id}-${p.id}`} className={s.suave}>{m.sugerido(marcado.id===autorId?null:marcado.nombre)}</p>}
       {/* 7.10 admite cinco opciones. Familias mayores usan la lista de 7.2, sin ocultar nombres ni añadir toques. */}
       <div className={integrantes.length+1<=5?s.opciones:`${s.lista} ${e.listaTitulares}`}>
        {[{modo:"yo" as const,paraId:null,texto:m.yo},...integrantes.filter(i=>i.id!==autorId).map(i=>({modo:"otro" as const,paraId:i.id,texto:i.nombre})),{modo:"sin_titular" as const,paraId:null,texto:m.sinTitular}].map(op=>
         <Boton className={`${integrantes.length+1<=5?s.opcion:e.opcionLista} ${esMarcada(op)?s.opcionSugerida:""}`} aria-describedby={esMarcada(op)?`sugerido-${persona.id}-${p.id}`:undefined} key={op.paraId??op.modo} onClick={()=>activar(persona,p,{modo:op.modo,paraId:op.paraId})}>{op.texto}</Boton>)}
       </div>
      </fieldset>}
     </div>;
    })}</div>}
   </section>)}
 </section>;
}
