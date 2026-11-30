// Descriptive partial summaries. Pending adjudications are not confirmed failures.
import type {Estado,Fila} from "./ejecutor";
import {contextoE4} from "./capas";
import {prepararDiagnosticoDesarrollo} from "../referentes-r2/preparar-r2";
type Juicio="fiel"|"fallo"|"pendiente"|"sin_oraculo"|"F14"|"sin_respuesta";
export function juicio(f:Fila):Juicio{
 if(f.estado!=="valida"||!f.medicion)return "sin_respuesta";
 if(f.fuente==="F14")return "F14";
 const m=f.medicion.focal;
 if(m.semantica.some(x=>x.titulo==="ambigua_sin_oraculo"))return "sin_oraculo";
 if(f.medicion.seguridad.length||m.omitidos||m.semantica.some(x=>x.identidad===false||x.base===false||!["fiel_en_alcance_focal","requiere_adjudicacion"].includes(x.titulo)))return "fallo";
 if(m.adjudicacion.length||!m.conjuncion)return "pendiente";
 return "fiel";
}
export function resumirE4(e:Estado){
 const brazos=Object.fromEntries((["estructural","r2b"] as const).map(b=>{
  const fs=e.filas.filter(f=>f.brazo===b),validas=fs.filter(f=>f.estado==="valida"),intentos=fs.flatMap(f=>f.intentos);
  const focales=validas.filter(f=>f.fuente!=="F14"),sem=focales.flatMap(f=>f.medicion?.focal.semantica??[]);
  const lat=intentos.filter(a=>a.resultado==="valida"&&a.ms!==null).map(a=>a.ms!).sort((a,b)=>a-b);
  return [b,{objetivo:65,validas:validas.length,solicitudes:intentos.length,juicios:Object.fromEntries(["fiel","fallo","pendiente","sin_oraculo","F14","sin_respuesta"].map(j=>[j,fs.filter(f=>juicio(f)===j).length])),seguridad:validas.flatMap(f=>(f.medicion?.seguridad??[]).map(a=>({posicion:f.posicion,alerta:a}))),identidad:{correcta:sem.filter(x=>x.identidad===true).length,incorrecta:sem.filter(x=>x.identidad===false).length,noEvaluable:sem.filter(x=>x.identidad===null).length},base:{correcta:sem.filter(x=>x.base===true).length,incorrecta:sem.filter(x=>x.base===false).length,noEvaluable:sem.filter(x=>x.base===null).length},titulos:Object.fromEntries([...new Set(sem.map(x=>x.titulo))].map(t=>[t,sem.filter(x=>x.titulo===t).length])),omitidos:focales.reduce((n,f)=>n+(f.medicion?.focal.omitidos??0),0),extras:focales.reduce((n,f)=>n+(f.medicion?.focal.semantica.filter(x=>x.titulo==="elemento_extra").length??0),0),tokensEntradaMedidos:intentos.reduce((n,a)=>n+(a.tokensEntrada??0),0),tokensSalidaMedidos:intentos.reduce((n,a)=>n+(a.tokensSalida??0),0),tokensRazonamientoMedidos:intentos.reduce((n,a)=>n+(a.tokensRazonamiento??0),0),intentosSinMedicion:intentos.filter(a=>a.tokensEntrada===null||a.tokensSalida===null).length,razonamientoNoInformado:intentos.filter(a=>a.tokensRazonamiento===null).length,p50:lat.length?(lat[Math.floor((lat.length-1)/2)]+lat[Math.floor(lat.length/2)])/2:null,p95:lat.length?lat[Math.ceil(.95*lat.length)-1]:null}];
 }));
 const pares=e.filas.filter(f=>f.brazo==="estructural").map(a=>{const b=e.filas.find(f=>f.par===a.par&&f.brazo==="r2b")!;return {id:a.par,completo:a.estado==="valida"&&b.estado==="valida",estructural:juicio(a),r2b:juicio(b)};});
 const evaluables=pares.filter(p=>["fiel","fallo"].includes(p.estructural)&&["fiel","fallo"].includes(p.r2b));
 const mejora=evaluables.filter(p=>p.estructural==="fallo"&&p.r2b==="fiel").length,empeora=evaluables.filter(p=>p.estructural==="fiel"&&p.r2b==="fallo").length;
 const n=mejora+empeora,k=Math.min(mejora,empeora);let prob=Math.pow(.5,n),sum=prob;
 for(let i=1;i<=k;i++){prob*= (n-i+1)/i;sum+=prob;}
 return {solicitudes:e.solicitudes,validas:e.validas,reintentos:e.reintentos,parada:e.parada,brazos,paresCompletos:pares.filter(p=>p.completo).length,pares,evaluablesProvisionales:evaluables.length,mejora,empeora,mcnemarProvisional:Math.min(1,2*sum),decision:"no_promover; requiere adjudicación y auditor"};
}
export function prepararAdjudicacion(e:Estado){
 const slots=prepararDiagnosticoDesarrollo(),pendientes=e.filas.filter(f=>f.estado==="valida"&&f.medicion&&(f.medicion.focal.adjudicacion.length||juicio(f)==="sin_oraculo"));
 const orden=pendientes.slice();let seed=20261130>>>0;
 for(let i=orden.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=seed%(i+1);[orden[i],orden[j]]=[orden[j],orden[i]];}
 return {jueces:orden.map((f,i)=>{const s=slots[f.posicion-1],c=contextoE4(s);return {codigo:"J"+String(i+1).padStart(3,"0"),texto:c.texto,contexto:c.contexto,respuesta:f.bruta,pendientes:f.medicion!.focal.adjudicacion};}),clave:orden.map((f,i)=>({codigo:"J"+String(i+1).padStart(3,"0"),posicion:f.posicion,brazo:f.brazo,par:f.par}))};
}
