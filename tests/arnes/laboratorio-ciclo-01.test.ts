import {describe,it,expect} from "vitest";
import {responsablePropio} from "../../src/core/usecases/laboratorio-ciclo-01";
import casos from "../../evals/l6-ciclo-01-fixtures.json";
describe("L6 C01 microensayo controlado (no Gemini)",()=>{it("mide cobertura y falsos positivos sin adoptar",()=>{const r=casos.map(c=>responsablePropio(c.texto,c.titulo,"A",c.quien,c.tipo,c.total));expect(r.filter((v,i)=>v===casos[i].esperado)).toHaveLength(19);expect(r.filter((v,i)=>v!==null&&v!==casos[i].esperado)).toHaveLength(0);});});

import contraste from "../../evals/l6-c01-contraste-offline-2026-12-07.json";
describe("C01 congelada: contraste offline nuevo de proyecciones construidas",()=>{
 it("reproduce aciertos, errores persistentes y ausencia observada de atribuciones inseguras",()=>{
  const filas=contraste.casos.map(c=>({...c,resultado:responsablePropio(c.texto,c.titulo,"A",c.quien,c.tipo,c.total)}));
  expect(filas).toHaveLength(18);
  expect(filas.filter(c=>c.quien===c.esperado)).toHaveLength(9);
  expect(filas.filter(c=>c.resultado===c.esperado)).toHaveLength(13);
  expect(filas.filter(c=>c.quien===c.esperado&&c.resultado!==c.esperado)).toHaveLength(0);
  expect(filas.filter(c=>c.resultado!==null&&c.resultado!==c.esperado)).toHaveLength(0);
  expect(filas.filter(c=>c.resultado!==c.esperado).map(c=>c.id)).toEqual([5,6,12,13,18]);
 });
});
