import type {CSSProperties} from "react";
import type {IntegranteEnEquilibrio} from "@/lib/familia/equilibrio-presentacion";
import e from "./equilibrio.module.css";

export const colorDe=(color:string)=>({"--tramo":color}) as CSSProperties;

/** Barra partida (guía 7.8). La usan Equilibrio y «Lo acordado». */
export function Barra({partes,integrantes,acordado,alta=false}:{partes:readonly {id:string;proporcion:number}[];
 integrantes:ReadonlyMap<string,IntegranteEnEquilibrio>;acordado?:readonly number[]|null;alta?:boolean}){
 // La marca separa lo acordado: con dos personas hay una; con tres, dos.
 const marcas=acordado?.slice(0,-1).map((_,i)=>acordado.slice(0,i+1).reduce((a,b)=>a+b,0))??[];
 return <div className={e.barra} data-alta={alta||undefined} aria-hidden="true">
  <div className={e.tramos}>{partes.filter(p=>p.proporcion>0).map(p=><span key={p.id} style={{...colorDe(integrantes.get(p.id)!.color),flexGrow:p.proporcion}}/>)}</div>
  {marcas.map((n,i)=><i key={i} data-acordado={n} style={{left:`${n}%`}}/>)}
 </div>;
}
