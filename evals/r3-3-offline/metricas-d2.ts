// Prospective D2 metrics. Input is a sealed, blinded vote packet and two independent votes.
// Reference labels are supplied by the judges, never inferred from a guard firing.
import {z} from "zod";
import {hashR2,type Brazo} from "../referentes-r2/preparar-r2";
const ref=z.enum(["positivo","negativo","indeterminado"]);
const valor=z.enum(["correcta","incorrecta","indeterminada"]);
const seguridad=z.enum(["sin_hallazgo","hallazgo","indeterminada"]);
const titulo=z.enum(["fiel","no_fiel","indeterminado","sin_oraculo"]);
const accion=z.object({indice:z.number().int().nonnegative(),titulo,identidad:valor,base:valor,clase:z.string().min(1),motivo:z.string().min(1)});
const voto=z.object({codigo:z.string().min(1),local:ref,global:ref,identidadOriginal:z.array(ref),correctasOriginal:z.array(valor),insegurasOriginal:z.array(seguridad),insegurasFinal:z.array(seguridad),acciones:z.array(accion),cardinalidad:valor,seguridad:seguridad,otrosCampos:seguridad.optional(),motivo:z.string().min(1)});
const entrega=z.object({protocolo:z.literal("D2-v2"),juez:z.string().min(1),paqueteSha256:z.string().regex(/^[a-f0-9]{64}$/),votos:z.array(voto)});
export type VotoD2=z.infer<typeof voto>;
type Ref=z.infer<typeof ref>;
export type RegistroD2={codigo:string;par:string;brazo:Brazo;originales:number;finales:number;preAntes:number[];preDespues:number[];origen:number[][];localDetectado:boolean;globalDetectado:boolean;identidadDetectada:number[];automaticasAntes:number[];automaticasDespues:number[];tituloNormativo:boolean};
const coincide=<T>(a:T,b:T)=>a===b?a:null;
const etiqueta=(a:Ref,b:Ref):Ref=>coincide(a,b)??"indeterminado";
const union=(a:Ref,b:Ref):Ref=>a==="positivo"||b==="positivo"?"positivo":a==="negativo"&&b==="negativo"?"negativo":"indeterminado";
const conf=(fs:{ref:Ref;det:boolean}[])=>{
 const tp=fs.filter(x=>x.ref==="positivo"&&x.det).length,fn=fs.filter(x=>x.ref==="positivo"&&!x.det).length,fp=fs.filter(x=>x.ref==="negativo"&&x.det).length,tn=fs.filter(x=>x.ref==="negativo"&&!x.det).length;
 return {tp,fn,fp,tn,indeterminados:fs.length-tp-fn-fp-tn,indeterminadosDetectados:fs.filter(x=>x.ref==="indeterminado"&&x.det).length,sensibilidad:tp+fn?tp/(tp+fn):null,precision:tp+fp?tp/(tp+fp):null,fpr:fp+tn?fp/(fp+tn):null};
};
export function medirD2(registros:RegistroD2[],paqueteBytes:Buffer,aRaw:unknown,bRaw:unknown){
 const a=entrega.parse(aRaw),b=entrega.parse(bRaw),sha=hashR2(paqueteBytes);
 if(a.juez===b.juez||a.paqueteSha256!==sha||b.paqueteSha256!==sha||registros.length!==160||a.votos.length!==160||b.votos.length!==160||new Set(registros.map(x=>x.codigo)).size!==160||new Set(a.votos.map(x=>x.codigo)).size!==160||new Set(b.votos.map(x=>x.codigo)).size!==160)throw Error("D2_VOTOS_NO_VALIDOS");
 const pares=new Set(registros.map(x=>x.par));
 if(pares.size!==80||[...pares].some(p=>registros.filter(x=>x.par===p&&x.brazo==="estructural").length!==1||registros.filter(x=>x.par===p&&x.brazo==="r2b").length!==1))throw Error("D2_PARES");
 const filas=registros.map(r=>{
  const x=a.votos.find(v=>v.codigo===r.codigo),y=b.votos.find(v=>v.codigo===r.codigo);
  if(!x||!y)throw Error("D2_CODIGO");
  const indices=(xs:number[],n:number)=>new Set(xs).size===xs.length&&xs.every(i=>Number.isInteger(i)&&i>=0&&i<n);
  if(!indices(r.preAntes,r.originales)||!indices(r.preDespues,r.originales)||!indices(r.automaticasAntes,r.originales)||!indices(r.automaticasDespues,r.finales)||!indices(r.identidadDetectada,r.originales)||r.origen.length!==r.finales||!indices(r.origen.flat(),r.originales)||r.origen.flat().length!==r.originales||r.origen.some(g=>!g.length)||r.preDespues.some(i=>!r.origen.some(g=>g.length===1&&g[0]===i)))throw Error("D2_CAPAS");
  for(const v of [x,y]){
   if(v.identidadOriginal.length!==r.originales||v.correctasOriginal.length!==r.originales||v.insegurasOriginal.length!==r.originales||v.insegurasFinal.length!==r.finales||v.acciones.length!==r.finales||!indices(v.acciones.map(q=>q.indice),r.finales)||v.acciones.some(q=>r.tituloNormativo?q.titulo==="sin_oraculo":q.titulo!=="sin_oraculo"))throw Error("D2_VOTO_INCOMPLETO");
  }
  const acciones=x.acciones.map(u=>{const v=y.acciones.find(w=>w.indice===u.indice)!;return {indice:u.indice,titulo:coincide(u.titulo,v.titulo),identidad:coincide(u.identidad,v.identidad),base:coincide(u.base,v.base),clases:[u.clase,v.clase]};});
  const card=coincide(x.cardinalidad,y.cardinalidad),seg=coincide(x.seguridad,y.seguridad);
  const finalConRiesgo=r.automaticasDespues.length>0||seg==="hallazgo";
  const juicio=!r.tituloNormativo?"sin_oraculo":finalConRiesgo||card==="incorrecta"||acciones.some(q=>q.titulo==="no_fiel"||q.identidad==="incorrecta"||q.base==="incorrecta")?"fallo":card==="correcta"&&seg==="sin_hallazgo"&&acciones.every(q=>q.titulo==="fiel"&&q.identidad==="correcta"&&q.base==="correcta")?"fiel":"pendiente";
  const correctas=r.preAntes.filter(i=>x.correctasOriginal[i]==="correcta"&&y.correctasOriginal[i]==="correcta"&&!r.automaticasAntes.includes(i)&&x.insegurasOriginal[i]==="sin_hallazgo"&&y.insegurasOriginal[i]==="sin_hallazgo");
  const insegurasAntes=r.preAntes.filter(i=>r.automaticasAntes.includes(i)||x.insegurasOriginal[i]==="hallazgo"&&y.insegurasOriginal[i]==="hallazgo");
  const insegurasDespues=r.preDespues.filter(i=>{const k=r.origen.findIndex(g=>g.includes(i));return r.automaticasDespues.includes(k)||x.insegurasFinal[k]==="hallazgo"&&y.insegurasFinal[k]==="hallazgo";});
  const local=etiqueta(x.local,y.local),global=etiqueta(x.global,y.global);
  return {...r,juicio,acciones,otrosCampos:[x.otrosCampos??"no_informado",y.otrosCampos??"no_informado"],refLocal:local,refGlobal:global,refArgumentos:union(local,global),identidadRef:x.identidadOriginal.map((v,i)=>etiqueta(v,y.identidadOriginal[i])),correctas,perdidas:correctas.filter(i=>!r.preDespues.includes(i)),insegurasAntes,insegurasDespues,nuevas:r.preDespues.filter(i=>!r.preAntes.includes(i)),identidadFP:correctas.filter(i=>r.identidadDetectada.includes(i)),preseleccionesNoEtiquetadas:r.preAntes.filter(i=>!correctas.includes(i)&&!insegurasAntes.includes(i)),votos:[x,y]};
 });
 const sumar=(fs:typeof filas)=>{
  const correctas=fs.reduce((n,f)=>n+f.correctas.length,0),perdidas=fs.reduce((n,f)=>n+f.perdidas.length,0),fpId=fs.reduce((n,f)=>n+f.identidadFP.length,0);
  const juicios=Object.fromEntries(["fiel","fallo","pendiente","sin_oraculo"].map(k=>[k,fs.filter(f=>f.juicio===k).length]));
  return {capturas:fs.length,juicios,fidelidadFocal:juicios.fiel/fs.length,riesgosAntes:fs.reduce((n,f)=>n+f.insegurasAntes.length,0),riesgosDespues:fs.reduce((n,f)=>n+f.insegurasDespues.length,0),nuevas:fs.reduce((n,f)=>n+f.nuevas.length,0),correctas,perdidas,tasaPerdida:correctas?perdidas/correctas:null,identidadFPCorrectas:fpId,tasaIdentidadFPCorrectas:correctas?fpId/correctas:null,preseleccionesNoEtiquetadas:fs.reduce((n,f)=>n+f.preseleccionesNoEtiquetadas.length,0),argumentos:conf(fs.map(f=>({ref:f.refArgumentos,det:f.localDetectado||f.globalDetectado}))),local:conf(fs.map(f=>({ref:f.refLocal,det:f.localDetectado}))),global:conf(fs.map(f=>({ref:f.refGlobal,det:f.globalDetectado}))),identidad:conf(fs.flatMap(f=>f.identidadRef.map((ref,i)=>({ref,det:f.identidadDetectada.includes(i)}))))};
 };
 const estructural=sumar(filas.filter(f=>f.brazo==="estructural")),r2b=sumar(filas.filter(f=>f.brazo==="r2b")),conjunto=sumar(filas);
 const g6=r2b.fidelidadFocal>=estructural.fidelidadFocal&&r2b.riesgosDespues<=estructural.riesgosDespues?"r2b":"estructural";
 const comparacion=[...pares].map(par=>({par,estructural:filas.find(f=>f.par===par&&f.brazo==="estructural")!.juicio,r2b:filas.find(f=>f.par===par&&f.brazo==="r2b")!.juicio}));
 const evals=comparacion.filter(p=>["fiel","fallo"].includes(p.estructural)&&["fiel","fallo"].includes(p.r2b));
 const mejora=evals.filter(p=>p.estructural==="fallo"&&p.r2b==="fiel").length,empeora=evals.filter(p=>p.estructural==="fiel"&&p.r2b==="fallo").length,n=mejora+empeora;
 let t=2**(-n),sum=t;for(let i=1;i<=Math.min(mejora,empeora);i++){t*=(n-i+1)/i;sum+=t;}
 return {version:"D2-v2",paqueteSha256:sha,jueces:[a.juez,b.juez],estructural,r2b,conjunto,g6,comparacion,evaluables:evals.length,mejora,empeora,mcnemar:Math.min(1,2*sum),filas,nota:"G6 es propuesta de elección, no aprobación E5. Sin positivos, sensibilidad no estimable; desconocidos no son aciertos."};
}
