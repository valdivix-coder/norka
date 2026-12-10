import {SIN_DATO,calcularAvance,periodoSemana,tramoDe,type Tramo} from "../../core/usecases/avance";
import type {TareaDelPeriodo} from "../../data/avance-supabase";
import {colorPersona} from "../../core/usecases/personas-reales";
import type {PersonaACargo} from "../../core/domain/familia";
import {avanceHoy as m,recordatorios as mr} from "../../mensajes/es-CL";

export type CifrasEnPantalla={total:number;alDia:number;proximas:number;vencidas:number};
export type PersonaConAvance={id:string;nombre:string;color:string;cifras:CifrasEnPantalla;conTareas:boolean};
export type TareaContada={id:string;titulo:string;tramo:Tramo;cuando:string};
export type GrupoContado={id:string;nombre:string;tareas:TareaContada[]};
export type AvanceEnPantalla={familia:CifrasEnPantalla;personas:PersonaConAvance[];grupos:GrupoContado[]};
type PersonaVisible=Pick<PersonaACargo,"id"|"nombre"|"tipo"|"color">;

const dia=new Intl.DateTimeFormat("es-CL",{timeZone:"UTC",weekday:"long",day:"numeric"});
const cuando=(t:TareaDelPeriodo)=>{
 const [a,mes,d]=t.plazo_fecha.split("-").map(Number);
 const f=dia.format(new Date(Date.UTC(a,mes-1,d)));
 return t.plazo_hora?mr.plazoConHora(f,t.plazo_hora.slice(0,5)):f;
};
const cifras=(c?:{total:number;alDia:number;proximas:number;vencidas:number}):CifrasEnPantalla=>
 c?{total:c.total,alDia:c.alDia,proximas:c.proximas,vencidas:c.vencidas}:{total:0,alDia:0,proximas:0,vencidas:0};

/** Arma, en el servidor, lo que Hoy muestra del avance semanal. Cada número tiene su lista de tareas. */
export function presentarAvance(tareas:readonly TareaDelPeriodo[],hoy:string,personas:readonly PersonaVisible[]):AvanceEnPantalla{
 return armarAvance(tareas,hoy,personas.map(p=>({id:p.id,nombre:p.nombre,color:colorPersona(p.color,p.tipo)})));
}
/** 3.5: lo mismo con el color ya resuelto, para recalcular el anillo en el navegador al instante del toque. */
export function armarAvance(tareas:readonly TareaDelPeriodo[],hoy:string,personas:readonly {id:string;nombre:string;color:string}[]):AvanceEnPantalla{
 const periodo=periodoSemana(hoy);
 const a=calcularAvance(tareas,periodo,hoy);
 const conocidas=new Set(personas.map(p=>p.id));
 const grupos=new Map<string,GrupoContado>();
 for(const p of personas)grupos.set(p.id,{id:p.id,nombre:p.nombre,tareas:[]});
 grupos.set(SIN_DATO,{id:SIN_DATO,nombre:m.sinPersona,tareas:[]});
 for(const t of tareas){
  const tramo=tramoDe(t,periodo,hoy);
  if(!tramo)continue;
  const g=t.persona_a_cargo_id&&conocidas.has(t.persona_a_cargo_id)?t.persona_a_cargo_id:SIN_DATO;
  grupos.get(g)!.tareas.push({id:t.id,titulo:t.titulo,tramo,cuando:cuando(t)});
 }
 return {
  familia:cifras(a.familia),
  personas:personas.map(p=>{const c=a.porPersona.get(p.id);return {id:p.id,nombre:p.nombre,color:p.color,cifras:cifras(c),conTareas:!!c};}),
  grupos:[...grupos.values()].filter(g=>g.tareas.length>0),
 };
}
