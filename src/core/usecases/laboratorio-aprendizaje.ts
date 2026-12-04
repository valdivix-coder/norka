// L-5: agrega diferencias observadas, no atribuye causas sin evidencia.
const CAMPOS=["titulo","persona","quien","ambito","cuando","monto","tipo","recurrencia","esPago"] as const;
type Campo=typeof CAMPOS[number];
type Grupo={version:string;modelo:string|null;total:number;fieles:number;conRevision:number;campos:number;descartadas:number;correcciones:Record<Campo,number>};
const objeto=(x:unknown):x is Record<string,unknown>=>typeof x==="object"&&x!==null&&!Array.isArray(x);
export function resumirAprendizaje(datos:unknown):Grupo[]{
 if(!Array.isArray(datos))throw new Error("DATOS_INVALIDOS");
 const grupos=new Map<string,Grupo>();
 for(const f of datos){
  if(!objeto(f)||typeof f.version_prompt!=="string"||!["bien","en_parte","no"].includes(String(f.veredicto))||typeof f.campos_corregidos!=="number"||typeof f.descartadas!=="number"||!Array.isArray(f.final))throw new Error("FILA_INVALIDA");
  const modelo=typeof f.modelo==="string"?f.modelo:null;
  const clave=JSON.stringify([f.version_prompt,modelo]);
  let g=grupos.get(clave);
  if(!g){g={version:f.version_prompt,modelo,total:0,fieles:0,conRevision:0,campos:0,descartadas:0,correcciones:Object.fromEntries(CAMPOS.map(c=>[c,0])) as Record<Campo,number>};grupos.set(clave,g);}
  g.total++;
  if(f.veredicto==="bien"&&f.campos_corregidos===0&&f.descartadas===0)g.fieles++;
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
