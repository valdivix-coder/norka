import type {Participacion} from "../domain/integrante";
import {fechaFamilia,sumarDias} from "./recurrencia";

// 4.4 · Carga del reparto (§7.1). Mide tiempo, nunca dinero. Núcleo puro: recibe la fecha, no la consulta.
// Se suma en décimas de minuto enteras: el 30 % de un entero de minutos siempre es exacto ahí.
export type IntegranteCarga={id:string;participacion:Participacion;objetivo:number|null};
/** `titularId` es el titular actual de la responsabilidad de la tarea; nulo si es suelta o no tiene titular. */
export type TareaCarga={estado:string;minutos:number|null;cerradaPor:string|null;cerradaEn:string|null;titularId:string|null};
export type CargaIntegrante={id:string;ejecucion:number;titularidad:number;total:number};
export type CargaCorresponsable=CargaIntegrante&{objetivo:number|null;proporcion:number|null;diferencia:number|null;enTolerancia:boolean|null};
export type CargaFamilia={desde:string;hasta:string;corresponsables:CargaCorresponsable[];apoyos:CargaIntegrante[];aporteApoyos:number};

export const TOLERANCIA_PUNTOS=10;
const SEMANAS_COMPLETAS=4,MINIMO_TITULAR=50;

/** Las últimas 4 semanas completas (lunes a domingo) más la semana en curso. */
export function ventanaCarga(hoy:string):{desde:string;hasta:string}{
 const lunes=sumarDias(hoy,-((new Date(hoy+"T12:00:00Z").getUTCDay()+6)%7));
 return {desde:sumarDias(lunes,-7*SEMANAS_COMPLETAS),hasta:hoy};
}

/** Porcentajes enteros que siempre suman 100. Los puntos que sobran van a los restos mayores; en empate, al primero. */
export function repartirCien(valores:readonly number[]):number[]|null{
 const suma=valores.reduce((a,b)=>a+b,0);
 if(suma<=0)return null;
 const base=valores.map(v=>Math.floor(v*100/suma)),resto=valores.map(v=>v*100%suma);
 const orden=valores.map((_,i)=>i).sort((a,b)=>resto[b]-resto[a]||a-b);
 for(let i=0,faltan=100-base.reduce((a,b)=>a+b,0);i<faltan;i++)base[orden[i]]++;
 return base;
}

export function calcularCarga(integrantes:readonly IntegranteCarga[],tareas:readonly TareaCarga[],hoy:string):CargaFamilia{
 const ventana=ventanaCarga(hoy),suma=new Map(integrantes.map(i=>[i.id,{ejecucion:0,titularidad:0}]));
 for(const t of tareas){
  if(t.estado!=="hecha"||!t.cerradaEn)continue;
  const dia=fechaFamilia(Date.parse(t.cerradaEn));
  if(dia<ventana.desde||dia>ventana.hasta)continue;
  const minutos=t.minutos??0,ejecuta=t.cerradaPor?suma.get(t.cerradaPor):undefined,titular=t.titularId?suma.get(t.titularId):undefined;
  if(ejecuta)ejecuta.ejecucion+=minutos*10;
  if(titular)titular.titularidad+=Math.max(MINIMO_TITULAR,minutos*3);
 }
 const decimas=(id:string)=>{const s=suma.get(id)!;return s.ejecucion+s.titularidad;};
 const persona=(id:string):CargaIntegrante=>{const s=suma.get(id)!;return {id,ejecucion:s.ejecucion/10,titularidad:s.titularidad/10,total:decimas(id)/10};};
 const cor=integrantes.filter(i=>i.participacion==="corresponsable"),apo=integrantes.filter(i=>i.participacion==="apoyo");
 // Con un solo corresponsable no hay proporción: se muestra su total en horas.
 const partes=cor.length>1?repartirCien(cor.map(i=>decimas(i.id))):null;
 return {...ventana,
  corresponsables:cor.map((i,n)=>{
   const proporcion=partes?.[n]??null,diferencia=proporcion===null||i.objetivo===null?null:proporcion-i.objetivo;
   return {...persona(i.id),objetivo:i.objetivo,proporcion,diferencia,enTolerancia:diferencia===null?null:Math.abs(diferencia)<=TOLERANCIA_PUNTOS};
  }),
  apoyos:apo.map(i=>persona(i.id)),aporteApoyos:apo.reduce((a,i)=>a+decimas(i.id),0)/10};
}

/** Titular que la app deja marcado: quien está más por debajo de su objetivo. En empate, `yo`. Sin datos no hay sugerencia. */
export function titularSugerido(c:Pick<CargaFamilia,"corresponsables">,yo?:string):string|null{
 if(c.corresponsables.length===1)return c.corresponsables[0].id;
 let mejor:CargaCorresponsable|null=null;
 for(const p of c.corresponsables)if(p.diferencia!==null&&(mejor===null||p.diferencia<mejor.diferencia!||(p.diferencia===mejor.diferencia&&p.id===yo)))mejor=p;
 return mejor?.id??null;
}

/** §7.1 · Al activar una plantilla: a quién marcar. Solo para corresponsables y solo si alguien está bajo su objetivo. */
export function titularQueAcerca(c:Pick<CargaFamilia,"corresponsables">,yo:string):string|null{
 if(c.corresponsables.length<2||!c.corresponsables.some(p=>p.id===yo))return null;
 const id=titularSugerido(c,yo);
 return c.corresponsables.some(p=>p.id===id&&p.diferencia!<0)?id:null;
}
