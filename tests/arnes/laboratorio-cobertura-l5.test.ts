import {describe,it,expect} from "vitest";
import {resumirAprendizaje} from "../../src/core/usecases/laboratorio-aprendizaje";
import {coberturaL5} from "../../src/core/usecases/laboratorio-cobertura-l5";
const f={version_prompt:"7.5",modelo:"lite",veredicto:"bien",campos_corregidos:0,descartadas:0,final:[{estado:"confirmada",medicion:{version:"7.5",grave:"no",interpretacionMs:100,revisionMs:200,interaccionesRevision:1,guardadoMs:70,intentosEnvio:1,confirmacionesRevision:1,clicsHastaCerrarRevision:1}}]};
describe("L5 cobertura sin telemetría adicional",()=>{
 it("muestra denominadores y no imputa históricos",()=>{
  const [g]=resumirAprendizaje([f,{...f,final:[]}]);
  expect(coberturaL5(g)).toMatchObject({total:2,dimensiones:{recibo:{medidos:1,sinDato:1,proporcion:.5}},completa:false,muestraMinima:false,abandono:null,unToqueFisico:null});
 });
 it("distingue cobertura completa de certificación de rendimiento",()=>{
  const [g]=resumirAprendizaje(Array.from({length:30},()=>f));
  expect(coberturaL5(g)).toMatchObject({total:30,completa:true,muestraMinima:true,abandono:null,unToqueFisico:null});
 });
 it("rechaza denominadores imposibles",()=>{
  const [g]=resumirAprendizaje([f]);
  expect(()=>coberturaL5({...g,guardadosMedidos:2})).toThrow("COBERTURA_INVALIDA");
 });
});
