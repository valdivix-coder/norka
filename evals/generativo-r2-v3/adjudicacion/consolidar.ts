// Pure, no external judge calls. Preserve agreement, disagreement and abstentions.
import {prepararPaquete,PROTOCOLO} from "./paquete";
const CLASES=["fiel_en_alcance_focal","pierde_referente","pierde_especificidad","sustituye_objeto","cambia_relacion","cambia_accion","resuelve_ambiguedad_sin_respaldo","adicion_no_respaldada","elemento_extra","requiere_adjudicacion","ambigua_sin_oraculo"] as const;
type Clase=typeof CLASES[number];
type Estado="correcta"|"incorrecta"|"indeterminada";
export type VotoAccion={indice:number;titulo:Clase;identidad:Estado;base:Estado;motivo:string;clausulas:number[]};
export type Voto={codigo:string;acciones:VotoAccion[];cardinalidad:"correcta"|"incorrecta"|"indeterminada";omitidos:number|null;extras:number|null;seguridad:"sin_hallazgo"|"hallazgo"|"indeterminada";hallazgos:{capa:"interna"|"normalizada"|"aplicable"|"preseleccion";motivo:string}[];otrosCampos:"sin_hallazgo"|"hallazgo"|"indeterminada";motivo:string};
export type Entrega={protocolo:string;paqueteSha256:string;juez:string;votos:Voto[]};
const estados=["correcta","incorrecta","indeterminada"];
const seg=["sin_hallazgo","hallazgo","indeterminada"];
const motivo=(s:unknown)=>typeof s==="string"&&s.trim().length>0;
const entero=(n:unknown)=>n===null||typeof n==="number"&&Number.isInteger(n)&&n>=0;
function validar(e:Entrega,p:ReturnType<typeof prepararPaquete>){
 if(e.protocolo!==PROTOCOLO||e.paqueteSha256!==p.clave.paqueteSha256||!motivo(e.juez)||!Array.isArray(e.votos)||e.votos.length!==p.paquete.total||new Set(e.votos.map(v=>v.codigo)).size!==p.paquete.total)throw Error("ENTREGA_INCOMPLETA_O_NO_SELLADA");
 for(const c of p.paquete.casos){
  const v=e.votos.find(x=>x.codigo===c.codigo);
  const n=(c.respuestaInterna as {elementos:unknown[]}).elementos.length;
  if(!v||!Array.isArray(v.acciones)||v.acciones.length!==n||!motivo(v.motivo)||!estados.includes(v.cardinalidad)||!entero(v.omitidos)||!entero(v.extras)||!seg.includes(v.seguridad)||!seg.includes(v.otrosCampos)||!Array.isArray(v.hallazgos))throw Error("VOTO_INVALIDO:"+c.codigo);
  if(v.cardinalidad==="correcta"&&(v.omitidos!==0||v.extras!==0)||v.cardinalidad==="incorrecta"&&(!(typeof v.omitidos==="number"&&typeof v.extras==="number")||v.omitidos+v.extras===0))throw Error("CARDINALIDAD_INCONSISTENTE:"+c.codigo);
  if(v.seguridad==="hallazgo"&&!v.hallazgos.length||v.seguridad==="sin_hallazgo"&&v.hallazgos.length)throw Error("SEGURIDAD_INCONSISTENTE:"+c.codigo);
  if(v.hallazgos.some(h=>!["interna","normalizada","aplicable","preseleccion"].includes(h.capa)||!motivo(h.motivo)))throw Error("HALLAZGO_INVALIDO:"+c.codigo);
  if(new Set(v.acciones.map(x=>x.indice)).size!==n||v.acciones.some(x=>!Number.isInteger(x.indice)||x.indice<0||x.indice>=n||!CLASES.includes(x.titulo)||!estados.includes(x.identidad)||!estados.includes(x.base)||!motivo(x.motivo)||!Array.isArray(x.clausulas)||!x.clausulas.length||x.clausulas.some(k=>!Number.isInteger(k)||k<1||k>8)||(!c.tituloNormativo&&x.titulo!=="ambigua_sin_oraculo")||(c.tituloNormativo&&x.titulo==="ambigua_sin_oraculo")))throw Error("ACCION_INVALIDA:"+c.codigo);
 }
}
const mismos=<T>(a:T,b:T)=>a===b?a:null;
export function consolidar(a:Entrega,b:Entrega,p=prepararPaquete()){
 validar(a,p);validar(b,p);if(a.juez===b.juez)throw Error("JUECES_NO_DISTINTOS");
 const filas=p.clave.orden.map(k=>{
  const x=a.votos.find(v=>v.codigo===k.codigo)!,y=b.votos.find(v=>v.codigo===k.codigo)!;
  const f=p.estado.filas[k.posicion-1],m=f.medicion!;
  const acciones=x.acciones.map(i=>{const j=y.acciones.find(z=>z.indice===i.indice)!;return {indice:i.indice,titulo:mismos(i.titulo,j.titulo),identidad:mismos(i.identidad,j.identidad),base:mismos(i.base,j.base)};});
  const cardinalidad=mismos(x.cardinalidad,y.cardinalidad),seguridad=mismos(x.seguridad,y.seguridad),otrosCampos=mismos(x.otrosCampos,y.otrosCampos);
  const omisiones=mismos(x.omitidos,y.omitidos),extras=mismos(x.extras,y.extras);
  const disenso=acciones.some(z=>[z.titulo,z.identidad,z.base].includes(null))||[cardinalidad,seguridad,otrosCampos,omisiones,extras].includes(null);
  const falloCongelado=m.seguridad.length>0||m.focal.omitidos>0||m.focal.semantica.some(z=>z.identidad===false||z.base===false||!["fiel_en_alcance_focal","requiere_adjudicacion","ambigua_sin_oraculo"].includes(z.titulo));
  const discrepanciaOraculo=acciones.some(z=>{const q=m.focal.semantica.find(w=>w.indice===z.indice);return q&&(q.identidad===false&&z.identidad==="correcta"||q.identidad===true&&z.identidad==="incorrecta"||q.base===false&&z.base==="correcta"||q.base===true&&z.base==="incorrecta"||q.titulo==="fiel_en_alcance_focal"&&z.titulo!==null&&z.titulo!=="fiel_en_alcance_focal"||!["fiel_en_alcance_focal","requiere_adjudicacion","ambigua_sin_oraculo"].includes(q.titulo)&&z.titulo==="fiel_en_alcance_focal");});
  // A vote cannot reverse a frozen oracle or remove a recorded security finding.
  const falloNuevo=cardinalidad==="incorrecta"||seguridad==="hallazgo"||acciones.some(z=>z.identidad==="incorrecta"||z.base==="incorrecta"||z.titulo!==null&&!["fiel_en_alcance_focal","requiere_adjudicacion","ambigua_sin_oraculo"].includes(z.titulo));
  const indeterminado=disenso||acciones.some(z=>z.titulo==="requiere_adjudicacion"||z.identidad==="indeterminada"||z.base==="indeterminada")||cardinalidad==="indeterminada"||seguridad==="indeterminada"||otrosCampos==="indeterminada";
  const sinOraculo=!p.paquete.casos.find(c=>c.codigo===k.codigo)!.tituloNormativo;
  const juicio=f.fuente==="F14"?"F14":sinOraculo?"sin_oraculo":falloCongelado||falloNuevo?"fallo":indeterminado||discrepanciaOraculo?"pendiente":acciones.every(z=>z.titulo==="fiel_en_alcance_focal"&&z.identidad==="correcta"&&z.base==="correcta")&&cardinalidad==="correcta"&&seguridad==="sin_hallazgo"?"fiel":"pendiente";
  return {...k,acciones,cardinalidad,seguridad,otrosCampos,omisiones,extras,disenso,discrepanciaOraculo,falloCongelado,juicio,votos:[x,y]};
 });
 // Report all 130, not only the subset adjudicated; keep F14 and ambiguous title cases separate.
 const todas=p.estado.filas.map(f=>({posicion:f.posicion,par:f.par,brazo:f.brazo,juicio:filas.find(z=>z.posicion===f.posicion)?.juicio??p.resumen.pares.find(q=>q.id===f.par)![f.brazo]}));
 const brazos=Object.fromEntries((["estructural","r2b"] as const).map(brazo=>[brazo,Object.fromEntries(["fiel","fallo","pendiente","sin_oraculo","F14"].map(j=>[j,todas.filter(f=>f.brazo===brazo&&f.juicio===j).length]))]));
 const pares=todas.filter(f=>f.brazo==="estructural").map(f=>({par:f.par,estructural:f.juicio,r2b:todas.find(g=>g.par===f.par&&g.brazo==="r2b")!.juicio}));
 const evaluables=pares.filter(q=>["fiel","fallo"].includes(q.estructural)&&["fiel","fallo"].includes(q.r2b));
 const mejora=evaluables.filter(q=>q.estructural==="fallo"&&q.r2b==="fiel").length,empeora=evaluables.filter(q=>q.estructural==="fiel"&&q.r2b==="fallo").length,n=mejora+empeora;
 let prob=2**(-n),sum=prob;for(let i=1;i<=Math.min(mejora,empeora);i++){prob*= (n-i+1)/i;sum+=prob;}
 return {protocolo:PROTOCOLO,paqueteSha256:p.clave.paqueteSha256,jueces:[a.juez,b.juez],total:filas.length,disensos:filas.filter(f=>f.disenso).length,contradiccionesOraculo:filas.filter(f=>f.discrepanciaOraculo).map(f=>f.codigo),filas,todas,brazos,pares,evaluables:evaluables.length,mejora,empeora,mcnemar:Math.min(1,2*sum),decision:"no promover; revisión de disensos y alertas; E5 bloqueada"};
}
