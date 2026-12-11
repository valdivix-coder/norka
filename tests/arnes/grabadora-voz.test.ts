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

import { distanciaVisible, progresoActualizar, rutaPermiteActualizar, esGestoActualizar as gesto } from "../../src/lib/gesto-actualizar";
describe("tirar para actualizar (guía §9.2 y §9.7)", () => {
  it("el contenido se mueve al 50 % del dedo y el umbral es de 80 px visibles", () => {
    expect(distanciaVisible(160)).toBe(80);
    expect(distanciaVisible(-20)).toBe(0);
    expect(gesto(0, distanciaVisible(159))).toBe(false);
    expect(gesto(0, distanciaVisible(160))).toBe(true);
  });
  it("el horizonte avanza en proporción al arrastre y se detiene en 100 %", () => {
    expect(progresoActualizar(0)).toBe(0);
    expect(progresoActualizar(80)).toBe(0.5);
    expect(progresoActualizar(400)).toBe(1);
  });
  it("en todas las pantallas salvo las muestras de diseño", () => {
    for (const r of ["/", "/cuenta", "/familia/abc", "/familia/abc/agenda", "/familia/nueva", "/laboratorio", "/laboratorio/abc", "/invitacion/x"]) expect(rutaPermiteActualizar(r)).toBe(true);
    for (const r of ["/muestra", "/muestra/pantallas/hoy"]) expect(rutaPermiteActualizar(r)).toBe(false);
  });
});

import { readFileSync } from "node:fs";
describe("service worker: pantallas con emergencia de remo", () => {
  const fuente = readFileSync("public/norka-sw.js", "utf8");
  const esPagina = new Function(`${fuente.match(/function esPagina\(p\)\{[^\n]*\}/)![0]}; return esPagina;`)() as (p: string) => boolean;
  const id = "00000000-0000-4000-8000-000000000001";
  it("cubre la portada, la cuenta, la familia y el laboratorio (con o sin familia)", () => {
    for (const r of ["/", "/entrar", "/cuenta", `/familia/${id}/hoy`, "/laboratorio", `/laboratorio/${id}`]) expect(esPagina(r)).toBe(true);
  });
  it("no intercepta recursos ni rutas de datos", () => {
    for (const r of ["/_next/static/a.js", "/version", "/laboratorio/acciones", "/api/x", "/sin-conexion.css"]) expect(esPagina(r)).toBe(false);
  });
});
