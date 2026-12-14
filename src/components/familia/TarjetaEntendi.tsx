"use client";
import {useState,useRef,useEffect,type CSSProperties,type ReactNode} from "react";
import {Boton,AvatarPersona} from "@/components/interfaz/Elementos";
import {Icono} from "@/components/Icono";
import {captura as textos,interfaz as m} from "@/mensajes/es-CL";
import {preguntaDe,frecuenciaDeFicha,type FichaEntendida,type ContextoComprension,type AjustePrevio} from "@/core/usecases/comprension";
import {sumarDiasCivil} from "@/core/usecases/calendario-captura";
import {fechaCorta,repeticionTexto} from "@/lib/familia/formato-entendi";
import s from "@/components/interfaz/interfaz.module.css";
type Campo=AjustePrevio["campo"]|"titular";
type Props={fichas:readonly FichaEntendida[];contexto:ContextoComprension;ocupada:boolean;modo:"previa"|"resultado"|"lista";
 elegir:(indice:number,campo:AjustePrevio["campo"],valor:string|null)=>void;pedirA?:(indice:number,integranteId:string)=>void;
 guardarApodo?:(indice:number,personaId:string,apodo:string)=>void;editar?:(indice:number)=>void;deshacer?:()=>void;cerrar?:()=>void;error?:ReactNode};
export function TarjetaEntendi({fichas,contexto,ocupada,modo,elegir,pedirA,guardarApodo,editar,deshacer,cerrar,error}:Props){
 const [abierta,abrir]=useState<{indice:number;campo:Campo}|null>(null),[todas,verTodas]=useState(false),[fecha,verFecha]=useState(false);
 const [personaElegida,ponerElegida]=useState<Record<number,string>>({}),[apodosOcultos,ocultarApodo]=useState<Record<number,boolean>>({});
 const botones=useRef(new Map<string,HTMLButtonElement>()),opcionesRef=useRef<HTMLDivElement>(null),foco=useRef<string|null>(null);
 useEffect(()=>{if(abierta)opcionesRef.current?.querySelector<HTMLElement>("button,input")?.focus();else if(!ocupada&&foco.current){botones.current.get(foco.current)?.focus();foco.current=null;}},[abierta,ocupada]);
 function volver(){if(abierta)foco.current=abierta.indice+":"+abierta.campo;abrir(null);verTodas(false);verFecha(false);}
 function seleccionar(f:FichaEntendida,campo:AjustePrevio["campo"],valor:string){
  foco.current=f.indice+":"+campo;if(campo==="persona_a_cargo_id")ponerElegida(p=>({...p,[f.indice]:valor}));
  volver();elegir(f.indice,campo,valor);
 }
 function opciones(f:FichaEntendida,campo:Campo,manual:boolean){
  const duda=campo==="titular"?null:campo==="persona_a_cargo_id"?"persona":campo==="ambito_id"?"ambito":campo==="plazo_hora"?"hora":"fecha";
  const pregunta=duda?textos.entendi.pregunta[duda]:textos.entendi.pedirA;
  const opcion=(etiqueta:string,valor:string,c:AjustePrevio["campo"]=campo as AjustePrevio["campo"])=>
   <button key={c+valor} type="button" disabled={ocupada} aria-pressed={f[c]===valor} onClick={()=>seleccionar(f,c,valor)}>{etiqueta}</button>;
  let contenido:ReactNode;
  if(campo==="persona_a_cargo_id"){
   const personas=[...contexto.personas].sort((a,b)=>Number(a.tipo==="hogar")-Number(b.tipo==="hogar"));
   contenido=<>{(todas?personas:personas.slice(0,5)).map(p=>opcion(p.nombre,p.id))}{!todas&&personas.length>5&&<button type="button" aria-pressed={false} onClick={()=>verTodas(true)}>{textos.entendi.otra}</button>}</>;
  }else if(campo==="ambito_id"){
   const ambitos=[...contexto.ambitos].sort((a,b)=>Number(b.id===f.ambito_id)-Number(a.id===f.ambito_id));
   contenido=<>{(todas?ambitos:ambitos.slice(0,5)).map(a=>opcion(a.nombre,a.id))}{!todas&&ambitos.length>5&&<button type="button" aria-pressed={false} onClick={()=>verTodas(true)}>{textos.entendi.otra}</button>}</>;
  }else if(campo==="titular"){
   const otros=contexto.integrantes.filter(i=>!i.yo);contenido=<>{(todas?otros:otros.slice(0,5)).map(i=><button key={i.id} type="button" disabled={ocupada} aria-pressed={i.id===f.dirigida_a_id} onClick={()=>{volver();pedirA?.(f.indice,i.id);}}>{i.nombre}</button>)}{!todas&&otros.length>5&&<button type="button" aria-pressed={false} onClick={()=>verTodas(true)}>{textos.entendi.otra}</button>}</>;
  }else if(campo==="plazo_hora")contenido=f.alternativas_hora.slice(0,2).map(h=>opcion(h,h,"plazo_hora"));
  else contenido=<>{f.alternativas_fecha.slice(0,2).map(d=>opcion(fechaCorta(d),d,"plazo_fecha"))}{opcion(textos.entendi.hoy,contexto.hoy,"plazo_fecha")}{opcion(textos.entendi.manana,sumarDiasCivil(contexto.hoy,1)!,"plazo_fecha")}
   <button type="button" aria-pressed={fecha} onClick={()=>verFecha(true)}>{textos.entendi.otra}</button>
   {fecha&&<input type="date" aria-label={textos.entendi.elegirFecha} disabled={ocupada} onChange={e=>{if(e.target.value)seleccionar(f,"plazo_fecha",e.target.value);}}/>}
   {f.plazo_fecha&&f.alternativas_hora.slice(0,2).map(h=>opcion(h,h,"plazo_hora"))}</>;
  return <div className={s.pila}><p className={s.preguntaEntendi}>{pregunta}</p><div ref={manual?opcionesRef:undefined} className={s.opcionesEntendi} role="group" aria-label={pregunta}>{contenido}{manual&&<button type="button" aria-pressed={false} onClick={volver}>{textos.entendi.volver}</button>}</div></div>;
 }
 if(!fichas.length)return null;
 return <section aria-label={modo==="lista"?undefined:textos.entendi.region} className={modo==="lista"?s.pila:`${s.tarjeta} ${s.pila} ${s.resultadoCaptura}`}>
  {modo!=="lista"&&<p className={s.etiquetaEntendi}>{textos.entendi.etiqueta}</p>}
  {modo==="resultado"&&<div className={s.repartida}><Boton disabled={ocupada} onClick={deshacer}>{m.deshacer}</Boton><Boton texto onClick={cerrar}>{m.cerrar}</Boton></div>}
  {fichas.map(f=>{
   const ambito=contexto.ambitos.find(a=>a.id===f.ambito_id),persona=contexto.personas.find(p=>p.id===f.persona_a_cargo_id),integrante=contexto.integrantes.find(i=>i.id===f.dirigida_a_id);
   const frecuencia=frecuenciaDeFicha(f),plazo=frecuencia?repeticionTexto(frecuencia)+(f.plazo_hora?" · "+f.plazo_hora:""):f.plazo_fecha?fechaCorta(f.plazo_fecha)+(f.plazo_hora?" · "+f.plazo_hora:""):textos.entendi.sinPlazo;
   const duda=preguntaDe(f),estaAbierta=abierta?.indice===f.indice,titularBloqueado=modo!=="resultado"||f.dudas.length>0;
   const chip=(campo:Campo,contenido:ReactNode,vacia=false,bloqueada=false)=><button type="button" key={campo} ref={b=>{if(b)botones.current.set(f.indice+":"+campo,b);else botones.current.delete(f.indice+":"+campo);}} className={`${s.fichaEntendi} ${vacia?s.fichaVacia:""}`} disabled={ocupada||(modo==="previa"&&campo==="titular")} aria-disabled={bloqueada||undefined} aria-expanded={estaAbierta&&abierta.campo===campo} onClick={()=>{if(!bloqueada){abrir({indice:f.indice,campo});verTodas(false);verFecha(false);}}}>{contenido}</button>;
   const elegida=contexto.personas.find(p=>p.id===personaElegida[f.indice]);
   return <article key={f.indice} className={s.tarjetaEntendi} aria-label={f.titulo}>
    {modo!=="lista"&&<><span className={s.pastillaEntendi} style={{"--color-ambito":ambito?.color??"var(--tinta-suave)"} as CSSProperties}>{ambito?.nombre??textos.entendi.sinAmbito}</span><p>{f.titulo}</p></>}
    {estaAbierta?opciones(f,abierta.campo,true):<div className={s.fichasEntendi} role="group" aria-label={textos.entendi.fichas}>
     {frecuencia||f.tipoObjeto==="responsabilidad"?<span className={s.fichaEntendi}><Icono tipo="reloj"/>{plazo}</span>:chip("plazo_fecha",<><Icono tipo="reloj"/>{plazo}</>,!f.plazo_fecha)}
     {chip("ambito_id",<>{ambito?.icono&&<Icono tipo={ambito.icono}/>}<span>{ambito?.nombre??textos.entendi.sinAmbito}</span></>,!ambito)}
     {chip("persona_a_cargo_id",<>{persona&&<AvatarPersona nombre={persona.nombre} color={persona.color} tipo={persona.tipo}/>}<span>{persona?textos.entendi.beneficia(persona.nombre,persona.tipo==="hogar"):textos.entendi.sinPersona}</span></>,!persona)}
     {chip("titular",<><Icono tipo="persona"/><span>{integrante?textos.entendi.propuestaPara(integrante.nombre):f.ejecutor_id&&f.ejecutor_id===contexto.autorId?textos.entendi.loHacesTu:textos.entendi.sinTitular}</span>{titularBloqueado&&<span className={s.soloLector}>{textos.entendi.antesCompleta}</span>}</>,!integrante&&f.ejecutor_id!==contexto.autorId,titularBloqueado)}
     {ambito?.nombre_base==="Pagos y finanzas"&&f.monto!==null&&<span className={s.fichaEntendi}>{textos.entendi.monto(f.monto)}</span>}
    </div>}
    {!abierta&&duda&&opciones(f,duda==="persona"?"persona_a_cargo_id":duda==="ambito"?"ambito_id":duda==="hora"?"plazo_hora":"plazo_fecha",false)}
    {modo==="resultado"&&guardarApodo&&f.apodo_candidato&&elegida&&elegida.apodos.length<5&&!apodosOcultos[f.indice]&&<div className={s.pila}><p>{textos.entendi.apodoPregunta(f.apodo_candidato,elegida.nombre)}</p><div className={s.opcionesEntendi}><button type="button" disabled={ocupada} onClick={()=>{guardarApodo(f.indice,elegida.id,f.apodo_candidato!);ocultarApodo(p=>({...p,[f.indice]:true}));}}>{textos.entendi.apodoSi}</button><button type="button" onClick={()=>ocultarApodo(p=>({...p,[f.indice]:true}))}>{textos.entendi.apodoNo}</button></div></div>}
    {modo==="resultado"&&<Boton disabled={ocupada} onClick={()=>editar?.(f.indice)}>{textos.editar}</Boton>}
   </article>;
  })}
  {error}
 </section>;
}
