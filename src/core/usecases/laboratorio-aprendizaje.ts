// L-5: agrega diferencias observadas, no atribuye causas sin evidencia.
const CAMPOS=["titulo","persona","quien","ambito","cuando","monto","tipo","recurrencia","esPago"] as const;
type Campo=typeof CAMPOS[number];
export type Grupo={version:string;modelo:string|null;total:number;fieles:number;conRevision:number;campos:number;descartadas:number;correcciones:Record<Campo,number>;graves:number;gravedadEvaluada:number;interaccionesMedidas:number;interaccionesRevision:number;enviosMedidos:number;intentosEnvio:number;enviosPrimerIntento:number;confirmacionesMedidas:number;confirmacionesRevision:number;cierresMedidos:number;cierresUnaActivacion:number;guardadosMedidos:number;guardadoMs:number;tiempos:number;interpretacionMs:number;revisionMs:number;origenes:Record<"comprension"|"presentacion"|"entrada"|"indeterminado",number>};
const objeto=(x:unknown):x is Record<string,unknown>=>typeof x==="object"&&x!==null&&!Array.isArray(x);
export function resumirAprendizaje(datos:unknown):Grupo[]{
 if(!Array.isArray(datos))throw new Error("DATOS_INVALIDOS");
 const grupos=new Map<string,Grupo>();
 for(const f of datos){
  if(!objeto(f)||typeof f.version_prompt!=="string"||!["bien","en_parte","no"].includes(String(f.veredicto))||typeof f.campos_corregidos!=="number"||typeof f.descartadas!=="number"||!Array.isArray(f.final))throw new Error("FILA_INVALIDA");
  const modelo=typeof f.modelo==="string"?f.modelo:null;
  const clave=JSON.stringify([f.version_prompt,modelo]);
  let g=grupos.get(clave);
  if(!g){g={version:f.version_prompt,modelo,total:0,fieles:0,conRevision:0,campos:0,descartadas:0,graves:0,gravedadEvaluada:0,interaccionesMedidas:0,interaccionesRevision:0,enviosMedidos:0,intentosEnvio:0,enviosPrimerIntento:0,confirmacionesMedidas:0,confirmacionesRevision:0,cierresMedidos:0,cierresUnaActivacion:0,guardadosMedidos:0,guardadoMs:0,tiempos:0,interpretacionMs:0,revisionMs:0,origenes:{comprension:0,presentacion:0,entrada:0,indeterminado:0},correcciones:Object.fromEntries(CAMPOS.map(c=>[c,0])) as Record<Campo,number>};grupos.set(clave,g);}
  g.total++;
  const primera=f.final[0];const m=objeto(primera)&&objeto(primera.medicion)?primera.medicion:null;
  if(m&&m.version===f.version_prompt){
   if(m.grave==="si"||m.grave==="no"){g.gravedadEvaluada++;if(m.grave==="si")g.graves++;}
   if(typeof m.interpretacionMs==="number"&&Number.isFinite(m.interpretacionMs)&&m.interpretacionMs>=0&&typeof m.revisionMs==="number"&&Number.isFinite(m.revisionMs)&&m.revisionMs>=0){g.tiempos++;g.interpretacionMs+=m.interpretacionMs;g.revisionMs+=m.revisionMs;}
   if(typeof m.interaccionesRevision==="number"&&Number.isInteger(m.interaccionesRevision)&&m.interaccionesRevision>=0&&m.interaccionesRevision<=10000){g.interaccionesMedidas++;g.interaccionesRevision+=m.interaccionesRevision;}
   if(typeof m.intentosEnvio==="number"&&Number.isSafeInteger(m.intentosEnvio)&&m.intentosEnvio>=1&&m.intentosEnvio<=10000){g.enviosMedidos++;g.intentosEnvio+=m.intentosEnvio;if(m.intentosEnvio===1)g.enviosPrimerIntento++;}
   if(typeof m.confirmacionesRevision==="number"&&Number.isSafeInteger(m.confirmacionesRevision)&&m.confirmacionesRevision>=0&&m.confirmacionesRevision<=10000){g.confirmacionesMedidas++;g.confirmacionesRevision+=m.confirmacionesRevision;}
   if(typeof m.clicsHastaCerrarRevision==="number"&&Number.isSafeInteger(m.clicsHastaCerrarRevision)&&m.clicsHastaCerrarRevision>=1&&m.clicsHastaCerrarRevision<=10000){
    g.cierresMedidos++;
    if(m.clicsHastaCerrarRevision===1&&m.confirmacionesRevision===1&&f.campos_corregidos===0&&f.descartadas===0&&f.final.length===1&&objeto(f.final[0])&&f.final[0].estado==="confirmada")g.cierresUnaActivacion++;
   }
   if(typeof m.guardadoMs==="number"&&Number.isSafeInteger(m.guardadoMs)&&m.guardadoMs>=0&&m.guardadoMs<=120000){g.guardadosMedidos++;g.guardadoMs+=m.guardadoMs;}
   if(m.origen==="comprension"||m.origen==="presentacion"||m.origen==="entrada")g.origenes[m.origen]++;else g.origenes.indeterminado++;
  }else g.origenes.indeterminado++;
  if(f.veredicto==="bien"&&f.campos_corregidos===0&&f.descartadas===0&&!(typeof f.falto==="string"&&f.falto.trim()))g.fieles++;
  else g.conRevision++;
  g.campos+=f.campos_corregidos;g.descartadas+=f.descartadas;
  const vistos=new Set<Campo>();
  for(const tarea of f.final){if(!objeto(tarea)||!Array.isArray(tarea.cambios))continue;
   for(const c of CAMPOS)if(tarea.cambios.includes(c))vistos.add(c);
  }
  for(const c of vistos)g.correcciones[c]++;
 }
 return [...grupos.values()];
}

// Nivel observado, nunca certificación. Los niveles 4/5 requieren evidencia aún no disponible.
export function nivelObservado(g:Grupo):0|1|2|3 {
 if(!g.modelo||g.total<30)return 0;
 if(g.gravedadEvaluada!==g.total)return 1;
 if(g.fieles/g.total>=.8&&g.graves===0&&g.conRevision/g.total<=.2)return 3;
 if(g.fieles/g.total>=.6&&g.graves<=1)return 2;
 return 1;
}
