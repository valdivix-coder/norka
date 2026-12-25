import {TOLERANCIA_PUNTOS,calcularCarga,titularSugerido,ventanaCarga,type CargaFamilia,type IntegranteCarga,type TareaCarga} from "./carga";
import {fechaFamilia} from "./recurrencia";

// 4.5 · Lo que muestra Equilibrio (§7.2). Describe el reparto: no ordena a las personas ni las compara.
export type TareaEquilibrio=TareaCarga&{ambitoId:string|null;personaId:string|null;responsabilidadId?:string|null};
export type Parte={id:string;proporcion:number};
/** Un ámbito o una persona a cargo. `partes` es nulo con un solo corresponsable. `id` nulo: sin ámbito o sin persona. */
export type Desglose={id:string|null;minutos:number;partes:Parte[]|null};
export type Equilibrio={
 corresponsables:{id:string;minutos:number;proporcion:number|null}[];
 /** Porcentajes acordados, en el mismo orden. Nulo si no están completos o no suman 100. */
 acordado:number[]|null;
 dentro:boolean|null;
 apoyos:{id:string;minutos:number}[];aporteApoyos:number;
 ambitos:Desglose[];personas:Desglose[];
 /** Tareas hechas en la ventana que no tienen tiempo estimado. */
 sinEstimar:number;
 sugerido:string|null;
};

const minutosDe=(c:CargaFamilia)=>c.corresponsables.reduce((a,p)=>a+p.total,0);

/** `orden` es el orden de la familia; lo que no tiene ámbito o persona va al final. */
function desglosar(integrantes:readonly IntegranteCarga[],tareas:readonly TareaEquilibrio[],hoy:string,campo:"ambitoId"|"personaId",orden:readonly string[]):Desglose[]{
 const grupos=new Map<string|null,TareaEquilibrio[]>();
 for(const t of tareas){
  const id=t[campo]&&orden.includes(t[campo])?t[campo]:null;
  grupos.set(id,[...(grupos.get(id)??[]),t]);
 }
 return [...orden,null].flatMap(id=>{
  const propias=grupos.get(id);
  if(!propias)return [];
  const c=calcularCarga(integrantes,propias,hoy),minutos=minutosDe(c);
  if(minutos<=0)return [];
  return [{id,minutos,partes:c.corresponsables.length>1?c.corresponsables.map(p=>({id:p.id,proporcion:p.proporcion!})):null}];
 });
}

export function calcularEquilibrio({integrantes,tareas,ambitos,personas,hoy,yo}:{
 integrantes:readonly IntegranteCarga[];tareas:readonly TareaEquilibrio[];ambitos:readonly string[];personas:readonly string[];hoy:string;yo:string;
}):Equilibrio{
 const c=calcularCarga(integrantes,tareas,hoy),{desde,hasta}=ventanaCarga(hoy);
 const objetivos=c.corresponsables.map(p=>p.objetivo),completos=objetivos.length>1&&objetivos.every(o=>o!==null);
 const acordado=completos&&objetivos.reduce((a,b)=>a+b!,0)===100?objetivos as number[]:null;
 return {
  corresponsables:c.corresponsables.map(p=>({id:p.id,minutos:p.total,proporcion:p.proporcion})),acordado,
  dentro:acordado&&c.corresponsables.every(p=>p.enTolerancia!==null)?c.corresponsables.every(p=>p.enTolerancia):null,
  apoyos:c.apoyos.filter(p=>p.total>0).map(p=>({id:p.id,minutos:p.total})),aporteApoyos:c.aporteApoyos,
  ambitos:desglosar(integrantes,tareas,hoy,"ambitoId",ambitos),personas:desglosar(integrantes,tareas,hoy,"personaId",personas),
  sinEstimar:tareas.filter(t=>{
   if(t.estado!=="hecha"||!t.cerradaEn||t.minutos!==null)return false;
   const dia=fechaFamilia(Date.parse(t.cerradaEn));return dia>=desde&&dia<=hasta;
  }).length,
  sugerido:titularSugerido(c,yo),
 };
}

export type Traspaso={responsabilidadId:string;paraId:string};
/** Lo que debe acercarse, sumando a todas las personas, para que valga la pena decirlo. */
const MEJORA_MINIMA=2;
/** 4.8 · Días en que la app no vuelve a sugerir por su cuenta un traspaso que se declinó. */
export const DIAS_SIN_SUGERIR=60;
/**
 * 4.6 · UNA sola sugerencia (§7.2): el traspaso de titular que más acerca el reparto a lo acordado, y solo fuera del margen.
 * Se vuelve a calcular la misma fórmula con otro titular; lo que cada persona hizo no cambia.
 * Freno (4.8): al aceptar, las repeticiones que vienen también pasan a la otra persona. Si con eso quedara más de 10 puntos
 * sobre lo acordado, no se sugiere: daría vuelta el desequilibrio en vez de acercarlo.
 */
export function sugerirTraspaso({integrantes,tareas,responsabilidades,hoy,excluidos=[]}:{
 integrantes:readonly IntegranteCarga[];tareas:readonly TareaEquilibrio[];responsabilidades:readonly {id:string;titularId:string|null}[];hoy:string;
 /** Traspasos que ya se declinaron hace menos de DIAS_SIN_SUGERIR: no se insiste. */
 excluidos?:readonly Traspaso[];
}):Traspaso|null{
 const actual=calcularCarga(integrantes,tareas,hoy),cor=actual.corresponsables;
 if(cor.length<2||cor.reduce((a,c)=>a+(c.objetivo??NaN),0)!==100||cor.every(c=>c.enTolerancia!==false))return null;
 const distancia=(c:CargaFamilia)=>{const total=minutosDe(c);return total<=0?Infinity:c.corresponsables.reduce((a,p)=>a+Math.abs(p.total*100/total-p.objetivo!),0);};
 const ids=new Set(cor.map(c=>c.id));
 let mejor:Traspaso|null=null,menor=distancia(actual)-MEJORA_MINIMA;
 for(const r of responsabilidades){
  if(!r.titularId||!ids.has(r.titularId)||!tareas.some(t=>t.responsabilidadId===r.id))continue;
  for(const {id} of cor){
   if(id===r.titularId||excluidos.some(x=>x.responsabilidadId===r.id&&x.paraId===id))continue;
   const d=distancia(calcularCarga(integrantes,tareas.map(t=>t.responsabilidadId===r.id?{...t,titularId:id}:t),hoy));
   if(!(d<menor-1e-9||(!mejor&&d<=menor)))continue;
   const siLaHace=calcularCarga(integrantes,tareas.map(t=>t.responsabilidadId!==r.id?t:{...t,titularId:id,cerradaPor:t.cerradaPor===r.titularId?id:t.cerradaPor}),hoy);
   if(siLaHace.corresponsables.some(c=>c.id===id&&c.diferencia!>TOLERANCIA_PUNTOS))continue;
   menor=d;mejor={responsabilidadId:r.id,paraId:id};
  }
 }
 return mejor;
}
