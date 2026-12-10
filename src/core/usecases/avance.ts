// Fórmula única de avance (prompt maestro §6.8). Núcleo puro: sin red, sin reloj y sin alias.
import {sumarDias} from "./recurrencia";

export type EstadoTarea="pendiente"|"hecha"|"pospuesta"|"descartada";
export type TareaAvance={
 id:string;estado:EstadoTarea;plazo_fecha:string|null;por_revisar:boolean;
 persona_a_cargo_id:string|null;ambito_id:string|null;ejecutor_id:string|null;
};
export type Periodo={desde:string;hasta:string};
/** Clasificación de una tarea del período. «mas_adelante» solo aparece en el período mensual. */
export type Tramo="al_dia"|"proxima"|"vencida"|"mas_adelante";
export type Cifras={total:number;alDia:number;proximas:number;vencidas:number;masAdelante:number;tareas:string[]};
/** Clave para las tareas sin persona a cargo o sin ámbito: así la suma cuadra siempre. */
export const SIN_DATO="sin_dato";
export const DIAS_PROXIMAS=7;

const FECHA=/^\d{4}-\d{2}-\d{2}$/;
function fechaValida(f:string){
 if(!FECHA.test(f))return false;
 const d=new Date(f+"T00:00:00Z");
 return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===f;
}
function exigirFecha(f:string){if(!fechaValida(f))throw new Error("FECHA_INVALIDA");}
// 1 = lunes … 7 = domingo.
function diaIso(f:string){const w=new Date(f+"T00:00:00Z").getUTCDay();return w===0?7:w;}

/** Semana en curso, de lunes a domingo, que contiene `hoy` (fecha civil de la familia). */
export function periodoSemana(hoy:string):Periodo{
 exigirFecha(hoy);
 const desde=sumarDias(hoy,1-diaIso(hoy));
 return {desde,hasta:sumarDias(desde,6)};
}
/** Mes en curso que contiene `hoy`. */
export function periodoMes(hoy:string):Periodo{
 exigirFecha(hoy);
 const a=Number(hoy.slice(0,4)),m=Number(hoy.slice(5,7));
 const ultimo=new Date(Date.UTC(a,m,0)).getUTCDate();
 return {desde:hoy.slice(0,8)+"01",hasta:hoy.slice(0,8)+String(ultimo).padStart(2,"0")};
}

/** null si la tarea no entra en el período; si entra, su tramo. */
export function tramoDe(t:TareaAvance,periodo:Periodo,hoy:string):Tramo|null{
 if(t.estado==="descartada"||t.por_revisar||!t.plazo_fecha)return null;
 if(t.plazo_fecha<periodo.desde||t.plazo_fecha>periodo.hasta)return null;
 if(t.estado==="hecha")return "al_dia";
 if(t.plazo_fecha<hoy)return "vencida";
 return t.plazo_fecha<=sumarDias(hoy,DIAS_PROXIMAS)?"proxima":"mas_adelante";
}

const vacias=():Cifras=>({total:0,alDia:0,proximas:0,vencidas:0,masAdelante:0,tareas:[]});
function sumar(c:Cifras,id:string,tramo:Tramo){
 c.total++;c.tareas.push(id);
 if(tramo==="al_dia")c.alDia++;else if(tramo==="proxima")c.proximas++;else if(tramo==="vencida")c.vencidas++;else c.masAdelante++;
}
function en<K>(mapa:Map<K,Cifras>,k:K){let c=mapa.get(k);if(!c){c=vacias();mapa.set(k,c);}return c;}

export type Avance={
 periodo:Periodo;
 familia:Cifras;
 /** Persona a cargo (o SIN_DATO). */
 porPersona:Map<string,Cifras>;
 /** Persona a cargo → ámbito (o SIN_DATO). */
 porPersonaAmbito:Map<string,Map<string,Cifras>>;
 /** Ámbito de toda la familia (o SIN_DATO). */
 porAmbito:Map<string,Cifras>;
 /** Integrante ejecutor. Las tareas sin ejecutor no cuentan en este nivel. */
 porIntegrante:Map<string,Cifras>;
};

/** Calcula los 5 niveles de §6.8 en una sola pasada. */
export function calcularAvance(tareas:readonly TareaAvance[],periodo:Periodo,hoy:string):Avance{
 exigirFecha(hoy);exigirFecha(periodo.desde);exigirFecha(periodo.hasta);
 if(periodo.desde>periodo.hasta)throw new Error("PERIODO_INVALIDO");
 const r:Avance={periodo,familia:vacias(),porPersona:new Map(),porPersonaAmbito:new Map(),porAmbito:new Map(),porIntegrante:new Map()};
 const vistos=new Set<string>();
 for(const t of tareas){
  if(vistos.has(t.id))throw new Error("TAREA_DUPLICADA");
  vistos.add(t.id);
  if(t.plazo_fecha!==null&&!fechaValida(t.plazo_fecha))throw new Error("FECHA_INVALIDA");
  const tramo=tramoDe(t,periodo,hoy);
  if(!tramo)continue;
  const persona=t.persona_a_cargo_id??SIN_DATO,ambito=t.ambito_id??SIN_DATO;
  sumar(r.familia,t.id,tramo);
  sumar(en(r.porPersona,persona),t.id,tramo);
  let ambitos=r.porPersonaAmbito.get(persona);
  if(!ambitos){ambitos=new Map();r.porPersonaAmbito.set(persona,ambitos);}
  sumar(en(ambitos,ambito),t.id,tramo);
  sumar(en(r.porAmbito,ambito),t.id,tramo);
  if(t.ejecutor_id)sumar(en(r.porIntegrante,t.ejecutor_id),t.id,tramo);
 }
 return r;
}

/** Porcentaje entero redondeado, o null cuando no hay tareas («Sin plazos esta semana», nunca 0 % ni 100 %). */
export function porcentaje(c:Pick<Cifras,"total"|"alDia">):number|null{
 return c.total===0?null:Math.round((c.alDia*100)/c.total);
}
