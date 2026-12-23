import {calcularCarga,titularSugerido,ventanaCarga,type CargaFamilia,type IntegranteCarga,type TareaCarga} from "./carga";
import {fechaFamilia} from "./recurrencia";

// 4.5 · Lo que muestra Equilibrio (§7.2). Describe el reparto: no ordena a las personas ni las compara.
export type TareaEquilibrio=TareaCarga&{ambitoId:string|null;personaId:string|null};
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
