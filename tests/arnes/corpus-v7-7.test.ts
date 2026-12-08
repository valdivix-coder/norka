import {readFileSync} from "node:fs";
import {describe,it,expect} from "vitest";
import {contratoInterpretacion} from "../../src/core/contracts/interpretacion";
import type {Interpretacion} from "../../src/core/contracts/interpretacion";
type Caso={id:number;texto:string;grupos:string[];esperado:Interpretacion};
const desarrollo=JSON.parse(readFileSync("evals/desarrollo-v7-7.json","utf8")) as {casos:Caso[]};
function ventanas(texto:string):string[]{
 const palabras=texto.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().match(/[\p{L}\p{N}]+/gu)??[];
 return palabras.slice(0,Math.max(0,palabras.length-4)).map((_,i)=>palabras.slice(i,i+5).join(" "));
}
describe("V7.7: desarrollo sintético independiente",()=>{
 it("contiene al menos 20 recurrencias sin fecha y 10 controles con fecha explícita",()=>{
  const sin=desarrollo.casos.filter(c=>c.grupos.includes("recurrencia_sin_fecha"));
  const con=desarrollo.casos.filter(c=>c.grupos.includes("fecha_explicita"));
  expect(sin.length).toBeGreaterThanOrEqual(20);
  expect(con.length).toBeGreaterThanOrEqual(10);
  expect(sin.length+con.length).toBe(desarrollo.casos.length);
  expect(new Set(desarrollo.casos.map(c=>c.id)).size).toBe(desarrollo.casos.length);
  expect(new Set(desarrollo.casos.map(c=>c.texto)).size).toBe(desarrollo.casos.length);
  for(const c of desarrollo.casos){
   expect(contratoInterpretacion.safeParse(c.esperado).success,c.id.toString()).toBe(true);
   for(const e of c.esperado.elementos){
    expect(e.recurrencia).not.toBeNull();
    expect(e.plazo_fecha===null).toBe(c.grupos.includes("recurrencia_sin_fecha"));
   }
  }
  for(const grupo of [sin,con]){
   expect(grupo.some(c=>c.esperado.elementos.some(e=>e.plazo_hora!==null))).toBe(true);
   expect(grupo.some(c=>c.esperado.elementos.some(e=>e.plazo_hora===null))).toBe(true);
  }
 });
 it("detecta coincidencias de cinco palabras incluso con tildes, mayúsculas y puntuación",()=>{
  expect(ventanas("Árbol, UNO dos tres cuatro cinco")).toContain("arbol uno dos tres cuatro");
  expect(ventanas("uno dos tres cuatro")).toEqual([]);
 });
 it("no comparte cinco palabras consecutivas con el corpus oficial",()=>{
  const oficial=JSON.parse(readFileSync("evals/captura-cl.json","utf8")) as {casos:{texto:string}[]};
  const prohibidas=new Set(oficial.casos.flatMap(c=>ventanas(c.texto)));
  for(const c of desarrollo.casos){
   expect(ventanas(c.texto).some(v=>prohibidas.has(v)),`caso de desarrollo ${c.id}`).toBe(false);
  }
 });
});
