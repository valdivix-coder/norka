// 5.9 · Más de una casa (§6.18). Núcleo puro: la fecha entra como texto. Nada aquí cuenta noches ni compara casas o personas.
import {sumarDias} from "./recurrencia";
export const MAXIMO_CASAS=4,LARGO_CASA=24;
export const MOTIVOS_NOCHE=["viaje","vacaciones","celebracion"] as const;
export type MotivoNoche=typeof MOTIVOS_NOCHE[number];
export type Casa={id:string;nombre:string;orden:number;revision:number};
/** Noches desde el lunes: 7 o 14 casas que se repiten. Vacía: «Lo anoto cada vez». */
export type Estadia={inicio:string;noches:readonly string[]};
export type CambioNoche={id:string;desde:string;hasta:string;casaId:string;motivo:MotivoNoche|null};
export type PersonaACargoCasas={estadia:Estadia|null;/** Del más nuevo al más antiguo. */cambios:readonly CambioNoche[]};
export type LecturaCasas={yo:string;puede:boolean;casas:readonly Casa[];integrantes:readonly {id:string;nombre:string;casaId:string|null}[];
 personas:readonly {id:string;nombre:string;tipo:string}[];estadias:readonly (Estadia&{personaId:string;revision:number})[];cambios:readonly (CambioNoche&{personaId:string})[]};

const dias=(a:string,b:string)=>Math.round((Date.parse(b+"T12:00:00Z")-Date.parse(a+"T12:00:00Z"))/864e5);
export const lunesDe=(fecha:string):string=>sumarDias(fecha,-((new Date(fecha+"T12:00:00Z").getUTCDay()+6)%7));

/** Dónde duerme esa noche: primero los cambios de un día, después el patrón. Nulo si no está anotado. */
export function casaDe(p:PersonaACargoCasas,fecha:string):string|null{
 const cambio=p.cambios.find(c=>c.desde<=fecha&&fecha<=c.hasta);
 if(cambio)return cambio.casaId;
 const n=p.estadia?.noches.length;
 if(!p.estadia||!n)return null;
 return p.estadia.noches[((dias(p.estadia.inicio,fecha)%n)+n)%n];
}

export type FormaEstadia={tipo:"siempre";casaId:string}|{tipo:"semanas";esta:string;proxima:string}|{tipo:"dias"}|{tipo:"cada_vez"};
/** Con qué opción se escribió, para mostrarla marcada. Las semanas se dicen desde la actual. */
export function formaEstadia(e:Estadia|null,hoy:string):FormaEstadia|null{
 if(!e)return null;
 if(!e.noches.length)return {tipo:"cada_vez"};
 const igual=(l:readonly string[])=>l.every(x=>x===l[0]);
 if(igual(e.noches))return {tipo:"siempre",casaId:e.noches[0]};
 if(e.noches.length===14&&igual(e.noches.slice(0,7))&&igual(e.noches.slice(7))){
  const p={estadia:e,cambios:[]},lunes=lunesDe(hoy);
  return {tipo:"semanas",esta:casaDe(p,lunes)!,proxima:casaDe(p,sumarDias(lunes,7))!};
 }
 return {tipo:"dias"};
}
export const nochesSemanas=(esta:string,proxima:string):string[]=>[...Array<string>(7).fill(esta),...Array<string>(7).fill(proxima)];

export type DiaEstadia={fecha:string;casaId:string|null;/** El cambio que manda ese día, para poder quitarlo. */cambioId:string|null};
export type PersonaEnCasas={id:string;nombre:string;estadia:(Estadia&{revision:number})|null;dias:DiaEstadia[];hoyEn:string|null;/** Solo si anoche dormía en otra. */cambiaHoy:boolean};
export type CasasEnPantalla={hoy:string;cuentaId:string;puede:boolean;casas:Casa[];integrantes:{id:string;nombre:string;casaId:string|null}[];personas:PersonaEnCasas[]};
/** Con una sola casa no viaja ninguna estadía: no hay nada que mostrar. */
export function presentarCasas(l:LecturaCasas,hoy:string,cuentaId:string):CasasEnPantalla{
 const base={hoy,cuentaId,puede:l.puede,casas:[...l.casas].sort((a,b)=>a.orden-b.orden),integrantes:l.integrantes.map(({id,nombre,casaId})=>({id,nombre,casaId}))};
 if(l.casas.length<2)return {...base,personas:[]};
 const lunes=lunesDe(hoy);
 return {...base,personas:l.personas.filter(p=>p.tipo!=="hogar").map(({id,nombre})=>{
  const e=l.estadias.find(x=>x.personaId===id),p={estadia:e??null,cambios:l.cambios.filter(c=>c.personaId===id)},hoyEn=casaDe(p,hoy),ayer=casaDe(p,sumarDias(hoy,-1));
  return {id,nombre,estadia:e?{inicio:e.inicio,noches:[...e.noches],revision:e.revision}:null,hoyEn,cambiaHoy:hoyEn!==null&&ayer!==null&&ayer!==hoyEn,
   dias:Array.from({length:14},(_,i)=>{const fecha=sumarDias(lunes,i);return {fecha,casaId:casaDe(p,fecha),cambioId:p.cambios.find(c=>c.desde<=fecha&&fecha<=c.hasta)?.id??null};})};
 })};
}
export type PastillaHoy={id:string;nombre:string;casa:string;orden:number;cambiaHoy:boolean};
export const casasDeHoy=(d:CasasEnPantalla):PastillaHoy[]=>d.personas.flatMap(p=>{
 const c=d.casas.find(x=>x.id===p.hoyEn);return c?[{id:p.id,nombre:p.nombre,casa:c.nombre,orden:c.orden,cambiaHoy:p.cambiaHoy}]:[];
});
/** «Casa de Ana» por cada integrante que aún no tiene la suya. */
export const nombresSugeridos=(d:CasasEnPantalla,nombrar:(n:string)=>string):string[]=>{
 const usados=new Set(d.casas.map(c=>c.nombre.toLocaleLowerCase("es-CL")));
 return [...new Set(d.integrantes.map(i=>nombrar(i.nombre)))].filter(n=>n.length<=LARGO_CASA&&!usados.has(n.toLocaleLowerCase("es-CL")));
};
