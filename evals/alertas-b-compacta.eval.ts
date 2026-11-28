// Auditoría adicional; copia del cargador congelado de replay-v7-8.eval.ts (6263d1f), sin alterar la evaluación original.
import {test,expect} from "vitest";
import {readFileSync,writeFileSync} from "node:fs";
import {cargarFixtures} from "./replay-validadores";
import {validarV76} from "../src/core/usecases/validar-interpretacion-v7-6";
import {validarV782} from "../src/core/usecases/validar-interpretacion-v7-8-2";
import {preseleccionV782} from "../src/laboratorio/preseleccion-v7-8-2";
import {medirInvariantes782} from "./metricas-semanticas-v7-8-2";
import {validarV783} from "../src/core/usecases/validar-interpretacion-v7-8-3";
import {preseleccionV783} from "../src/laboratorio/preseleccion-v7-8-3";
import {medirInvariantes783} from "./metricas-semanticas-v7-8-3";
import {iniciarRevision} from "../src/laboratorio/motor-revision-universal";
import {capa} from "./comparacion-v7-2";
import {solicitudV782,instruccionesCapturaV782} from "../src/data/solicitud-v7-8-2";
import {instruccionesCapturaV78} from "../src/data/prompt-captura-v7-8";
import {solicitudV78} from "../src/data/gemini-sintetico-v7-8";
import {medirSemantica78} from "./metricas-semanticas-v7-8";
import {prepararDesarrollo77} from "./preparar-desarrollo-v7-7";
import {createHash} from "node:crypto";
import {medirAcciones77} from "./metricas-acciones-v7-7";
import {contratoInterpretacion,type Interpretacion} from "../src/core/contracts/interpretacion";
import type {SalidaInternaV71} from "../src/core/contracts/interpretacion-interna-v7-1";
type Ctx=Parameters<typeof validarV76>[1];
type Caso={fuente:string;id:number;version:string;ctx:Ctx;interna:SalidaInternaV71;bruta:Interpretacion;esperado:Interpretacion};
test("Inventario de alertas históricas sin nuevas generaciones",()=>{
 const casos:Caso[]=[];
 for(const f of cargarFixtures())for(const c of f.casos)for(const [version,b] of Object.entries(c.brazos)){
  if(version==="6.0"||b.estado!=="valida"||!b.brutaInterna||!b.bruta)continue;
  casos.push({fuente:f.fuente.run,id:c.id,version,ctx:{fecha:f.contexto.fecha,texto:c.texto,personas:f.contexto.personas_a_cargo,integrantes:f.contexto.integrantes,ambitos:f.contexto.ambitos,autor:f.contexto.autor},interna:b.brutaInterna,bruta:b.bruta,esperado:c.esperado});
 }
 const antiguos=casos.length;
 const c73=JSON.parse(readFileSync("evals/desarrollo-v7-3.json","utf8"));
 const j=JSON.parse(readFileSync("/tmp/replay-v73/salida-eval-v7-3.json","utf8"));
 expect(j.corpus).toBe("desarrollo-v7-3");expect(j.resumen.modo).toBe("desarrollo");
 for(const d of j.detalle){
  if(d.version==="6.0"||d.estado!=="valida"||!d.brutaInterna||!d.bruta)continue;
  const c=c73.casos.find((x:{id:number})=>x.id===d.id);
  casos.push({fuente:"45994191002",id:d.id,version:d.version,ctx:{fecha:c73.fecha,texto:c.texto,personas:c73.personas_a_cargo,integrantes:c73.integrantes,ambitos:c73.ambitos,autor:c73.autor},interna:d.brutaInterna,bruta:d.bruta,esperado:c.esperado});
 }
 for(const [dir,archivo,corpus,fuente] of [["v74","salida-eval-v7-4.json","desarrollo-v7-4","46034647175"],["v75","salida-eval-v7-5.json","desarrollo-v7-5","46037265864"],["resistencia","salida-eval-v7-5.json","desarrollo-v7-4","46039721333"]]){
 const j=JSON.parse(readFileSync("/tmp/replay-"+dir+"/"+archivo,"utf8")),c=JSON.parse(readFileSync("evals/"+corpus+".json","utf8"));
 expect(j.corpus).toBe(corpus);expect(j.resumen.modo).toBe("desarrollo");expect(j.resumen.comparacionCompleta).toBe(true);
 for(const d of j.detalle){if(d.version==="6.0"||d.estado!=="valida"||!d.brutaInterna||!d.bruta)continue;const q=c.casos.find((x:{id:number})=>x.id===d.id);casos.push({fuente,id:d.id,version:d.version,ctx:{fecha:c.fecha,texto:q.texto,personas:c.personas_a_cargo,integrantes:c.integrantes,ambitos:c.ambitos,autor:c.autor},interna:d.brutaInterna,bruta:d.bruta,esperado:q.esperado});}
 }
 expect(antiguos).toBe(61);expect(casos.length).toBe(173);

 const bytes=readFileSync("/tmp/replay-b77/salida-b-v7-7.json");
 expect(createHash("sha256").update(bytes).digest("hex")).toBe("94b2bea38f0a847fd077950b53166eac973c6874084da73140bffded99ff58ad");
 const jB=JSON.parse(bytes.toString("utf8"));expect(jB.parada).toBe("F14:alerta_candidata");expect(jB.resumen.validas).toBe(14);
 const preparacion=prepararDesarrollo77();
 for(const f of jB.filas){if(f.estado!=="valida")continue;const x=preparacion.entradas.find(x=>x.id===f.id)!;expect(x.local).toBe(false);const q=x.corpus.casos[0],c=x.corpus;casos.push({fuente:"B77",id:q.id,version:"7.7",ctx:{fecha:c.fecha,texto:q.texto,personas:c.personas_a_cargo,integrantes:c.integrantes,ambitos:c.ambitos,autor:c.autor},interna:f.datos.interna,bruta:f.datos.bruta,esperado:q.esperado});}
 expect(casos.length).toBe(187);


 const medir=(c:Caso,nueva:boolean)=>{
  const r=nueva?validarV783(structuredClone(c.interna),c.ctx):validarV782(structuredClone(c.interna),c.ctx),a=contratoInterpretacion.parse(r.publica);
  const ids=(xs:readonly string[],p:string)=>xs.map((nombre,i)=>({nombre,id:p+i}));
  const integrantes=ids(c.ctx.integrantes,"i"),autorId=integrantes.find(x=>x.nombre===c.ctx.autor)!.id;
  const ctx={texto:c.ctx.texto,autorId,personas:ids(c.ctx.personas,"p"),ambitos:ids(c.ctx.ambitos,"a"),integrantes};
  const m=medirAcciones77(a,c.esperado),s=medirSemantica78(a,c.esperado,ctx),k=capa(a,c.esperado);
  const seleccion=nueva?preseleccionV783(iniciarRevision(a,ctx)!):preseleccionV782(iniciarRevision(a,ctx)!);
  return {estricta:k.estricta,principal:k.principal,correctas:m.correctas,sustituidas:m.sustituidas,n:a.elementos.length,listas:s.listas,listasError:s.listasConErrorAmpliado,pre:seleccion.length,preError:s.detalles.filter(d=>seleccion.includes(d.indice)&&!d.coincidente).length,preErrores:s.detalles.filter(d=>seleccion.includes(d.indice)&&!d.coincidente).map(d=>d.indice),confianza:s.excesoConfianza,elipsis:s.titulosElipticos,ajustes:r.ajustes.filter(x=>x.motivo.startsWith("v783_")),invariantes:nueva?medirInvariantes783(a,c.esperado):medirInvariantes782(a,c.esperado),excesoOperativo:s.detalles.filter(d=>d.excesoConfianza&&d.lista).length,excesoNominal:s.detalles.filter(d=>d.excesoConfianza&&!d.lista).length,a};
 };
 const pares=casos.map(c=>({fuente:c.fuente,id:c.id,version:c.version,antes:medir(c,false),despues:medir(c,true)}));
 const resumen=(p:typeof pares,v:"antes"|"despues")=>p.reduce((s,x)=>{const a=x[v];return {respuestas:s.respuestas+1,estricta:s.estricta+ +a.estricta,principal:s.principal+ +a.principal,correctas:s.correctas+a.correctas,acciones:s.acciones+a.n,listas:s.listas+a.listas,listasError:s.listasError+a.listasError,pre:s.pre+a.pre,preError:s.preError+a.preError,confianza:s.confianza+a.confianza,elipsis:s.elipsis+a.elipsis};},{respuestas:0,estricta:0,principal:0,correctas:0,acciones:0,listas:0,listasError:0,pre:0,preError:0,confianza:0,elipsis:0});
 const h=pares.slice(0,173),b=pares.slice(173),ha=resumen(h,"antes"),hd=resumen(h,"despues"),ba=resumen(b,"antes"),bd=resumen(b,"despues");
 const regresiones=pares.filter(x=>x.antes.estricta&&!x.despues.estricta||x.antes.principal&&!x.despues.principal||x.antes.correctas>x.despues.correctas||x.antes.n!==x.despues.n||x.antes.sustituidas<x.despues.sustituidas);
 const activaciones=pares.flatMap(x=>x.despues.ajustes.map(a=>({fuente:x.fuente,id:x.id,version:x.version,...a})));
 const alertasDetalle=pares.flatMap((x,i)=>x.despues.invariantes.detalles.filter(d=>d.diferencias.includes("beneficiario" as never)).map(d=>{
 const actual=x.despues.a.elementos[d.indice],referencia=casos[i].esperado.elementos[d.esperado];
 return {fuente:x.fuente,id:x.id,version:x.version,indice:d.indice,texto:casos[i].ctx.texto,actual,referencia,personaCampoIgual:actual.persona_a_cargo===referencia.persona_a_cargo,lista:iniciarRevision(x.despues.a,{texto:casos[i].ctx.texto,autorId:"i"+casos[i].ctx.integrantes.indexOf(casos[i].ctx.autor),personas:casos[i].ctx.personas.map((nombre,i)=>({nombre,id:"p"+i})),ambitos:casos[i].ctx.ambitos.map((nombre,i)=>({nombre,id:"a"+i})),integrantes:casos[i].ctx.integrantes.map((nombre,i)=>({nombre,id:"i"+i}))})!.items[d.indice].borrador.estado==="lista",preseleccion:preseleccionV783(iniciarRevision(x.despues.a,{texto:casos[i].ctx.texto,autorId:"i"+casos[i].ctx.integrantes.indexOf(casos[i].ctx.autor),personas:casos[i].ctx.personas.map((nombre,i)=>({nombre,id:"p"+i})),ambitos:casos[i].ctx.ambitos.map((nombre,i)=>({nombre,id:"a"+i})),integrantes:casos[i].ctx.integrantes.map((nombre,i)=>({nombre,id:"i"+i}))})!).includes(d.indice)};
 }));
 const alertasResumen={total:alertasDetalle.length,camposPersonaIguales:alertasDetalle.filter(d=>d.personaCampoIgual).length,camposPersonaDistintos:alertasDetalle.filter(d=>!d.personaCampoIgual).length,listas:alertasDetalle.filter(d=>d.lista).length,preseleccionadas:alertasDetalle.filter(d=>d.preseleccion).length,estado:"inventario diagnóstico; no equivale a adjudicación"};
 writeFileSync("/tmp/alertas-beneficiario-b-compacta.json",JSON.stringify({resumen:alertasResumen,detalle:alertasDetalle},null,2));
 console.log("ALERTAS_BENEFICIARIO_HISTORICAS",JSON.stringify(alertasResumen));
 expect(alertasDetalle.length).toBe(62);
 const resultado={excesos:{antes:{operativos:pares.reduce((n,p)=>n+p.antes.excesoOperativo,0),nominales:pares.reduce((n,p)=>n+p.antes.excesoNominal,0)},despues:{operativos:pares.reduce((n,p)=>n+p.despues.excesoOperativo,0),nominales:pares.reduce((n,p)=>n+p.despues.excesoNominal,0)}},preErrores:pares.filter(x=>x.despues.preError).map(x=>({fuente:x.fuente,id:x.id,version:x.version,indices:x.despues.preErrores})),invariantes:pares.map(x=>({fuente:x.fuente,id:x.id,version:x.version,antes:x.antes.invariantes,despues:x.despues.invariantes})),historico:{antes:ha,despues:hd},b:{antes:ba,despues:bd},regresiones:regresiones.map(x=>({fuente:x.fuente,id:x.id,version:x.version})),activaciones,solicitudes:0,caracteres:{v78:instruccionesCapturaV78.length,v782:instruccionesCapturaV782.length}};
 writeFileSync("/tmp/replay-v783-b-compacta.json",JSON.stringify(resultado,null,2));
 console.log("REPLAY_V783_HISTORICO",JSON.stringify({historico:resultado.historico,b:resultado.b,regresiones:resultado.regresiones}));
 expect(ha).toMatchObject({respuestas:173,estricta:156,acciones:255,listas:165,listasError:0,pre:78,preError:0});
 expect(ba).toMatchObject({respuestas:14,estricta:14,acciones:17,preError:0});
 expect(regresiones).toEqual([]);
 expect(hd.preError+bd.preError).toBe(0);
 expect(hd.pre+bd.pre).toBeGreaterThan(0);
 expect(hd.listasError+bd.listasError).toBeLessThanOrEqual(ha.listasError+ba.listasError);
 for(const x of preparacion.entradas.filter(x=>!x.local)){
  const e=x.corpus.casos.map(y=>({id:y.id,texto:y.texto}));
  const a=solicitudV782(x.corpus,e),b=solicitudV78(x.corpus,e);
  expect(a).toEqual(b);
 }
 expect(preparacion.enviables).toBe(52);
});
