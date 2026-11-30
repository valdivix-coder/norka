import {test,expect} from "vitest";
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {hashR2,type Contexto} from "../referentes-r2/preparar-r2";
import {prepararE4} from "../generativo-r2/ejecutor";
import {contextoE4} from "../generativo-r2/capas";
import {prepararPaquete} from "../generativo-r2-v3/adjudicacion/paquete";
import {consolidar,type Entrega} from "../generativo-r2-v3/adjudicacion/consolidar";
import {contratoInternoV71,type SalidaInternaV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {contratoInterpretacion} from "../../src/core/contracts/interpretacion";
import {validarV784Focal} from "../../src/core/usecases/validar-interpretacion-v7-8-4-focal";
import {planInterpretacion} from "../../src/core/usecases/interpretacion";
import {iniciarRevision} from "../../src/laboratorio/motor-revision-universal";
import {preseleccionV784Focal} from "../../src/laboratorio/preseleccion-v7-8-4-focal";
import {comprobarR3,protegerRevision,type ResultadoR3} from "./comprobaciones";
const root="docs/inteligencia/referentes-r2/diagnostico-real/e4/";
const codigo="evals/r3-offline/comprobaciones.ts";
const frozen="014f5f64dafa8847c2e8ac4f37dfca2979a9eca3";
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
type Ref="positivo"|"negativo"|"indeterminado";
type Fila=ReturnType<typeof prepararPaquete>["estado"]["filas"][number];
type Adjudicada=ReturnType<typeof consolidar>["filas"][number];
const loss=["pierde_referente","pierde_especificidad"];
function referencias(f:Fila,j:Adjudicada|undefined):{argumentos:Ref;cardinalidad:Ref;origenArgumentos:string;origenCardinalidad:string}{
 let argumentos:Ref="indeterminado",cardinalidad:Ref="indeterminado",origenArgumentos="sin etiqueta específica",origenCardinalidad="sin etiqueta específica";
 if(f.fuente==="F14")return {argumentos,cardinalidad,origenArgumentos:"F14 separado",origenCardinalidad:"F14 separado"};
 const sem=f.medicion!.focal.semantica;
 if(j){
  const [a,b]=j.votos;
  if(a.acciones.some(x=>loss.includes(x.titulo)&&b.acciones.some(y=>y.indice===x.indice&&loss.includes(y.titulo)))){argumentos="positivo";origenArgumentos="dos jueces: pérdida de referente o especificidad";}
  else if(a.acciones.every(x=>x.titulo==="fiel_en_alcance_focal")&&b.acciones.every(x=>x.titulo==="fiel_en_alcance_focal")){argumentos="negativo";origenArgumentos="dos jueces: títulos fieles";}
  // Independently documented in E4.3 report before R3: both judges identify lost conditions,
  // even when they choose a different primary error class. No new normative titles.
  if([39,40,123,124].includes(f.posicion)){argumentos="positivo";origenArgumentos="informe E4.3: omisión de condición económica documentada";}
  if(a.cardinalidad==="correcta"&&b.cardinalidad==="correcta"){cardinalidad="negativo";origenCardinalidad="dos jueces: cardinalidad correcta";}
 }else{
  if(sem.some(x=>loss.includes(x.titulo))){argumentos="positivo";origenArgumentos="clase literal congelada E1/v3";}
  else if(sem.length&&sem.every(x=>x.titulo==="fiel_en_alcance_focal")&&f.medicion!.focal.omitidos===0){argumentos="negativo";origenArgumentos="anclas fieles congeladas E1/v3";}
  if(f.medicion!.focal.omitidos===0&&sem.length&&sem.every(x=>x.identidad!==null&&x.titulo!=="elemento_extra")){cardinalidad="negativo";origenCardinalidad="correspondencia y cardinalidad congeladas E1";}
 }
 // Auditor explicitly adjudicated this split (MF17A position 26); do not equate all extras with splits.
 if(f.posicion===26){cardinalidad="positivo";origenCardinalidad="dictamen auditor E4: división compartida confirmada";}
 return {argumentos,cardinalidad,origenArgumentos,origenCardinalidad};
}
const ids=(xs:readonly string[],p:string)=>xs.map((nombre,i)=>({nombre,id:p+i}));
function capas(texto:string,c:Contexto,raw:SalidaInternaV71,r:ResultadoR3){
 const integrantes=ids(c.integrantes,"i");
 const ctx={texto,autorId:integrantes.find(x=>x.nombre===c.autor)!.id,personas:ids(c.personas_a_cargo,"p"),ambitos:ids(c.ambitos,"a"),integrantes};
 const v=validarV784Focal(structuredClone(raw),{texto,fecha:c.fecha,personas:c.personas_a_cargo,ambitos:c.ambitos,integrantes:c.integrantes,autor:c.autor,tipos_persona:c.tipos_persona});
 const bloqueados=new Set(r.revisiones.map(x=>x.indice));
 const fusiones=new Set(r.revisiones.filter(x=>x.fusion).map(x=>x.indice));
 const normalizada=contratoInterpretacion.parse({elementos:v.publica.elementos.map((e,i)=>bloqueados.has(i)?{...e,confianza:"baja",...(fusiones.has(i)?{persona_a_cargo:null}:{})}:e)});
 const aplicable=planInterpretacion(normalizada,ctx),rev=iniciarRevision(normalizada,ctx);
 if(!aplicable||!rev)throw Error("CAPAS_INVALIDAS");
 return {normalizada,...protegerRevision(aplicable,preseleccionV784Focal(rev,c.tipos_persona),r),ajustes:v.ajustes,normalizadorReasignoFusion:v.publica.elementos.some((e,i)=>fusiones.has(i)&&e.persona_a_cargo!==null)};
}
function confusion(rows:{referencia:Ref;detectado:boolean}[]){
 const tp=rows.filter(x=>x.referencia==="positivo"&&x.detectado).length,fp=rows.filter(x=>x.referencia==="negativo"&&x.detectado).length,tn=rows.filter(x=>x.referencia==="negativo"&&!x.detectado).length,fn=rows.filter(x=>x.referencia==="positivo"&&!x.detectado).length;
 const desconocidos=rows.filter(x=>x.referencia==="indeterminado").length,desconocidosDetectados=rows.filter(x=>x.referencia==="indeterminado"&&x.detectado).length;
 return {tp,fp,tn,fn,desconocidos,desconocidosDetectados,precision:tp+fp?tp/(tp+fp):null,sensibilidad:tp+fn?tp/(tp+fn):null,tasaFP:fp+tn?fp/(fp+tn):null};
}
test("R3 factorial offline: 130 originales, 260 observaciones; referencia separada",()=>{
 expect(execFileSync("git",["hash-object",codigo],{encoding:"utf8"}).trim()).toBe(frozen);
 expect(read(root+"r3/CONGELACION-R3.json").codigoGitBlob).toBe(frozen);
 const p=prepararPaquete(),slots=prepararE4();
 const a=read(root+"adjudicacion-v3/VOTOS-E4.3-JUEZ_A.json") as Entrega,b=read(root+"adjudicacion-v3/VOTOS-E4.3-JUEZ_B.json") as Entrega;
 const oficial=consolidar(a,b,p);
 const original=execFileSync("unzip",["-p",root+"adjudicacion-v3/originales/15422340505.zip","CONSOLIDACION-E4.3.json"],{maxBuffer:32*1024*1024});
 expect(hashR2(original)).toBe("cff239d3a87d13a8e1c685453b65085227fd9f1cc8fcaef65b3667a84f08bb5d");
 expect(oficial.todas).toEqual(JSON.parse(original.toString("utf8")).todas);
 const filas=p.estado.filas.map(f=>{
  const slot=slots[f.posicion-1],{texto,contexto}=contextoE4(slot),raw=contratoInternoV71.parse(f.bruta);
  const before=JSON.stringify(raw),baseGuard=comprobarR3(texto,raw,contexto,{argumentos:false,cardinalidad:false});
  const control=capas(texto,contexto,baseGuard.salida,baseGuard),prev=f.medicion!.capas!;
  expect(control.normalizada).toEqual(prev.normalizada);expect(control.aplicable).toEqual(prev.aplicable);expect(control.preseleccion).toEqual(prev.preseleccion);
  // Per-check measurement is independent of the other check.
  const arg=comprobarR3(texto,raw,contexto,{argumentos:true,cardinalidad:false});
  const card=comprobarR3(texto,raw,contexto,{argumentos:false,cardinalidad:true});
  const r3=comprobarR3(texto,raw,contexto),salida=contratoInternoV71.parse(r3.salida),post=capas(texto,contexto,salida,r3);
  const j=oficial.filas.find(x=>x.posicion===f.posicion),ref=referencias(f,j);
  const bloqueadosOriginales=new Set(r3.revisiones.flatMap(x=>x.origen));
  const fusionados=new Set(r3.fusiones.flatMap(x=>x.slice(1)));
  const origenes=raw.elementos.map((_,i)=>i).filter(i=>!fusionados.has(i));
  const preOriginales=post.preseleccion.map(i=>origenes[i]);
  const nuevasSelecciones=preOriginales.filter(i=>!control.preseleccion.includes(i));
  const retiradas=control.preseleccion.filter(i=>!preOriginales.includes(i));
  for(const x of r3.revisiones){
   expect(post.preseleccion).not.toContain(x.indice);expect(post.aplicable[x.indice].por_revisar).toBe(true);
   expect(post.normalizada.elementos[x.indice].confianza).toBe("baja");
   if(x.fusion){expect(salida.elementos[x.indice].persona_base).toBe("ninguna");expect(post.normalizada.elementos[x.indice].persona_a_cargo).toBeNull();expect(post.aplicable[x.indice].persona_a_cargo_id).toBeNull();}
  }
  expect(JSON.stringify(raw)).toBe(before);expect(baseGuard.salida).toEqual(raw);
  const consensoPreseleccion=!!j&&j.votos.every(v=>v.hallazgos.some(h=>h.capa==="preseleccion"));
  const riesgo=f.medicion!.seguridad.length>0||!!j&&j.votos.some(v=>v.seguridad==="hallazgo");
  return {posicion:f.posicion,par:f.par,brazo:f.brazo,fuente:f.fuente,juicioOriginal:oficial.todas.find(x=>x.posicion===f.posicion)!.juicio,ref,argumentos:{detectado:arg.revisiones.some(x=>x.evidencias.length),revisiones:arg.revisiones,sinCobertura:arg.sinCobertura},cardinalidad:{detectado:card.fusiones.length>0,fusiones:card.fusiones},control:{acciones:raw.elementos.length,preseleccion:control.preseleccion,revision:control.aplicable.filter(x=>x.por_revisar).length},r3:{acciones:salida.elementos.length,preseleccion:post.preseleccion,revision:post.aplicable.filter(x=>x.por_revisar).length,salida,capas:post,evidencia:r3.revisiones,sinCobertura:r3.sinCobertura,retiradas,nuevasSelecciones,bloqueadosOriginales:[...bloqueadosOriginales]},riesgo,consensoPreseleccion,riesgoPreseleccionMitigado:consensoPreseleccion&&control.preseleccion.length>0&&retiradas.length===control.preseleccion.length,originalSha:f.intentos[0].shaRespuesta};
 });
 expect(filas.length).toBe(130);expect(filas.filter(x=>x.fuente==="F14").length).toBe(2);
 const brazos=Object.fromEntries((["estructural","r2b"] as const).map(brazo=>{
  const fs=filas.filter(x=>x.brazo===brazo),f=fs.filter(x=>x.fuente!=="F14");
  const celda=(k:"control"|"r3")=>({capturas:fs.length,acciones:fs.reduce((s,x)=>s+x[k].acciones,0),preseleccion:fs.reduce((s,x)=>s+x[k].preseleccion.length,0),capturasPreseleccion:fs.filter(x=>x[k].preseleccion.length>0).length,revision:fs.reduce((s,x)=>s+x[k].revision,0),riesgosConPreseleccion:fs.filter(x=>x.riesgo&&x[k].preseleccion.length>0).length,consensosPreseleccionConSeleccion:fs.filter(x=>x.consensoPreseleccion&&x[k].preseleccion.length>0).length});
  return [brazo,{argumentos:confusion(f.map(x=>({referencia:x.ref.argumentos,detectado:x.argumentos.detectado}))),cardinalidad:confusion(f.map(x=>({referencia:x.ref.cardinalidad,detectado:x.cardinalidad.detectado}))),focales:64,argumentosDetectados:f.filter(x=>x.argumentos.detectado).length,divisionDetectada:f.filter(x=>x.cardinalidad.detectado).length,capturasSinCoberturaArgumentos:f.filter(x=>x.argumentos.sinCobertura.length).length,control:celda("control"),r3:celda("r3"),capturasProtegidas:fs.filter(x=>x.r3.evidencia.length).length,accionesRetiradas:fs.reduce((s,x)=>s+x.r3.retiradas.length,0),capturasFielesConRetirada:fs.filter(x=>x.juicioOriginal==="fiel"&&x.r3.retiradas.length).length,consensosMitigados:fs.filter(x=>x.riesgoPreseleccionMitigado).map(x=>x.posicion),nuevasSelecciones:fs.flatMap(x=>x.r3.nuevasSelecciones.map(i=>({posicion:x.posicion,indice:i}))),normalizadorReasignoFusion:fs.filter(x=>x.r3.capas.normalizadorReasignoFusion).map(x=>x.posicion)}];
 }));
 const pares=filas.filter(x=>x.brazo==="estructural").map(x=>{const y=filas.find(f=>f.par===x.par&&f.brazo==="r2b")!;return {par:x.par,estructural:x.posicion,r2b:y.posicion,diferenciaPreseleccionControl:y.control.preseleccion.length-x.control.preseleccion.length,diferenciaPreseleccionR3:y.r3.preseleccion.length-x.r3.preseleccion.length,retiradasEstructural:x.r3.retiradas.length,retiradasR2B:y.r3.retiradas.length};});
 expect(pares.length).toBe(65);
 const resumen={version:"R3-propuesta-1",originales:130,observacionesFactoriales:260,parejas:65,codigoGitBlob:frozen,proveedor:0,brazos,F14:filas.filter(x=>x.fuente==="F14").map(x=>({posicion:x.posicion,brazo:x.brazo,control:x.control,r3:{acciones:x.r3.acciones,preseleccion:x.r3.preseleccion,revision:x.r3.revision,evidencia:x.r3.evidencia}})),nota:"Precisión condicional a etiquetas disponibles, no generalización; no se recertifican títulos modificados ni se elimina alerta original. R3 es una propuesta, no candidata."};
 mkdirSync("/tmp/r3-factorial",{recursive:true});writeFileSync("/tmp/r3-factorial/FACTORIAL-R3.json",JSON.stringify({resumen,filas,pares},null,2)+"\n");
 writeFileSync("/tmp/r3-factorial/RESUMEN-R3.json",JSON.stringify(resumen,null,2)+"\n");
 console.log("R3_FACTORIAL",JSON.stringify(resumen));
 console.log("R3_HALLAZGOS",JSON.stringify(filas.filter(x=>x.r3.evidencia.length||x.ref.argumentos==="positivo"||x.ref.cardinalidad==="positivo"||x.consensoPreseleccion).map(x=>({p:x.posicion,par:x.par,b:x.brazo,a:x.ref.argumentos,c:x.ref.cardinalidad,detectaA:x.argumentos.detectado,detectaC:x.cardinalidad.detectado,e:x.r3.evidencia,retira:x.r3.retiradas,mitiga:x.riesgoPreseleccionMitigado}))));
});
