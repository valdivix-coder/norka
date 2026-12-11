import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {clasificarRecurrencia,fechaFamilia,ocurrenciasEnVentana,planificarOcurrencias,sumarDias,HORIZONTE_DIAS} from "../../src/core/usecases/recurrencia";
import {catalogoPlantillas} from "../../src/core/contracts/plantilla";
import {renderConformidad} from "./recurrencia-sql.mjs";

type Caso={id:string;recurrencia:unknown;ancla:string;hoy:string;estado:"completa"|"incompleta"|"invalida";esperado:string[]};
const vector=JSON.parse(readFileSync("tests/arnes/casos-recurrencia.json","utf8")) as {casos:Caso[]};

describe("Núcleo de recurrencia 3.2 (§6.7)",()=>{
 it.each(vector.casos.map(c=>[c.id,c] as const))("vector compartido: %s",(_id,c)=>{
  expect(clasificarRecurrencia(c.recurrencia).estado).toBe(c.estado);
  expect(ocurrenciasEnVentana(c.recurrencia,c.ancla,c.hoy)).toEqual(c.esperado);
 });
 it("cubre cada tipo, fin de mes, bisiesto, cruce de año e incompletas",()=>{
  const ids=vector.casos.map(c=>c.id).join(" ");
  for(const t of ["diaria","cada-n","semanal","mensual","anual","bisiesto","febrero","cruza-anio","sin-dias","sin-dia","sin-mes","invalida"])expect(ids).toContain(t);
 });
 it("la verificación SQL de conformidad está generada desde el mismo vector",()=>{
  expect(readFileSync("supabase/verificaciones/0011_conformidad.sql","utf8")).toBe(renderConformidad(vector));
 });
 it("la ventana es de 14 días: hoy y los 13 siguientes",()=>{
  expect(HORIZONTE_DIAS).toBe(14);
  const f=ocurrenciasEnVentana({tipo:"diaria",cada:1,dias:[]},"2026-01-01","2026-12-25");
  expect(f[0]).toBe("2026-12-25");expect(f.at(-1)).toBe("2027-01-07");expect(f).toHaveLength(14);
 });
 it("fecha de la familia en America/Santiago, con horario de verano",()=>{
  expect(fechaFamilia(Date.UTC(2026,11,10,2,59))).toBe("2026-12-09"); // 23:59 en Chile (UTC−3)
  expect(fechaFamilia(Date.UTC(2026,11,10,3,0))).toBe("2026-12-10");
  expect(fechaFamilia(Date.UTC(2026,6,10,3,59))).toBe("2026-07-09"); // invierno (UTC−4)
  expect(fechaFamilia(Date.UTC(2026,6,10,4,0))).toBe("2026-07-10");
 });
 it("no inventa: recurrencias del catálogo sin día quedan incompletas",()=>{
  const conteo:Record<string,number>={};
  for(const p of catalogoPlantillas.plantillas){const k=p.recurrencia_sugerida?clasificarRecurrencia(p.recurrencia_sugerida).estado:"sin_recurrencia";conteo[k]=(conteo[k]??0)+1;}
  expect(conteo).toEqual({sin_recurrencia:19,completa:12,incompleta:29});
 });
 it("inicio imposible es inválido, no lanza",()=>{
  expect(clasificarRecurrencia({tipo:"diaria",cada:1,dias:[],inicio:"2026-02-30"}).estado).toBe("invalida");
  expect(ocurrenciasEnVentana({tipo:"diaria",cada:1,dias:[],inicio:"2026-02-30"},"2026-01-01","2026-02-01")).toEqual([]);
 });
 it("plan idempotente: repetir el mismo día no agrega; solo activas; no repite existentes",()=>{
  const rs=[
   {id:"a",estado:"activa" as const,recurrencia:{tipo:"diaria",cada:1,dias:[]},ancla:"2026-12-10"},
   {id:"b",estado:"pausada" as const,recurrencia:{tipo:"diaria",cada:1,dias:[]},ancla:"2026-12-10"},
   {id:"c",estado:"activa" as const,recurrencia:{tipo:"mensual",cada:1,dias:[],dia_mes:null},ancla:"2026-12-10"},
   {id:"d",estado:"activa" as const,recurrencia:null,ancla:"2026-12-10"},
  ];
  const primero=planificarOcurrencias(rs,new Set(),"2026-12-10");
  expect(primero).toHaveLength(14);expect(new Set(primero.map(p=>p.responsabilidad_id))).toEqual(new Set(["a"]));
  const hechas=new Set(primero.map(p=>p.responsabilidad_id+"|"+p.ocurrencia));
  expect(planificarOcurrencias(rs,hechas,"2026-12-10")).toEqual([]);
  const manana=planificarOcurrencias(rs,hechas,sumarDias("2026-12-10",1));
  expect(manana).toEqual([{responsabilidad_id:"a",ocurrencia:"2026-12-24"}]);
 });
});
