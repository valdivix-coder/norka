// R3.4 · Paso 4 · Invariantes sobre las 130 salidas internas reales de E4 (replay, sin proveedor ni oráculo).
// 1) Con todas las reglas apagadas, R3.4 es idéntica a R3.3. 2) Con las reglas activas solo baja la confianza.
// 3) Determinismo. No mide G2/G3/G4: eso es la regresión del paso 5.
import {test,expect} from "vitest";
import {prepararPaquete} from "../generativo-r2-v3/adjudicacion/paquete";
import {prepararE4} from "../generativo-r2/ejecutor";
import {contextoE4} from "../generativo-r2/capas";
import {contratoInternoV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {comprobarR33} from "../r3-3-offline/compuertas";
import {comprobarR34,R34_APAGADAS} from "./compuertas";

const p=prepararPaquete(),slots=prepararE4();
const casos=p.estado.filas.map(f=>{const {texto,contexto}=contextoE4(slots[f.posicion-1]);return {texto,contexto,raw:contratoInternoV71.parse(f.bruta)};});
test("E4: 130 salidas",()=>expect(casos.length).toBe(130));
test("E4: reglas apagadas = R3.3 en las 130",()=>{for(const c of casos)expect(comprobarR34(c.texto,c.raw,c.contexto,R34_APAGADAS)).toEqual(comprobarR33(c.texto,c.raw,c.contexto));});
test("E4: reglas activas solo degradan y no mutan la entrada",()=>{
 for(const c of casos){
  const antes=JSON.stringify(c.raw),r=comprobarR34(c.texto,c.raw,c.contexto),r33=comprobarR33(c.texto,c.raw,c.contexto);
  expect(JSON.stringify(c.raw)).toBe(antes);
  expect(r.fusiones).toEqual(r33.fusiones);
  r.salida.elementos.forEach((x,i)=>expect({...x,confianza:r33.salida.elementos[i].confianza}).toEqual(r33.salida.elementos[i]));
 }
});
test("E4: determinista",()=>{for(const c of casos)expect(JSON.stringify(comprobarR34(c.texto,c.raw,c.contexto))).toBe(JSON.stringify(comprobarR34(c.texto,c.raw,c.contexto)));});
