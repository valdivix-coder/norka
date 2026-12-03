// L2-R1 (PROPUESTA-L2-PERSONA-VISIBLE, opción A): la persona asignada se ve siempre en el resultado de la captura.
import {describe,it,expect} from "vitest";
import {readFileSync} from "node:fs";
import {captura} from "../../src/mensajes/es-CL";
describe("L2-R1 persona asignada visible",()=>{
 it("nombra a la persona o dice explícitamente que no hay",()=>{
  expect(captura.paraPersona("Amaro")).toBe("Para Amaro");
  expect(captura.paraPersona("El hogar")).toBe("Para El hogar");
  expect(captura.paraPersona(null)).toBe("Sin persona asignada");
 });
 it("el resultado muestra la persona en cada fila cuando la interpretación la trae",()=>{
  const c=readFileSync("src/components/familia/ResultadoCaptura.tsx","utf8");
  expect(c).toMatch(/persona\?:string\|null/);
  expect(c).toMatch(/textos\.paraPersona\(fila\.persona\)/);
 });
});
