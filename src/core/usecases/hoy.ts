// 3.5 · Listas de la pantalla Hoy (prompt maestro §6.3). Núcleo puro: sin red, sin reloj y sin alias.
import {periodoSemana,type Periodo} from "./avance";
import {abierta,type TareaHoy} from "./cambiar-tarea";
import {DIAS_AVISO_PAGO} from "./recordatorios";
import {sumarDias} from "./recurrencia";

export type FiltroHoy={persona:string|null;ambito:string|null};
export const SIN_FILTRO:FiltroHoy={persona:null,ambito:null};
export type DiaSemana={fecha:string;tareas:TareaHoy[]};
export type ListasHoy={
 periodo:Periodo;
 /** Mis tareas abiertas con plazo hoy o vencidas: primero las vencidas, después por hora. */
 teToca:TareaHoy[];
 /** Lo que viene de hoy al domingo, de toda la familia, agrupado por día (sin repetir «Te toca hoy»). */
 semana:DiaSemana[];
 /** Tareas del período que cuentan para el anillo, ya filtradas. */
 delPeriodo:TareaHoy[];
};

export function pasaFiltro(t:Pick<TareaHoy,"persona_a_cargo_id"|"ambito_id">,f:FiltroHoy){
 return (f.persona===null||t.persona_a_cargo_id===f.persona)&&(f.ambito===null||t.ambito_id===f.ambito);
}
const porPlazo=(a:TareaHoy,b:TareaHoy)=>
 (a.plazo_fecha??"").localeCompare(b.plazo_fecha??"")
 ||(a.plazo_hora??"99").localeCompare(b.plazo_hora??"99")
 ||a.titulo.localeCompare(b.titulo,"es-CL")||a.id.localeCompare(b.id);

/**
 * Días de la semana siguiente que un aviso ya pudo anunciar (un pago del lunes avisa el viernes).
 * Hoy los recibe solo para abrir la tarea al tocar el aviso: armarHoy no los lista ni los cuenta.
 */
export function periodoAvisado(hoy:string):Periodo|null{
 const desde=sumarDias(periodoSemana(hoy).hasta,1),hasta=sumarDias(hoy,DIAS_AVISO_PAGO);
 return hasta<desde?null:{desde,hasta};
}

/** Arma «Te toca hoy», «Esta semana» y lo que cuenta el anillo. `yo` es el integrante de la sesión. */
export function armarHoy(tareas:readonly TareaHoy[],hoy:string,yo:string|null,filtro:FiltroHoy=SIN_FILTRO):ListasHoy{
 const periodo=periodoSemana(hoy);
 const vistas=new Set<string>();
 const visibles=tareas.filter(t=>{
  if(vistas.has(t.id))throw new Error("TAREA_DUPLICADA");
  vistas.add(t.id);
  return !t.por_revisar&&pasaFiltro(t,filtro);
 });
 const teToca=visibles.filter(t=>abierta(t)&&yo!==null&&t.ejecutor_id===yo&&t.plazo_fecha!==null&&t.plazo_fecha<=hoy).sort(porPlazo);
 const enTeToca=new Set(teToca.map(t=>t.id));
 const dias=new Map<string,TareaHoy[]>();
 for(let f=hoy;f<=periodo.hasta;f=sumarDias(f,1))dias.set(f,[]);
 for(const t of visibles){
  if(!abierta(t)||enTeToca.has(t.id)||!t.plazo_fecha)continue;
  dias.get(t.plazo_fecha)?.push(t);
 }
 const semana=[...dias].filter(([,l])=>l.length>0).map(([fecha,l])=>({fecha,tareas:l.sort(porPlazo)}));
 const delPeriodo=visibles.filter(t=>t.plazo_fecha!==null&&t.plazo_fecha>=periodo.desde&&t.plazo_fecha<=periodo.hasta);
 return {periodo,teToca,semana,delPeriodo};
}
