import {describe,it,expect} from "vitest";
import {consolidarContrasteL6} from "../../src/core/usecases/laboratorio-consolidar-l6";
import type {AccionSemantica} from "../../src/core/usecases/laboratorio-fidelidad-semantica";
const a:AccionSemantica={intencion:"pagar",objeto:"cuota",responsable:"A",beneficiario:"B",ambito:"colegio",fecha:null,hora:null,monto:"1000 CLP",recurrencia:null,condicion:null,pendiente:false};
const caso={id:"L6-00000001",estrato:"propia",estado:"evaluado" as const,referencia:[a],base:[{...a,responsable:null}],candidata:[a],parejasBase:[[0,0]] as const,parejasCandidata:[[0,0]] as const};
describe("L6 consolidación de contraste",()=>{
 it("conserva no evaluables y denominadores por estrato",()=>{
  const r=consolidarContrasteL6([caso,{id:"L6-00000002",estrato:"condicion",estado:"no_evaluable"}]);
  expect(r.total).toMatchObject({total:2,evaluados:1,noEvaluables:1,baseFiel:0,candidataFiel:1,mejoras:1});
  expect(r.estratos[1]).toMatchObject({estrato:"condicion",total:1,evaluados:0,noEvaluables:1});
  expect(r.campos.responsable).toEqual({base:{correctos:0,total:1},candidata:{correctos:1,total:1}});
  expect(r.campos.hora.base.total).toBe(0);
 });
 it("expone regresión parcial aunque ambos brazos sean incorrectos",()=>{
  const r=consolidarContrasteL6([{...caso,candidata:[{...a,monto:null}]}]);
  expect(r.total).toMatchObject({baseFiel:0,candidataFiel:0,regresiones:0,regresionesParciales:1,alertasCriticas:1});
 });
 it("no oculta omisiones tras métricas de campos emparejados",()=>{
  const r=consolidarContrasteL6([{...caso,candidata:[],parejasCandidata:[]}]);
  expect(r.total).toMatchObject({candidataOmitidas:1,regresionesParciales:1,alertasCriticas:1});
  expect(r.campos.responsable.candidata.total).toBe(0);
 });
 it("rechaza casos duplicados y entradas vacías",()=>{
  expect(()=>consolidarContrasteL6([caso,caso])).toThrow("CASO_INVALIDO");
  expect(()=>consolidarContrasteL6([])).toThrow("CONTRASTE_VACIO");
 });
});
