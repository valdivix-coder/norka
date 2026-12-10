import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import vector from "./casos-recordatorios.json";
import {renderConformidadRecordatorios} from "./recordatorios-sql.mjs";
import {AMBITO_PAGOS,PlazoObligatorio,instanteSantiago,recordatoriosPorDefecto,revisarPlazo} from "../../src/core/usecases/recordatorios";

describe("3.3 · recordatorios por defecto (§6.7), vector calculado a mano",()=>{
 it.each(vector.casos.map(c=>[c.id,c] as const))("%s",(_id,c)=>{
  expect(recordatoriosPorDefecto({ambito:c.ambito,plazo_fecha:c.plazo_fecha,plazo_hora:c.plazo_hora})).toEqual(c.esperado);
 });
 it("cubre pagos, otras con y sin hora, sin ámbito, sin plazo, cambios de horario y cambio de año",()=>{
  const ids=vector.casos.map(c=>c.id).join(" ");
  for(const clave of ["pagos-verano","invierno","adelanto","atraso","anio","sin-hora","hora-antes","sin-ambito","sin-plazo","inexistente","repetida"])expect(ids).toContain(clave);
 });
 it("la verificación SQL de conformidad está generada desde este mismo vector",()=>{
  expect(readFileSync("supabase/verificaciones/0013_conformidad.sql","utf8")).toBe(renderConformidadRecordatorios(vector));
 });
 it("el nombre del ámbito de pagos coincide con el ámbito inicial de la base",()=>{
  expect(readFileSync("supabase/migrations/0002_personas_y_ambitos.sql","utf8")).toContain(`'${AMBITO_PAGOS}'`);
  expect(readFileSync("supabase/migrations/0013_recordatorios.sql","utf8")).toContain(`'${AMBITO_PAGOS}'`);
 });
 it("convierte horas de Santiago a UTC en verano e invierno",()=>{
  expect(new Date(instanteSantiago("2026-12-10","08:00")).toISOString()).toBe("2026-12-10T11:00:00.000Z");
  expect(new Date(instanteSantiago("2026-07-10","08:00")).toISOString()).toBe("2026-07-10T12:00:00.000Z");
 });
 it("rechaza fechas u horas imposibles",()=>{
  expect(()=>instanteSantiago("2026-02-30","08:00")).toThrow("FECHA_INVALIDA");
  expect(()=>instanteSantiago("2026-02-10","24:00")).toThrow("FECHA_INVALIDA");
 });
});
describe("3.3 · plazo obligatorio por ámbito (§6.8)",()=>{
 it("ámbito con exige_plazo y tarea manual sin plazo: se rechaza",()=>{
  expect(()=>revisarPlazo({exige_plazo:true,plazo_fecha:null,origen:"manual",por_revisar:false})).toThrow(PlazoObligatorio);
 });
 it("si entró por captura sin plazo, queda por revisar en vez de rechazarse",()=>{
  expect(revisarPlazo({exige_plazo:true,plazo_fecha:null,origen:"captura",por_revisar:false})).toEqual({por_revisar:true});
 });
 it("con plazo, en ámbito sin exigencia o ya por revisar, no cambia nada",()=>{
  expect(revisarPlazo({exige_plazo:true,plazo_fecha:"2026-12-15",origen:"manual",por_revisar:false})).toEqual({por_revisar:false});
  expect(revisarPlazo({exige_plazo:false,plazo_fecha:null,origen:"manual",por_revisar:false})).toEqual({por_revisar:false});
  expect(revisarPlazo({exige_plazo:true,plazo_fecha:null,origen:"manual",por_revisar:true})).toEqual({por_revisar:true});
 });
 it("los cuatro ámbitos que exigen plazo son los de §6.8 en la base",()=>{
  const sql=readFileSync("supabase/migrations/0002_personas_y_ambitos.sql","utf8");
  for(const a of ["Salud","Colegio","Pagos y finanzas","Trámites"])expect(sql).toMatch(new RegExp(`'${a}'[^)]*true`));
  for(const a of ["Crianza diaria","Hogar","Mascotas","Compras"])expect(sql).toMatch(new RegExp(`'${a}'[^)]*false`));
 });
});
