import {readFileSync} from "node:fs";
import {describe,expect,it} from "vitest";
import {calcularCarga,titularQueAcerca,type IntegranteCarga,type TareaCarga} from "../../src/core/usecases/carga";
import {plantillas as m} from "../../src/mensajes/es-CL";
const HOY="2026-12-23",cor=(id:string,objetivo:number):IntegranteCarga=>({id,participacion:"corresponsable",objetivo}),apoyo:IntegranteCarga={id:"eva",participacion:"apoyo",objetivo:null};
const hecha=(cerradaPor:string,minutos:number):TareaCarga=>({estado:"hecha",minutos,cerradaPor,cerradaEn:"2026-12-20T15:00:00Z",titularId:null});
const marca=(i:IntegranteCarga[],t:TareaCarga[],yo="ana")=>titularQueAcerca(calcularCarga(i,t,HOY),yo),dos=[cor("ana",50),cor("pablo",50)];
describe("§7.1 · titular marcado al activar una plantilla",()=>{
 it("marca a quien está más por debajo de lo acordado, sea quien sea que activa",()=>{
  const t=[hecha("ana",70),hecha("pablo",30)];expect(marca(dos,t)).toBe("pablo");expect(marca(dos,t,"pablo")).toBe("pablo");
  expect(marca([cor("ana",80),cor("pablo",20)],[hecha("ana",60),hecha("pablo",40)])).toBe("ana");
 });
 it("no marca a nadie si no hay datos, si calza con lo acordado o si hay un solo corresponsable",()=>{
  expect(marca(dos,[])).toBeNull();expect(marca(dos,[hecha("ana",50),hecha("pablo",50)])).toBeNull();expect(marca([cor("ana",100),apoyo],[hecha("eva",50)])).toBeNull();
 });
 it("un apoyo no ve la marca ni es marcado",()=>{
  const t=[hecha("ana",70),hecha("pablo",30),hecha("eva",5)];expect(marca([...dos,apoyo],t,"eva")).toBeNull();expect(marca([...dos,apoyo],t)).toBe("pablo");
 });
 it("el texto habla del reparto, no de la conducta de nadie",()=>{
  for(const t of [m.sugerido(null),m.sugerido("Pablo")]){expect(t).toContain("el reparto se acerca a lo acordado");expect(t).not.toMatch(/debe|falta|menos|%/);}
 });
 it("marcar no activa nada: solo el toque llama a la acción",()=>{
  const c=readFileSync("src/components/familia/PlantillasFamilia.tsx","utf8");expect(c).not.toContain("useEffect");expect(c.match(/activarPlantillaAccion\(/g)).toHaveLength(1);
 });
});
