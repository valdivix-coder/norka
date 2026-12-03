// Laboratorio de Remo · L-3: del texto de la persona a filas legibles, sin crear nada real.
import {describe,it,expect} from "vitest";
import {filasDeLaboratorio,validarTextoLaboratorio,fechaHoyChile,LARGO_MAXIMO_LABORATORIO} from "../../src/core/usecases/laboratorio-filas";

const el=(o:Record<string,unknown>)=>({tipo:"tarea",titulo:"Pagar el furgón",persona_a_cargo:"Amaro",ambito:"Colegio",plazo_fecha:"2026-12-10",plazo_hora:null,recurrencia:null,dirigida_a:"Odette",confianza:"alta",...o});

describe("L-3 filas",()=>{
 it("muestra para quién va, quién la hace, ámbito y fecha",()=>{
  const f=filasDeLaboratorio({elementos:[el({})]});
  expect(f).toEqual([{id:"1",tipo:"tarea",titulo:"Pagar el furgón",persona:"Amaro",quien:"Odette",ambito:"Colegio",cuando:"2026-12-10",recurrencia:null,porRevisar:false}]);
 });
 it("sin persona queda null y la confianza baja marca por revisar",()=>{
  const f=filasDeLaboratorio({elementos:[el({persona_a_cargo:null,dirigida_a:null,ambito:null,plazo_fecha:null,confianza:"baja"})]});
  expect(f?.[0]).toMatchObject({persona:null,quien:null,ambito:null,cuando:null,porRevisar:true});
 });
 it("une fecha y hora, y describe la recurrencia",()=>{
  const f=filasDeLaboratorio({elementos:[el({plazo_hora:"08:30",recurrencia:{tipo:"semanal",cada:1,dias:["lunes","jueves"]}})]});
  expect(f?.[0].cuando).toBe("2026-12-10 08:30");
  expect(f?.[0].recurrencia).toBe("Cada semana: lunes, jueves");
 });
 it("varias cosas en una frase dan varias filas numeradas",()=>{
  const f=filasDeLaboratorio({elementos:[el({}),el({tipo:"nota",titulo:"Aviso"})]});
  expect(f?.map(x=>x.id)).toEqual(["1","2"]);
  expect(f?.[1].tipo).toBe("nota");
 });
 it("una respuesta que no cumple el contrato no se muestra",()=>{
  expect(filasDeLaboratorio({elementos:[]})).toBeNull();
  expect(filasDeLaboratorio({cualquier:"cosa"})).toBeNull();
  expect(filasDeLaboratorio(null)).toBeNull();
 });
});

describe("L-3 texto y fecha",()=>{
 it("recorta, rechaza vacío y largo excesivo",()=>{
  expect(validarTextoLaboratorio("  hola  ")).toBe("hola");
  expect(validarTextoLaboratorio("   ")).toBeNull();
  expect(validarTextoLaboratorio(5)).toBeNull();
  expect(validarTextoLaboratorio("a".repeat(LARGO_MAXIMO_LABORATORIO+1))).toBeNull();
  expect(validarTextoLaboratorio("a".repeat(LARGO_MAXIMO_LABORATORIO))).not.toBeNull();
 });
 it("la fecha de hoy se calcula en hora de Chile",()=>{
  expect(fechaHoyChile(new Date("2026-12-04T01:30:00Z"))).toBe("2026-12-03");
  expect(fechaHoyChile(new Date("2026-12-03T12:00:00Z"))).toBe("2026-12-03");
 });
});
