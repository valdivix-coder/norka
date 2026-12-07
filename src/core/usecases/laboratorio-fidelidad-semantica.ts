// L6 del laboratorio: comparación offline de etiquetas semánticas adjudicadas.
// No interpreta texto ni usa el proveedor. Las referencias y el emparejamiento
// deben fijarse independientemente; no usar la propuesta corregida como verdad.
export const CAMPOS_SEMANTICOS = ["intencion","objeto","responsable","beneficiario","ambito","fecha","hora","monto","recurrencia","condicion"] as const;
export type CampoSemantico = typeof CAMPOS_SEMANTICOS[number];
export type AccionSemantica = Record<CampoSemantico,string|null> & { pendiente:boolean };
export type Pareja = readonly [referencia:number, candidata:number];
export type Diferencia = { referencia:number; candidata:number; campo:CampoSemantico|"pendiente"; tipo:"omision"|"invencion"|"sustitucion"|"incertidumbre" };
function validarAcciones(xs:readonly AccionSemantica[]) {
 if(!Array.isArray(xs)||xs.length>30)throw new Error("ACCIONES_INVALIDAS");
 for(const x of xs){
  if(!x||typeof x.pendiente!=="boolean")throw new Error("ACCION_INVALIDA");
  for(const campo of CAMPOS_SEMANTICOS){
   const v=x[campo];
   if(v!==null&&(typeof v!=="string"||!v.trim()||v!==v.trim()))throw new Error("ETIQUETA_INVALIDA");
  }
  if(!x.intencion)throw new Error("INTENCION_INVALIDA");
 }
}
export function evaluarFidelidad(referencia:readonly AccionSemantica[],candidata:readonly AccionSemantica[],parejas:readonly Pareja[]){
 validarAcciones(referencia);validarAcciones(candidata);
 const usadosR=new Set<number>(),usadosC=new Set<number>();
 const diferencias:Diferencia[]=[];
 const porCampo=Object.fromEntries([...CAMPOS_SEMANTICOS,"pendiente"].map(c=>[c,{correctos:0,total:0}])) as Record<CampoSemantico|"pendiente",{correctos:number;total:number}>;
 for(const [r,c] of parejas){
  if(!Number.isInteger(r)||!Number.isInteger(c)||r<0||c<0||r>=referencia.length||c>=candidata.length||usadosR.has(r)||usadosC.has(c))throw new Error("EMPAREJAMIENTO_INVALIDO");
  usadosR.add(r);usadosC.add(c);
  const a=referencia[r],b=candidata[c];
  for(const campo of CAMPOS_SEMANTICOS){
   const esperado=a[campo],obtenido=b[campo];
   // Ausencia en ambos brazos no infla la precisión por campo.
   if(esperado===null&&obtenido===null)continue;
   porCampo[campo].total++;
   if(esperado===obtenido)porCampo[campo].correctos++;
   else diferencias.push({referencia:r,candidata:c,campo,tipo:esperado===null?"invencion":obtenido===null?"omision":"sustitucion"});
  }
  porCampo.pendiente.total++;
  if(a.pendiente===b.pendiente)porCampo.pendiente.correctos++;
  else diferencias.push({referencia:r,candidata:c,campo:"pendiente",tipo:"incertidumbre"});
 }
 const omitidas=referencia.map((_,i)=>i).filter(i=>!usadosR.has(i));
 const extras=candidata.map((_,i)=>i).filter(i=>!usadosC.has(i));
 const fiel=omitidas.length===0&&extras.length===0&&diferencias.length===0;
 const criticos=diferencias.filter(d=>d.tipo==="invencion"||["intencion","responsable","beneficiario","monto","fecha","hora","objeto"].includes(d.campo)||(d.campo==="pendiente"&&referencia[d.referencia].pendiente)).length+omitidas.length+extras.length;
 return {fiel,referencias:referencia.length,candidatas:candidata.length,emparejadas:parejas.length,omitidas,extras,diferencias,porCampo,criticos};
}
export function compararFidelidad(referencia:readonly AccionSemantica[],base:readonly AccionSemantica[],candidata:readonly AccionSemantica[],parejasBase:readonly Pareja[],parejasCandidata:readonly Pareja[]){
 const a=evaluarFidelidad(referencia,base,parejasBase),b=evaluarFidelidad(referencia,candidata,parejasCandidata);
 // Comparar cada referencia contra ambos brazos; no compensar una pérdida
 // con una mejora distinta. Las acciones sin pareja se contabilizan aparte.
 const mapaA=new Map(parejasBase),mapaB=new Map(parejasCandidata);
 const cambiosCampo:{referencia:number;campo:CampoSemantico|"pendiente";direccion:"mejora"|"regresion"}[]=[];
 const cobertura:{referencia:number;direccion:"mejora"|"regresion"}[]=[];
 for(let i=0;i<referencia.length;i++){
  const ia=mapaA.get(i),ib=mapaB.get(i);
  if(ia===undefined||ib===undefined){
   if(ia!==ib)cobertura.push({referencia:i,direccion:ia===undefined?"mejora":"regresion"});
   continue;
  }
  for(const campo of [...CAMPOS_SEMANTICOS,"pendiente"] as const){
   const antes=base[ia][campo]===referencia[i][campo],despues=candidata[ib][campo]===referencia[i][campo];
   if(antes!==despues)cambiosCampo.push({referencia:i,campo,direccion:despues?"mejora":"regresion"});
  }
 }
 const regresionParcial=cambiosCampo.some(x=>x.direccion==="regresion")||cobertura.some(x=>x.direccion==="regresion")||b.extras.length>a.extras.length;
 const mejoraParcial=cambiosCampo.some(x=>x.direccion==="mejora")||cobertura.some(x=>x.direccion==="mejora")||b.extras.length<a.extras.length;
 return {base:a,candidata:b,mejora:!a.fiel&&b.fiel,regresion:a.fiel&&!b.fiel,alertaCritica:b.criticos>0,cambiosCampo,cobertura,regresionParcial,mejoraParcial,
  // Las acciones adicionales sin referencia no son identificables entre brazos:
  // igualdad de conteo no acredita que sean las mismas.
  extrasDelta:b.extras.length-a.extras.length};
}
