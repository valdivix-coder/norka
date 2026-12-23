import {afterEach,describe,expect,it,vi} from "vitest";
import {aHsv,colorSugerido,contraste,deHsv,normalizarColor,rellenoPersona,textoSobre,trazoPersona} from "../../src/core/usecases/color-persona";
import {reiniciarHaptica,vibrar,vibrarPaso} from "../../src/data/haptica";

describe("color de cada persona",()=>{
 it("acepta los ocho de la guía y cualquier #rrggbb; nada más",()=>{
  expect(normalizarColor("persona-7")).toBe("persona-7");
  expect(normalizarColor("var(--persona-3)")).toBe("persona-3");
  expect(normalizarColor("#A1B2C3")).toBe("#a1b2c3");
  for(const c of ["#000000","#ffffff"])expect(normalizarColor(c)).toBe(c);
  for(const c of ["","persona-9","#fff","red","#12345g","#123456;color:red","url(x)","var(--fondo)"])expect(normalizarColor(c)).toBeNull();
 });
 it("nunca deja pasar a la pantalla un valor desconocido",()=>{
  expect(rellenoPersona("url(x)")).toBe("var(--persona-1)");expect(rellenoPersona("#A1B2C3")).toBe("#a1b2c3");
 });
 it("ajusta el trazo libre para que se vea sobre cada fondo (3:1) y no toca el que ya se ve",()=>{
  for(let r=0;r<256;r+=51)for(let g=0;g<256;g+=51)for(let b=0;b<256;b+=51){
   const c="#"+[r,g,b].map(n=>n.toString(16).padStart(2,"0")).join("");
   const [claro,oscuro]=trazoPersona(c).match(/#[0-9a-f]{6}/g)!;
   expect(contraste(claro,"#f6f4fb")).toBeGreaterThanOrEqual(3);expect(contraste(oscuro,"#211e40")).toBeGreaterThanOrEqual(3);
   expect(contraste(c,textoSobre(c)??"#0b0a1a")).toBeGreaterThanOrEqual(4.5);
  }
  expect(trazoPersona("#2dd4bf")).toContain("#2dd4bf)");expect(trazoPersona("persona-2")).toBe("var(--persona-2-trazo)");
 });
 it("la rueda y el código dicen lo mismo, ida y vuelta",()=>{
  for(const c of ["#000000","#ffffff","#ff0000","#00ff00","#0000ff","#7bd88f","#123456","#c4a7ff","#ff00fe"])expect(deHsv(aHsv(c))).toBe(c);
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
