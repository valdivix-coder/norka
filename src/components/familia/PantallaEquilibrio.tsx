"use client";
import {useCallback,useLayoutEffect,useRef,useState,useSyncExternalStore,type CSSProperties,type ReactNode} from "react";
import {useRouter} from "next/navigation";
import {editarFamiliaAccion} from "@/app/familia/gestion-acciones";
import {proponerObjetoAccion} from "@/app/familia/propuestas-acciones";
import {Icono} from "@/components/Icono";
import {Boton,Vacio} from "@/components/interfaz/Elementos";
import Link from "@/components/interfaz/Enlace";
import {HojaInferior} from "@/components/interfaz/HojaInferior";
import {DURACION_DESHACER_MS} from "@/core/usecases/cambiar-tarea";
import {TOLERANCIA_PUNTOS} from "@/core/usecases/carga";
import type {Desglose} from "@/core/usecases/equilibrio";
import {vibrar,vibrarDeshacer} from "@/data/haptica";
import {sonar} from "@/data/sonidos";
import type {EquilibrioEnPantalla,IntegranteEnEquilibrio,SinTitular,Sugerencia} from "@/lib/familia/equilibrio-presentacion";
import {equilibrio as m,interfaz as mi} from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
import e from "./equilibrio.module.css";
import {EncabezadoReal} from "./PantallaReal";
import {LoAcordado} from "./LoAcordado";
import {TarjetaDeslizable} from "./TarjetaDeslizable";
import {useEnvioDiferido} from "./useEnvioDiferido";

// 4.5 · Equilibrio (prompt maestro §7.2; guía 4.0 §7.8 y §10.3). Orden fijo de la familia, nunca por porcentaje.
type Envio={objeto:Pick<SinTitular,"id"|"titulo"|"revision">;para:string;propuestaId:string};
type Mensaje={texto:string;deshacer?:()=>void;reintentar?:Envio};
const colorDe=(color:string)=>({"--tramo":color}) as CSSProperties;

/** «Ahora no» se recuerda en este teléfono hasta que cambie la semana o la sugerencia. */
function useAhoraNo(familiaId:string,sugerencia:Sugerencia|null){
 const clave="remo-sugerencia-"+familiaId,valor=sugerencia?[sugerencia.desde,sugerencia.id,sugerencia.paraId].join("|"):"";
 const escuchar=useCallback((f:()=>void)=>{window.addEventListener(clave,f);return()=>window.removeEventListener(clave,f);},[clave]);
 const guardado=useSyncExternalStore(escuchar,()=>{try{return localStorage.getItem(clave);}catch{return null;}},()=>null);
 const guardar=(v:string|null)=>{try{if(v===null)localStorage.removeItem(clave);else localStorage.setItem(clave,v);}catch{/* sin almacenamiento, vuelve a verse */}window.dispatchEvent(new Event(clave));};
 return {oculta:!!valor&&guardado===valor,ocultar:()=>guardar(valor),mostrarla:()=>guardar(null)};
}

function Barra({partes,integrantes,acordado,alta=false}:{partes:readonly {id:string;proporcion:number}[];
 integrantes:ReadonlyMap<string,IntegranteEnEquilibrio>;acordado?:readonly number[]|null;alta?:boolean}){
 // La marca separa lo acordado: con dos personas hay una; con tres, dos.
 const marcas=acordado?.slice(0,-1).map((_,i)=>acordado.slice(0,i+1).reduce((a,b)=>a+b,0))??[];
 return <div className={e.barra} data-alta={alta||undefined} aria-hidden="true">
  <div className={e.tramos}>{partes.filter(p=>p.proporcion>0).map(p=><span key={p.id} style={{...colorDe(integrantes.get(p.id)!.color),flexGrow:p.proporcion}}/>)}</div>
  {marcas.map((n,i)=><i key={i} data-acordado={n} style={{left:`${n}%`}}/>)}
 </div>;
}

export function PantallaEquilibrio({familiaId,datos}:{familiaId:string;datos?:EquilibrioEnPantalla}){
 const router=useRouter();
 return <>
  <EncabezadoReal pantalla="equilibrio" contexto={m.contexto}/>
  {datos?<Reparto key={datos.cuentaId} familiaId={familiaId} datos={datos}/>
   :<section className={s.tarjeta}><p role="alert">{m.noSePudo}</p><Boton onClick={()=>router.refresh()}>{m.reintentar}</Boton></section>}
 </>;
}

function Reparto({familiaId,datos}:{familiaId:string;datos:EquilibrioEnPantalla}){
 const {reparto,yo}=datos,router=useRouter();
 const integrantes=new Map(datos.integrantes.map(i=>[i.id,i])),nombre=(id:string)=>integrantes.get(id)!.nombre;
 const [mensaje,ponerMensaje]=useState<Mensaje|null>(null);
 const relojMensaje=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 const [eligiendo,elegir]=useState<SinTitular|null>(null);
 // Lo elegido se ve al instante, aunque todavía no se haya enviado.
 const [elegidos,ponerElegidos]=useState<readonly {id:string;para:string;enviado:boolean}[]>([]);
 const [recibidos,ponerRecibidos]=useState(datos);
 if(recibidos!==datos){ponerRecibidos(datos);ponerElegidos(v=>v.filter(x=>!x.enviado));}
 useLayoutEffect(()=>()=>clearTimeout(relojMensaje.current),[]);
 const conFoco=useRef(false);
 useLayoutEffect(()=>{
  // Al quedar con titular, la fila sale de la lista: el foco vuelve al título.
  if(conFoco.current&&document.activeElement===document.body)document.querySelector<HTMLElement>("main h1")?.focus({preventScroll:true});
  conFoco.current=false;
 },[datos]);

 // El botón que abrió la hoja ya no está: al cerrarse, el foco queda en su fila.
 const filaElegida=useRef<string|null>(null);
 useLayoutEffect(()=>{
  if(eligiendo||!filaElegida.current)return;
  document.getElementById("fila-"+filaElegida.current)?.focus({preventScroll:true});filaElegida.current=null;
 });

 function mostrar(a:Mensaje|null){
  clearTimeout(relojMensaje.current);ponerMensaje(a);
  if(a&&!a.reintentar)relojMensaje.current=setTimeout(()=>ponerMensaje(v=>v===a?null:v),DURACION_DESHACER_MS);
 }
 const olvidar=(id:string)=>ponerElegidos(v=>v.filter(x=>x.id!==id));
 async function enviar(v:Envio){
  const {id,revision}=v.objeto;let motivo="CONEXION";
  if(navigator.onLine)try{
   const r=v.para===yo?await editarFamiliaAccion(familiaId,datos.cuentaId,{tipo:"responsabilidad",id,revision,datos:{titular_id:yo}})
    :await proponerObjetoAccion(familiaId,datos.cuentaId,{objeto:"responsabilidad",objetoId:id,revision,paraId:v.para,propuestaId:v.propuestaId});
   if(r.ok){
    conFoco.current=document.activeElement?.id==="fila-"+id;
    ponerElegidos(l=>l.map(x=>x.id===id?{...x,enviado:true}:x));router.refresh();return;
   }
   motivo=r.motivo;
  }catch{/* sin red */}
  // No quedó guardado: la fila vuelve a mostrar su botón y se dice por qué.
  olvidar(id);
  if(motivo==="CONEXION"||motivo==="NO_GUARDADO"){mostrar({texto:navigator.onLine?m.errorGuardar:m.sinConexion,reintentar:v});return;}
  if(motivo!=="SESION_INVALIDA")mostrar({texto:m.cambio});
  router.refresh();
 }
 const ahoraNo=useAhoraNo(familiaId,datos.sugerencia);
 const {preparar,cancelar}=useEnvioDiferido(enviar);
 function confirmar(v:Envio){
  const {id,titulo}=v.objeto;
  elegir(null);vibrar();sonar("acuerdo");
  ponerElegidos(l=>[...l.filter(x=>x.id!==id),{id,para:v.para,enviado:false}]);
  preparar(v);
  mostrar({texto:v.para===yo?m.quedaste(titulo):m.propusiste(titulo,nombre(v.para)),deshacer:()=>{
   if(!cancelar())return;
   olvidar(id);vibrarDeshacer();sonar("deshacer");mostrar(null);
  }});
  filaElegida.current=id;
 }

 function dejarSugerencia(){
  ahoraNo.ocultar();document.querySelector<HTMLElement>("main h1")?.focus({preventScroll:true});
  mostrar({texto:m.guardada,deshacer:()=>{ahoraNo.mostrarla();vibrarDeshacer();sonar("deshacer");mostrar(null);}});
 }
 const g=ahoraNo.oculta?null:datos.sugerencia,modo=g&&(elegidos.some(x=>x.id===g.id)?"espera":g.modo);

 const cor=reparto.corresponsables,solo=cor.length===1,conProporcion=cor.length>1&&cor.every(c=>c.proporcion!==null);
 const conDatos=conProporcion||(solo&&cor[0].minutos>0);
 const persona=(id:string,valor:string,clase:string)=><li key={id}>
  <span className={e.nombre}><span className={e.punto} style={colorDe(integrantes.get(id)!.color)} aria-hidden="true"/>{nombre(id)}</span>
  <strong className={clase}>{valor}</strong></li>;
 const desglose=(titulo:string,lista:readonly Desglose[],fila:(id:string|null)=>ReactNode)=>lista.length>0&&<section className={s.pila}>
  <h2 className={s.seccionTitulo}>{titulo}</h2>
  <ul className={e.desglose}>{lista.map(d=><li key={d.id??"sin"}>
   <p className={e.filaDesglose}><span className={e.nombre}>{fila(d.id)}</span><span className={s.suave}>{m.duracion(d.minutos)}</span></p>
   {d.partes&&<><Barra partes={d.partes} integrantes={integrantes}/><p className={s.suave}>{d.partes.filter(p=>p.proporcion>0).map(p=>m.parte(nombre(p.id),p.proporcion)).join(" · ")}</p></>}
  </li>)}</ul>
 </section>;
 const ambitos=new Map(datos.ambitos.map(a=>[a.id,a])),personas=new Map(datos.personas.map(p=>[p.id,p.nombre]));
 return <div className={e.pantalla}>
  {conDatos?<section className={s.pila} aria-label={mi.equilibrio}>
    <ul className={e.reparto} data-reparto="">{cor.map(c=>persona(c.id,solo?m.duracion(c.minutos):m.porcentaje(c.proporcion!),e.cifra))}</ul>
    {conProporcion&&<Barra alta partes={cor.map(c=>({id:c.id,proporcion:c.proporcion!}))} integrantes={integrantes} acordado={reparto.acordado}/>}
    {reparto.acordado&&<p className={s.suave}>{m.acordado(reparto.acordado,TOLERANCIA_PUNTOS)}</p>}
    {reparto.dentro!==null&&<p className={e.frase}>{reparto.dentro?m.dentro:m.fuera}</p>}
    <p className={s.suave}>{m.medicion}</p>
   </section>
   :<Vacio tipo="equilibrio" titulo={mi.sinEquilibrio} ayuda={mi.ayudaEquilibrio}>
     <Link className={`${s.boton} ${s.principal}`} href={`/familia/${familiaId}`}>{mi.verFamilia}</Link>
    </Vacio>}
  {g&&<section id={"fila-"+g.id} tabIndex={-1} aria-label={m.sugerencia} data-sugerencia={modo} className={e.sugerencia}>
   <TarjetaDeslizable izquierda={modo==="espera"?undefined:{texto:m.ahoraNo,hacer:dejarSugerencia}}>
    <p>{m.traspasar(g.titulo,nombre(g.paraId))}</p>
    {modo==="espera"?<p>{m.enviada(nombre(g.paraId))}</p>:<div className={s.opciones}>
     {modo==="proponer"?<Boton onClick={()=>confirmar({objeto:g,para:g.paraId,propuestaId:crypto.randomUUID()})}>{m.proponer}</Boton>
      :<Link className={s.boton} href={`/familia/${familiaId}/`+(modo==="mia"?"avisos":"persona?id="+g.personaId)}>{modo==="mia"?m.responder:m.ver}</Link>}
     <Boton texto onClick={dejarSugerencia}>{m.ahoraNo}</Boton>
    </div>}
   </TarjetaDeslizable>
  </section>}
  {reparto.sinEstimar>0&&<p className={s.suave}>{m.sinEstimar(reparto.sinEstimar)}</p>}
  {reparto.apoyos.length>0&&<section className={s.pila}>
   <h2 className={s.seccionTitulo}>{m.apoyos}</h2>
   <ul className={e.apoyos}>{reparto.apoyos.map(a=>persona(a.id,m.duracion(a.minutos),""))}</ul>
  </section>}
  {desglose(m.porAmbito,reparto.ambitos,id=>{const a=id?ambitos.get(id):undefined;
   return a?<>{a.icono?<span className={e.icono} style={{color:a.color}}><Icono tipo={a.icono}/></span>:<span className={e.punto} style={colorDe(a.color)} aria-hidden="true"/>}{a.nombre}</>:m.sinAmbito;})}
  {desglose(m.porPersona,reparto.personas,id=>(id&&personas.get(id))||m.sinPersona)}
  {datos.sinTitular.length>0&&<section className={s.pila}>
   <h2 className={s.seccionTitulo}>{m.sinTitular}</h2>
   <p className={s.suave}>{m.ayudaSinTitular}</p>
   <ul className={e.sinTitular}>{datos.sinTitular.map(r=>{
    const local=elegidos.find(x=>x.id===r.id),espera=local&&local.para!==yo?{para:local.para}:r.espera;
    return <li key={r.id} id={"fila-"+r.id} tabIndex={-1} className={s.tarjeta}>
     <p><strong>{r.titulo}</strong></p><p className={s.suave}>{r.persona}</p>
     {local?.para===yo?<p>{nombre(yo)}</p>
      :espera==="mia"?<><p>{m.teLaPropusieron}</p><Link className={s.boton} href={`/familia/${familiaId}/avisos`}>{m.responder}</Link></>
      :espera?<p>{integrantes.has(espera.para)?m.enviada(nombre(espera.para)):m.enviadaSinNombre}</p>
      :<Boton aria-label={m.elegirDe(r.titulo)} onClick={()=>elegir(r)}>{m.elegir}</Boton>}
    </li>;})}</ul>
  </section>}
  {datos.acuerdo!==undefined&&reparto.acordado&&<LoAcordado familiaId={familiaId} cuentaId={datos.cuentaId} yo={yo} integrantes={integrantes} acuerdo={datos.acuerdo}
   partes={cor.map((c,i)=>({id:c.id,proporcion:reparto.acordado![i]}))}/>}
  {eligiendo&&<HojaInferior titulo={eligiendo.titulo} cerrar={()=>elegir(null)}>
   <ElegirTitular integrantes={datos.integrantes} yo={yo} sugerido={reparto.sugerido} elegir={para=>confirmar({objeto:eligiendo,para,propuestaId:crypto.randomUUID()})}/>
  </HojaInferior>}
  {mensaje&&<div className={`${s.aviso} ${s.avisoDeshacer}`} role="status" aria-live="polite" data-aviso-equilibrio="">
   <span>{mensaje.texto}</span>
   <span className={s.avisoAcciones}>
    {mensaje.deshacer&&<button type="button" onClick={mensaje.deshacer}>{mi.deshacer}</button>}
    {mensaje.reintentar&&<button type="button" onClick={()=>confirmar(mensaje.reintentar!)}>{m.reintentar}</button>}
   </span>
  </div>}
 </div>;
}

/** La app deja marcado al titular sugerido (§7.1): es solo una opción y se cambia con un toque. */
function ElegirTitular({integrantes,yo,sugerido,elegir}:{integrantes:readonly IntegranteEnEquilibrio[];yo:string;sugerido:string|null;elegir:(id:string)=>void}){
 const [para,marcar]=useState(sugerido),otra=para&&para!==yo?integrantes.find(i=>i.id===para):undefined;
 return <div className={s.pila}>
  <div className={s.opciones} role="group" aria-label={m.quien}>{integrantes.map(i=><Boton key={i.id} className={s.opcion} aria-pressed={para===i.id} onClick={()=>marcar(i.id)}>
   {i.id===yo?m.yo(i.nombre):i.nombre}</Boton>)}</div>
  {otra&&<p className={s.suave}>{m.ayudaProponer}</p>}
  <Boton principal disabled={!para} onClick={()=>para&&elegir(para)}>{otra?m.proponerA(otra.nombre):m.quedar}</Boton>
 </div>;
}
