import type {DatosAnticipacion,FechaClave,Guardada,Sugerencia} from "./anticipacion";
import {sumarDias} from "./recurrencia";

// 5.4 · De una sugerencia a lo que se lee y a las tareas del plan (§6.9). Función pura: el servidor la usa para mostrar y para guardar.
export type PasoGuion={id:string;titulo:string;diasAntes:number;ambitoId:string;minutos:number|null;soloColegio:boolean};
export type LecturaAnticipacion=Omit<DatosAnticipacion,"fechas"|"guiones"|"personas"|"integrantes">&{yo:string;
 fechas:readonly (FechaClave&{titulo:string|null;revision:number})[];guiones:readonly {id:string;aparece:number;pasos:readonly PasoGuion[]}[];
 personas:readonly {id:string;nombre:string;hogar:boolean;cumpleDia:number|null;cumpleMes:number|null;vaAlColegio:boolean}[];
 integrantes:readonly {id:string;nombre:string;cumpleDia:number|null;cumpleMes:number|null}[];guardadas:readonly Guardada[]};
export type PasoPlan={id:string;titulo:string;plazo:string;ambitoId:string;minutos:number|null};

const MESES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
export const diaMes=(f:string)=>`${Number(f.slice(8))} de ${MESES[Number(f.slice(5,7))-1]}`;
/** Con su artículo. Nunca supone quién es madre o padre. */
const COMO:Readonly<Record<string,readonly [string,string]>>={ano_nuevo:["Se viene","Año Nuevo"],pascua:["Se viene","la Pascua de Resurrección"],
 dia_de_la_madre:["Se viene","el Día de la Madre"],dia_del_padre:["Se viene","el Día del Padre"],dia_del_nino:["Se viene","el Día del Niño"],
 fiestas_patrias:["Se vienen","las Fiestas Patrias"],halloween:["Se viene","Halloween"],navidad:["Se viene","Navidad"],
 inicio_de_clases:["Se viene","el inicio de clases"],vacaciones_de_invierno:["Se vienen","las vacaciones de invierno"],vacaciones_de_verano:["Se vienen","las vacaciones de verano"]};
const PREGUNTA:Readonly<Record<string,string>>={inicio_de_clases:"¿Qué día entran a clases?",vacaciones_de_invierno:"¿Qué días son las vacaciones de invierno?",
 vacaciones_de_verano:"¿Qué día salen de vacaciones de verano?"};

/** `titulo` nombra el plan; `texto` y `motivo` son los de §6.9. Nulo si la persona o la fecha ya no están. */
export function textosSugerencia(s:Sugerencia,d:LecturaAnticipacion):{titulo:string;texto:string;motivo:string}|null{
 const f=d.fechas.find(x=>x.id===s.objetoId);
 if(!f)return null;
 if(s.objetoTipo==="pregunta_fecha"){
  const texto=f.clave?PREGUNTA[f.clave]:undefined;
  return texto&&f.titulo?{titulo:f.titulo,texto,motivo:"Porque la fecha cambia cada año"}:null;
 }
 if(!s.fecha)return null;
 const cuando=diaMes(s.fecha);
 if(f.tipo==="cumpleanos"){
  const nombre=(d.personas.find(p=>p.id===f.personaId)??d.integrantes.find(i=>i.id===f.integranteId))?.nombre;
  return nombre?{titulo:`Cumpleaños de ${nombre}`,texto:`Se viene el cumpleaños de ${nombre} (${cuando}). Tengo el plan listo.`,motivo:`Porque el cumpleaños de ${nombre} es el ${cuando}`}:null;
 }
 if(!f.titulo)return null;
 const [verbo,nombre]=(f.clave?COMO[f.clave]:undefined)??["Se viene",f.titulo];
 return {titulo:f.titulo,texto:`${verbo} ${nombre} (${cuando}). Tengo el plan listo.`,motivo:`Porque la fecha es el ${cuando}`};
}

/** Plazo = fecha clave menos sus días antes; si ya pasó, mañana. */
export function pasosDelPlan(s:Sugerencia,d:LecturaAnticipacion,hoy:string):PasoPlan[]{
 const guion=d.guiones.find(g=>g.id===d.fechas.find(f=>f.id===s.objetoId)?.guionId),fecha=s.fecha,colegio=d.personas.some(p=>p.vaAlColegio);
 if(s.objetoTipo!=="fecha_clave"||!guion||!fecha)return [];
 return guion.pasos.filter(p=>!p.soloColegio||colegio).map(p=>{
  const plazo=sumarDias(fecha,-p.diasAntes);
  return {id:p.id,titulo:p.titulo,plazo:plazo<hoy?sumarDias(hoy,1):plazo,ambitoId:p.ambitoId,minutos:p.minutos};
 });
}

/** Lo que se guarda al aceptar: solo los pasos elegidos. Nulo si no queda ninguno o falta la persona a cargo. */
export function armarPlan(s:Sugerencia,d:LecturaAnticipacion,hoy:string,elegidos:readonly string[]):{personaId:string;ambitoId:string;tareas:PasoPlan[]}|null{
 const tareas=pasosDelPlan(s,d,hoy).filter(p=>elegidos.includes(p.id)),f=d.fechas.find(x=>x.id===s.objetoId);
 const persona=d.personas.find(p=>f?.personaId?p.id===f.personaId:p.hogar);
 if(!tareas.length||!persona)return null;
 // El plan queda en el ámbito de la mayoría de sus pasos; cada tarea conserva el suyo.
 const veces=new Map<string,number>();
 for(const t of tareas)veces.set(t.ambitoId,(veces.get(t.ambitoId)??0)+1);
 return {personaId:persona.id,ambitoId:[...veces].reduce((a,b)=>b[1]>a[1]?b:a)[0],tareas};
}
