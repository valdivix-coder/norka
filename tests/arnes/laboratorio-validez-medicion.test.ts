// Validez de la medición L5 (auditoría 7-dic-2026). Sin datos reales ni proveedor.
import {describe,it,expect} from "vitest";
import {resumirEvaluacion,sinDatoRespondido,indicadores,POR_DEFINIR,PENDIENTE} from "../../src/core/usecases/laboratorio-evaluacion";
import {resumirAprendizaje,agruparPorVersion,nivelObservado} from "../../src/core/usecases/laboratorio-aprendizaje";

const f=(o:Record<string,unknown>={})=>({id:"1",tipo:"tarea" as const,titulo:"Pagar el furgón",persona:"Lía",quien:null,ambito:"Pagos y finanzas",cuando:null,recurrencia:null,porRevisar:false,esPago:true,monto:null,...o});

describe("«Por definir» y «Dejar pendiente» sobre datos vacíos",()=>{
 it("son respuestas sin dato, no cambios de significado",()=>{
  expect(sinDatoRespondido(f(),f({quien:POR_DEFINIR,monto:PENDIENTE}))).toEqual(["quien","monto"]);
 });
 it("corregir un nombre propuesto o completar un dato sí altera el significado",()=>{
  expect(sinDatoRespondido(f({quien:"Ana"}),f({quien:POR_DEFINIR}))).toEqual([]);
  expect(sinDatoRespondido(f(),f({quien:"Ana",monto:"20.000"}))).toEqual([]);
 });
 it("el registro conserva la interacción en cambios y la marca aparte",()=>{
  const r=resumirEvaluacion([f()],[f({quien:POR_DEFINIR})],{"1":"confirmada"});
  expect(r.final[0].cambios).toEqual(["quien"]);
  expect(r.final[0].sinDato).toEqual(["quien"]);
  expect(r.campos_corregidos).toBe(1);
 });
});

describe("fidelidad estricta y sin pendientes",()=>{
 const base={version_prompt:"7.5",modelo:"lite",veredicto:"bien",campos_corregidos:1,descartadas:0,falto:null};
 it("la estricta no cambia; la nueva excluye solo respuestas sin dato",()=>{
  const nueva={...base,final:[{id:"1",quien:POR_DEFINIR,monto:null,cambios:["quien"],sinDato:["quien"]}]};
  const [g]=resumirAprendizaje([nueva]);
  expect(g).toMatchObject({fieles:0,fielesSinPendientes:1,conRevision:1});
 });
 it("en registros previos usa la propuesta guardada; sin ella no imputa",()=>{
  const previo={...base,propuesta:[{id:"1",quien:null,monto:null}],final:[{id:"1",quien:POR_DEFINIR,monto:null,cambios:["quien"]}]};
  const sinPropuesta={...base,final:[{id:"1",quien:POR_DEFINIR,monto:null,cambios:["quien"]}]};
  expect(resumirAprendizaje([previo])[0].fielesSinPendientes).toBe(1);
  expect(resumirAprendizaje([sinPropuesta])[0].fielesSinPendientes).toBe(0);
 });
 it("un comentario en «Faltó algo» o un veredicto distinto de «bien» siguen impidiendo la fidelidad",()=>{
  const fila={...base,final:[{id:"1",cambios:["quien"],sinDato:["quien"]}]};
  expect(resumirAprendizaje([{...fila,falto:"faltó el monto"}])[0].fielesSinPendientes).toBe(0);
  expect(resumirAprendizaje([{...fila,veredicto:"en_parte"}])[0].fielesSinPendientes).toBe(0);
 });
});

describe("nivel por versión del intérprete",()=>{
 const fila=(modelo:string)=>({version_prompt:"7.5",modelo,veredicto:"bien",campos_corregidos:0,descartadas:0,final:[{cambios:[],medicion:{version:"7.5",interpretacionMs:1,revisionMs:1,grave:"no",origen:"indeterminado"}}]});
 it("suma los modelos de respaldo de una misma versión y no mezcla versiones",()=>{
  const grupos=resumirAprendizaje([...Array.from({length:20},()=>fila("lite")),...Array.from({length:10},()=>fila("hydrogen")),{...fila("lite"),version_prompt:"8"}]);
  expect(grupos.map(nivelObservado)).toEqual([0,0,0]);
  const v=agruparPorVersion(grupos);
  expect(v).toHaveLength(2);
  expect(v[0]).toMatchObject({version:"7.5",total:30,fieles:30,gravedadEvaluada:30,modelo:"hydrogen + lite"});
  expect(nivelObservado(v[0])).toBe(3);
  expect(grupos[0].total).toBe(20);
 });
});

describe("«¿Faltó alguna acción?» explícito y un toque para lotes",()=>{
 const m=(o:Record<string,unknown>)=>({version:"7.5",interpretacionMs:1,revisionMs:1,grave:"no",origen:"indeterminado",...o});
 const fila=(o:Record<string,unknown>,med:Record<string,unknown>,n=1)=>({version_prompt:"7.5",modelo:"lite",veredicto:"bien",campos_corregidos:0,descartadas:0,falto:"comentario general",final:Array.from({length:n},(_,i)=>({id:String(i),estado:"confirmada",cambios:[],...(i===0?{medicion:m(med)}:{})})),...o});
 it("con «No faltó nada», un comentario no anula la fidelidad; con «Sí, faltó algo», sí",()=>{
  expect(resumirAprendizaje([fila({},{faltoAccion:"no"})])[0].fieles).toBe(1);
  expect(resumirAprendizaje([fila({},{faltoAccion:"si"})])[0].fieles).toBe(0);
  expect(resumirAprendizaje([fila({falto:""},{faltoAccion:"si"})])[0].fieles).toBe(0);
 });
 it("sin respuesta explícita (registros previos) se conserva la regla anterior",()=>{
  expect(resumirAprendizaje([fila({},{})])[0].fieles).toBe(0);
  expect(resumirAprendizaje([fila({falto:""},{})])[0].fieles).toBe(1);
 });
 it("«Confirmar las N» en una activación cuenta como un toque; confirmar de a una no",()=>{
  const lote=fila({},{clicsHastaCerrarRevision:1,confirmacionesRevision:3},3);
  const deAUna=fila({},{clicsHastaCerrarRevision:3,confirmacionesRevision:3},3);
  const incompleto=fila({},{clicsHastaCerrarRevision:1,confirmacionesRevision:1},3);
  expect(resumirAprendizaje([lote,deAUna,incompleto])[0]).toMatchObject({cierresMedidos:3,cierresUnaActivacion:1});
 });
 it("el indicador inmediato usa la respuesta explícita cuando existe",()=>{
  const base={veredicto:"bien",campos_corregidos:0,descartadas:0,falto:"nota"};
  expect(indicadores([{...base,final:[{medicion:{faltoAccion:"no"}}]},base])).toMatchObject({total:2,fieles:1});
 });
});
