// L-4: resumen de lo que corrigió la persona y validación de lo que se guarda.
import {describe,it,expect} from "vitest";
import {resumirEvaluacion,evaluacionLaboratorio,indicadores,POR_DEFINIR} from "../../src/core/usecases/laboratorio-evaluacion";

const f=(o:Record<string,unknown>={})=>({id:"1",tipo:"tarea" as const,titulo:"Pagar liceo",persona:"Julieta",quien:null,ambito:"Pagos",cuando:null,recurrencia:null,porRevisar:false,esPago:true,monto:null,...o});

describe("L-4 resumen",()=>{
 it("cuenta campos y tareas corregidas, y descartes",()=>{
  const r=resumirEvaluacion([f(),f({id:"2",titulo:"Otra"})],[f({quien:"Simón",monto:"50.000"}),f({id:"2",titulo:"Otra"})],{"1":"confirmada","2":"descartada"});
  expect(r).toMatchObject({tareas:2,tareas_corregidas:1,campos_corregidos:2,descartadas:1});
  expect(r.final[0].cambios).toEqual(["quien","monto"]);
  expect(r.final[1].estado).toBe("descartada");
 });
 it("«Por definir» cuenta como respuesta, no como corrección vacía",()=>{
  const r=resumirEvaluacion([f()],[f({quien:POR_DEFINIR})],{"1":"confirmada"});
  expect(r.final[0].cambios).toEqual(["quien"]);
 });
});

describe("L-4 validación",()=>{
 const base={familiaId:"4efdb5f9-1ca2-4d7f-9acc-628e01ce3760",texto:"x",modelo:"gemini-3.5-flash-lite",propuesta:[f()],final:[f()],estados:{"1":"confirmada"},veredicto:"bien",falto:""};
 it("acepta una evaluación bien formada",()=>{expect(evaluacionLaboratorio.safeParse(base).success).toBe(true);});
 it("rechaza veredictos desconocidos, tareas abiertas y textos largos",()=>{
  expect(evaluacionLaboratorio.safeParse({...base,veredicto:"quizas"}).success).toBe(false);
  expect(evaluacionLaboratorio.safeParse({...base,estados:{"1":"abierta"}}).success).toBe(false);
  expect(evaluacionLaboratorio.safeParse({...base,falto:"a".repeat(501)}).success).toBe(false);
 });
});

describe("L-4 indicador",()=>{
 it("fiel = «bien» sin correcciones ni descartes",()=>{
  const r=indicadores([{veredicto:"bien",campos_corregidos:0,descartadas:0},{veredicto:"bien",campos_corregidos:2,descartadas:0},{veredicto:"no",campos_corregidos:0,descartadas:1}]);
  expect(r).toEqual({total:3,fieles:1,porcentaje:33});
  expect(indicadores([])).toEqual({total:0,fieles:0,porcentaje:0});
 });
});
