import {fechaEnAnio} from "./anticipacion";
import type {LecturaAnticipacion} from "./plan-anticipacion";

// 5.5 · La pantalla «Fechas clave» (§6.9 y §6.11). Función pura: arma lo que se ve a partir de lo guardado.
export type GrupoFecha="cumpleanos"|"celebracion"|"colegio"|"propia";
export type PasoFecha={id:string;titulo:string;diasAntes:number;ambitoId:string};
export type FilaFecha={id:string;grupo:GrupoFecha;titulo:string;revision:number;activa:boolean;
 /** La próxima, desde hoy. Nula si falta o si ya pasó y no se repite. */
 fecha:string|null;fin:string|null;seRepite:boolean;conFin:boolean;
 persona:{id:string;integrante:boolean}|null;
 plan:{id:string;revision:number;avisa:number;pasos:PasoFecha[];
  /** Otras fechas que usan estas mismas tareas: cambiarlas aquí las cambia allá. */
  compartido:string[]}|null};
export type LecturaFechas={anticipacion:LecturaAnticipacion;guiones:readonly {id:string;nombre:string;revision:number}[];
 finales:readonly {id:string;fin:string}[];ambitos:readonly {id:string;nombre:string;archivado:boolean}[]};

const GRUPO={cumpleanos:"cumpleanos",celebracion:"celebracion",periodo_escolar:"colegio",propia:"propia"} as const;

export function filasDeFechas(l:LecturaFechas,hoy:string,tituloCumple:(nombre:string)=>string):FilaFecha[]{
 const d=l.anticipacion,colegio=d.personas.some(p=>p.vaAlColegio),anio=Number(hoy.slice(0,4));
 const revision=new Map(l.guiones.map(g=>[g.id,g.revision])),fin=new Map(l.finales.map(f=>[f.id,f.fin]));
 const filas=d.fechas.flatMap((f):FilaFecha[]=>{
  const quien=f.personaId?d.personas.find(p=>p.id===f.personaId):f.integranteId?d.integrantes.find(i=>i.id===f.integranteId):undefined;
  const titulo=f.tipo==="cumpleanos"?quien&&tituloCumple(quien.nombre):f.titulo;
  // Sin persona vigente no hay cumpleaños; sin nadie en el colegio no hay fechas de colegio.
  if(!titulo||(f.tipo==="periodo_escolar"&&!colegio))return [];
  const fecha=[anio,anio+1].map(a=>fechaEnAnio(f,quien,a)).find(x=>x&&x>=hoy)??null,g=d.guiones.find(x=>x.id===f.guionId);
  return [{id:f.id,grupo:GRUPO[f.tipo],titulo,revision:f.revision,activa:f.activa,fecha,fin:fecha?fin.get(f.id)??null:null,seRepite:f.regla?.tipo!=="ingresada",conFin:f.clave==="vacaciones_de_invierno",
   persona:f.personaId?{id:f.personaId,integrante:false}:f.integranteId?{id:f.integranteId,integrante:true}:null,
   plan:g?{id:g.id,revision:revision.get(g.id)??0,avisa:g.aparece,pasos:g.pasos.map(({id,titulo,diasAntes,ambitoId})=>({id,titulo,diasAntes,ambitoId})),compartido:[]}:null}];
 });
 for(const x of filas)if(x.plan)x.plan.compartido=filas.filter(y=>y.id!==x.id&&y.plan?.id===x.plan!.id).map(y=>y.titulo);
 return filas.sort((a,b)=>(a.fecha??"9999").localeCompare(b.fecha??"9999")||a.titulo.localeCompare(b.titulo,"es-CL"));
}
