// E1: solo expectativas ya adjudicadas; no define alertas ni cambia el evaluador histórico.
import {readFileSync} from "node:fs";
import {esperados} from "./evaluador-r2";
import {RUTA_R2,hashR2,type ControlesR2,type Contexto} from "./preparar-r2";
export type EsperadoE1=ReturnType<typeof esperados>["elementos"][number]&{tituloNormativo?:boolean;titulosCondicionales?:string[]};
type Overlay={estado:string;anclas:{id:string;titulo:string;clase:string;personaRequerida:string;baseRequerida:string}[]};
const P=RUTA_R2+"preparacion-ejecutor/";
const rutas=()=>JSON.parse(readFileSync(P+"RUTAS-E1-v3.json","utf8")) as {estado:string;plan:string;overlayAdjudicado:string;controlesVersionados:string;adjudicacion:string};
function sellado<T>(ruta:string,huella:string):T{
 const b=readFileSync(ruta);if(hashR2(b)!==huella)throw Error("E1_HUELLA_INVALIDA:"+ruta);
 return JSON.parse(b.toString("utf8")) as T;
}
export function cargarE1(){
 const r=rutas();if(r.estado!=="adjudicado")throw Error("E1_NO_ADJUDICADO");
 const plan=JSON.parse(readFileSync(r.plan,"utf8")) as {fuentesE1:Record<string,string>};
 const controles=sellado<ControlesR2&{estado:string}>(r.controlesVersionados,plan.fuentesE1[r.controlesVersionados]);
 const overlay=sellado<Overlay>(r.overlayAdjudicado,plan.fuentesE1[r.overlayAdjudicado]);
 sellado<unknown>(r.adjudicacion,plan.fuentesE1[r.adjudicacion]);
 if(controles.estado!=="adjudicado"||overlay.estado!=="adjudicado"||controles.familias.length!==20||overlay.anclas.length!==21)throw Error("E1_PAQUETE_INVALIDO");
 return {controles,overlay};
}
export function esperadosE1(fuente:"R1"|"F14"|"MF",id:string,lado:"a"|"b"|null):{contexto:Contexto;texto:string;elementos:EsperadoE1[]}{
 const {controles,overlay}=cargarE1();
 if(fuente==="R1"){
  const e=esperados(fuente,id,lado);
  return {...e,elementos:e.elementos.map(q=>{
   const a=overlay.anclas.filter(x=>x.id===id);
   if(a.some(x=>x.personaRequerida!==q.persona||x.baseRequerida!==q.base||x.clase!=="fiel_en_alcance_focal"))throw Error("E1_OVERLAY_INCOMPATIBLE");
   return {...q,titulos:[...q.titulos,...a.map(x=>({titulo:x.titulo,clase:x.clase}))],titulosCondicionales:a.map(x=>x.titulo)};
  })};
 }
 if(fuente==="MF"&&lado){
  const f=controles.familias.find(x=>x.id===id);
  if(!f)throw Error("E1_CONTROL_DESCONOCIDO");
  const l=f[lado],personas=Array.isArray(l.persona)?l.persona:[l.persona],bases=Array.isArray(l.base)?l.base:[l.base];
  return {contexto:controles.contexto,texto:l.texto,elementos:personas.map((persona,i)=>{
   const titulos=personas.length===1?l.titulosAncla:l.titulosAncla.slice(i,i+1);
   return {persona,base:bases[i],baseNormativa:true,tituloNormativo:l.titulosAncla.length>0,propuesta:l.tipo==="propuesta",
    titulos:[...titulos.map(titulo=>({titulo,clase:"fiel_en_alcance_focal"})),...f.negativos.filter(n=>n.lado===lado&&n.titulo&&(n.indice??0)===i).map(n=>({titulo:n.titulo!,clase:n.clase}))],
    titulosCondicionales:id==="MF02"&&lado==="b"?titulos.slice(1):[]};
  })};
 }
 throw Error("F14_USA_PROTOCOLO_HISTORICO");
}
