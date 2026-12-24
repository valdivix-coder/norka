import {afterEach,describe,expect,it,vi} from "vitest";
import {colorGuia,colorSugerido,normalizarColor,rellenoPersona,trazoPersona} from "../../src/core/usecases/color-persona";
import {reiniciarHaptica,vibrar,vibrarPaso} from "../../src/data/haptica";

describe("color de cada persona",()=>{
 it("solo acepta los ocho de la guía 4.4",()=>{
  for(let n=1;n<=8;n++)expect([normalizarColor(`persona-${n}`),normalizarColor(`var(--persona-${n})`)]).toEqual([`persona-${n}`,`persona-${n}`]);
  for(const c of ["","persona-0","persona-9","#7bd88f","#000000","red","url(x)","var(--fondo)"])expect(normalizarColor(c)).toBeNull();
 });
 it("un color libre guardado antes se ve como el más parecido de la guía; nada desconocido llega a la pantalla",()=>{
  expect([colorGuia("#2DD4BF"),colorGuia("#1e90ff"),colorGuia("#ff0000"),colorGuia("#7ad68e")]).toEqual(["persona-7","persona-2","persona-4","persona-3"]);
  for(const c of ["url(x)","#12345g","persona-9"])expect(rellenoPersona(c)).toBe("var(--persona-1)");
  expect(trazoPersona("persona-2")).toBe("var(--persona-2-trazo)");
 });
 it("propone un color sin usar y deja rosa y celeste para el final",()=>{
  expect(colorSugerido([])).toBe("persona-3");expect(colorSugerido(["var(--persona-3)","persona-6"])).toBe("persona-8");
  const usados:string[]=[];for(let i=0;i<8;i++)usados.push(colorSugerido(usados));
  expect(usados.slice(-2)).toEqual(["persona-2","persona-1"]);expect(new Set(usados).size).toBe(8);
  expect(normalizarColor(colorSugerido(usados))).not.toBeNull();
 });
});

describe("háptica por escalón",()=>{
 afterEach(()=>{vi.unstubAllGlobals();reiniciarHaptica();});
 it("vibra 10 ms por paso, como mucho cada 60 ms, sin gastar el turno de las demás",()=>{
  const vibrate=vi.fn(()=>true);vi.stubGlobal("navigator",{vibrate});reiniciarHaptica();
  expect([vibrarPaso(1000),vibrarPaso(1030),vibrarPaso(1060)]).toEqual([true,false,true]);
  expect(vibrar(1061)).toBe(true);expect(vibrar(1200)).toBe(false);
  expect(vibrate.mock.calls).toEqual([[10],[10],[10]]);
 });
});
