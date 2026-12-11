// Laboratorio de Remo · L-3: del texto de la persona a filas legibles, sin crear nada real.
import {describe,it,expect} from "vitest";
import {filasDeLaboratorio,validarTextoLaboratorio,fechaHoyChile,LARGO_MAXIMO_LABORATORIO} from "../../src/core/usecases/laboratorio-filas";

const el=(o:Record<string,unknown>)=>({tipo:"tarea",titulo:"Pagar el furgón",persona_a_cargo:"Amaro",ambito:"Colegio",plazo_fecha:"2026-12-10",plazo_hora:null,recurrencia:null,dirigida_a:"Odette",confianza:"alta",...o});

describe("L-3 filas",()=>{
 it("muestra para quién va, quién la hace, ámbito y fecha",()=>{
  const f=filasDeLaboratorio({elementos:[el({})]});
  expect(f).toEqual([{id:"1",tipo:"tarea",titulo:"Pagar el furgón",persona:"Amaro",quien:"Odette",ambito:"Colegio",cuando:"2026-12-10",recurrencia:null,porRevisar:false,esPago:true,monto:null}]);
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

import {montoEn,faltantes} from "../../src/core/usecases/laboratorio-filas";
describe("L-3e monto y datos que faltan",()=>{
 it("reconoce montos chilenos comunes",()=>{
  expect(montoEn("Devolver 50.000 pesos de la torta")).toBe("50.000 pesos");
  expect(montoEn("pagar 30 lucas del furgón")).toBe("30 lucas");
  expect(montoEn("Pagar $25.990 del gas")).toBe("$25.990");
  expect(montoEn("Pagar el liceo")).toBeNull();
 });
 it("un pago sin monto en el título toma el único monto del texto si hay un solo pago",()=>{
  const r={elementos:[el({titulo:"Devolver el valor de la torta",persona_a_cargo:null}),el({titulo:"Preguntar fecha del paseo"})]};
  const f=filasDeLaboratorio(r,"devolver el valor de la torta. Eso es 50,000 pesos");
  expect(f?.[0]).toMatchObject({esPago:true,monto:"50,000 pesos"});
  expect(f?.[1]).toMatchObject({esPago:false,monto:null});
 });
 it("con dos pagos y un solo monto en el texto no adivina",()=>{
  const r={elementos:[el({titulo:"Pagar el liceo"}),el({titulo:"Pagar los almuerzos"})]};
  expect(filasDeLaboratorio(r,"pagar liceo y almuerzos, son 50 lucas")?.map(x=>x.monto)).toEqual([null,null]);
 });
 it("pregunta quién la hace, cuándo y cuánto si falta",()=>{
  const [f]=filasDeLaboratorio({elementos:[el({titulo:"Pagar el liceo",dirigida_a:null,plazo_fecha:null})]})!;
  expect(faltantes(f)).toEqual(["quien","cuando","monto"]);
  const [g]=filasDeLaboratorio({elementos:[el({titulo:"Llamar al pediatra",tipo:"nota",dirigida_a:"Odette",plazo_fecha:null})]})!;
  expect(faltantes(g)).toEqual([]);
 });
});
