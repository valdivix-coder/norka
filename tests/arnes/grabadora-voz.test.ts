// Grabadora por voz del laboratorio: háptica (§9.5), umbral de cancelar (§9.2) y medidor real (sin onda inventada).
import {describe,it,expect,vi,afterEach} from "vitest";
import {vibrar,reiniciarHaptica} from "../../src/data/haptica";
import {nivelRms,MUESTRAS_ONDA} from "../../src/data/medir-voz";
import {codigoErrorVoz} from "../../src/data/voz-web";
import {desplazamientoCancelar,UMBRAL_CANCELAR} from "../../src/lib/gesto-voz";

afterEach(()=>{vi.unstubAllGlobals();reiniciarHaptica();});
describe("háptica",()=>{
 it("vibra 10 ms y respeta el máximo de una vez cada 250 ms",()=>{
  const vibrate=vi.fn(()=>true);vi.stubGlobal("navigator",{vibrate});
  expect(vibrar(1000)).toBe(true);expect(vibrar(1100)).toBe(false);expect(vibrar(1260)).toBe(true);
  expect(vibrate).toHaveBeenCalledTimes(2);expect(vibrate).toHaveBeenCalledWith(10);
 });
 it("sin Vibration API ni documento, no falla ni vibra",()=>{
  vi.stubGlobal("navigator",{});vi.stubGlobal("document",undefined);
  expect(vibrar(5000)).toBe(false);
 });
});
describe("umbral de cancelar",()=>{
 it("solo cuenta el desplazamiento hacia la izquierda y decide al soltar",()=>{
  expect(desplazamientoCancelar(300,340)).toBe(0);
  expect(desplazamientoCancelar(300,250)).toBe(-50);
  expect(desplazamientoCancelar(300,300-UMBRAL_CANCELAR)<=-UMBRAL_CANCELAR).toBe(true);
  expect(desplazamientoCancelar(300,0)).toBe(-160);
 });
});
describe("medidor",()=>{
 it("silencio es 0, voz fuerte satura en 1, sin datos 0",()=>{
  expect(nivelRms(new Uint8Array(512).fill(128))).toBe(0);
  expect(nivelRms(Uint8Array.from({length:512},(_,i)=>i%2?0:255))).toBe(1);
  expect(nivelRms(new Uint8Array(0))).toBe(0);
  expect(MUESTRAS_ONDA).toBeGreaterThanOrEqual(40);
 });
 it("traduce los códigos de error del reconocimiento sin inventar otros",()=>{
  expect(codigoErrorVoz({error:"service-not-allowed"})).toBe("service-not-allowed");
  expect(codigoErrorVoz({error:"no-speech"})).toBe("no-speech");
  expect(codigoErrorVoz({error:"algo-raro"})).toBe("desconocido");
  expect(codigoErrorVoz()).toBe("desconocido");
 });
});
