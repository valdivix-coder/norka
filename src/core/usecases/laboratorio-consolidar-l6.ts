// L6: consolidación de casos adjudicados, ya revelados por custodio.
// No abre reserva ni hace adjudicación automática. No evaluables conservan denominador.
import { compararFidelidad, CAMPOS_SEMANTICOS, type AccionSemantica, type Pareja } from "./laboratorio-fidelidad-semantica";
type Caso = {id:string;estrato:string} & ({estado:"no_evaluable"}|{estado:"evaluado";referencia:readonly AccionSemantica[];base:readonly AccionSemantica[];candidata:readonly AccionSemantica[];parejasBase:readonly Pareja[];parejasCandidata:readonly Pareja[]});
const grupo=()=>({total:0,evaluados:0,noEvaluables:0,baseFiel:0,candidataFiel:0,mejoras:0,regresiones:0,regresionesParciales:0,alertasCriticas:0,baseOmitidas:0,candidataOmitidas:0,baseExtras:0,candidataExtras:0});
export function consolidarContrasteL6(casos:readonly Caso[]){
 if(!Array.isArray(casos)||casos.length===0)throw new Error("CONTRASTE_VACIO");
 const ids=new Set<string>(),total=grupo(),estratos=new Map<string,ReturnType<typeof grupo>>();
 const campos=Object.fromEntries([...CAMPOS_SEMANTICOS,"pendiente"].map(k=>[k,{base:{correctos:0,total:0},candidata:{correctos:0,total:0}}])) as Record<string,{base:{correctos:number;total:number};candidata:{correctos:number;total:number}}>;
 for(const c of casos){
  if(!c||typeof c.id!=="string"||!/^L6-[A-Z0-9]{8,32}$/.test(c.id)||ids.has(c.id)||typeof c.estrato!=="string"||!c.estrato.trim()||!["no_evaluable","evaluado"].includes(c.estado))throw new Error("CASO_INVALIDO");
  ids.add(c.id);
  const e=estratos.get(c.estrato)??grupo();estratos.set(c.estrato,e);
  total.total++;e.total++;
  if(c.estado==="no_evaluable"){total.noEvaluables++;e.noEvaluables++;continue;}
  const r=compararFidelidad(c.referencia,c.base,c.candidata,c.parejasBase,c.parejasCandidata);
  for(const g of [total,e]){
   g.evaluados++;g.baseFiel+=Number(r.base.fiel);g.candidataFiel+=Number(r.candidata.fiel);g.mejoras+=Number(r.mejora);g.regresiones+=Number(r.regresion);g.regresionesParciales+=Number(r.regresionParcial);g.alertasCriticas+=Number(r.alertaCritica);g.baseOmitidas+=r.base.omitidas.length;g.candidataOmitidas+=r.candidata.omitidas.length;g.baseExtras+=r.base.extras.length;g.candidataExtras+=r.candidata.extras.length;
  }
  for(const k of [...CAMPOS_SEMANTICOS,"pendiente"] as const){
   for(const brazo of ["base","candidata"] as const){
    campos[k][brazo].correctos+=r[brazo].porCampo[k].correctos;
    campos[k][brazo].total+=r[brazo].porCampo[k].total;
   }
  }
 }
 // Los campos se miden en acciones emparejadas; las omisiones/extras se reportan aparte.
 return {total,estratos:Array.from(estratos,([estrato,datos])=>({estrato,...datos})),campos};
}
