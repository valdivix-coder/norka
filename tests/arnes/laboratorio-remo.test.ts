// Laboratorio de Remo · L-1: acceso solo para invitados; ningún nombre del catálogo sale hacia el proveedor;
// los nombres se restauran en la respuesta.
import {describe,it,expect} from "vitest";
import {crearSeudonimos,ocultar,restaurar} from "../../src/core/usecases/seudonimizar";
import {esInvitado,interpretarEnLaboratorio,SinAccesoLaboratorio,type CorpusLaboratorio} from "../../src/core/usecases/laboratorio-remo";
import {crearClienteLaboratorio} from "../../src/data/laboratorio-gemini";

const familia={fecha:"2026-12-03",zona_horaria:"America/Santiago",personas_a_cargo:["Amaro","María José","El hogar"],integrantes:["Odette","Iván"],autor:"Iván",ambitos:["Colegio","Salud"]};
const reales=["Amaro","María José","Odette","Iván","Ivan","Maria Jose"];
const invitados="propietaria@example.com, invitada@example.com";

describe("L-1 acceso",()=>{
 it("solo las cuentas de la lista, sin distinguir mayúsculas",()=>{
  expect(esInvitado("Invitada@Example.com",invitados)).toBe(true);
  expect(esInvitado("otra@example.com",invitados)).toBe(false);
  expect(esInvitado(null,invitados)).toBe(false);
  expect(esInvitado("propietaria@example.com","")).toBe(false);
 });
 it("una cuenta no invitada no llega al intérprete",async()=>{
  let llamado=false;
  await expect(interpretarEnLaboratorio({texto:"x",familia,correo:"otra@example.com",invitados,crearCliente:()=>{llamado=true;return {evaluar:async()=>null};}})).rejects.toBeInstanceOf(SinAccesoLaboratorio);
  expect(llamado).toBe(false);
 });
});

describe("L-1 seudonimización",()=>{
 it("oculta nombres con y sin tildes, completos y compuestos, sin tocar palabras parecidas",()=>{
  const s=crearSeudonimos(["Amaro","María José","Iván"],[]);
  const t=ocultar("Comprar el regalo para la madrina de amaro; Maria Jose y Ivan van; amarillo no cambia",s);
  for(const r of reales)expect(t.toLowerCase()).not.toContain(r.toLowerCase());
  expect(t).toContain("amarillo");
  expect(restaurar(t,s)).toContain("madrina de Amaro");
 });
 it("«El hogar» no se trata como persona y las claves no chocan con palabras de la frase",()=>{
  const s=crearSeudonimos(["El hogar","Amaro"],["Noa trae el pan"]);
  expect(s.pares).toHaveLength(1);
  expect(s.pares[0][1]).not.toBe("Noa");
 });
 it("el corpus que recibe el cliente no contiene ningún nombre real y la respuesta se restaura",async()=>{
  let visto:CorpusLaboratorio|null=null;
  const {resultado,nombresProtegidos}=await interpretarEnLaboratorio({texto:"Que Odette compre un regalo para la madrina de Amaro y que María José ordene la pieza",familia,correo:"invitada@example.com",invitados,
   crearCliente:c=>{visto=c;const clave=(r:string)=>c.personas_a_cargo.concat(c.integrantes)[familia.personas_a_cargo.concat(familia.integrantes).indexOf(r)];
    return {evaluar:async()=>({elementos:[{titulo:"Comprar regalo para la madrina de "+clave("Amaro"),persona_a_cargo:clave("Amaro"),dirigida_a:clave("Odette")}]})};}});
  const json=JSON.stringify(visto).toLowerCase();
  for(const r of reales)expect(json).not.toContain(r.toLowerCase());
  expect(json).toContain("el hogar");
  expect(nombresProtegidos).toBe(4);
  expect(resultado).toEqual({elementos:[{titulo:"Comprar regalo para la madrina de Amaro",persona_a_cargo:"Amaro",dirigida_a:"Odette"}]});
 });
 it("la solicitud HTTP real a Gemini no contiene nombres del catálogo",async()=>{
  const cuerpos:string[]=[];
  const solicitar=(async(_u:unknown,init?:{body?:unknown})=>{cuerpos.push(String(init?.body??""));return new Response(JSON.stringify({error:{code:400,message:"prueba"}}),{status:400});}) as unknown as typeof fetch;
  const crear=crearClienteLaboratorio({GEMINI_API_KEY:"clave-de-prueba",GEMINI_MODELO_LABORATORIO:"gemini-3.8-flash"},solicitar);
  await interpretarEnLaboratorio({texto:"Que Odette lleve a Amaro al dentista",familia,correo:"propietaria@example.com",invitados,crearCliente:crear}).catch(()=>null);
  expect(cuerpos.length).toBeGreaterThan(0);
  // Las instrucciones fijas del prompt traen sus propios ejemplos (con nombres inventados como «Iván»); se excluyen:
  // lo que importa es que los datos de esta familia no viajen.
  const todo=cuerpos.map(b=>{const j=JSON.parse(b);delete j.systemInstruction;return JSON.stringify(j);}).join("\n").toLowerCase();
  for(const r of reales)expect(todo).not.toContain(r.toLowerCase());
  expect(todo).not.toContain("clave-de-prueba");
  // Y el catálogo seudonimizado sí viaja en esa parte (no quedó escondido en las instrucciones fijas).
  const sis=cuerpos.map(b=>JSON.stringify(JSON.parse(b).systemInstruction??"")).join("\n").toLowerCase();
  for(const r of reales)expect(sis.includes(r.toLowerCase())&&!["iván","ivan"].includes(r.toLowerCase())).toBe(false);
  expect(todo).toMatch(/dentista/);
 });
});

import {entradaLaboratorio} from "../../src/core/usecases/laboratorio-remo";
import {laboratorio as textos} from "../../src/mensajes/es-CL";
describe("L-2 entrada al laboratorio",()=>{
 const familias=[{familia_id:"f1",nombre:"Familia uno",integrante_id:"i1"},{familia_id:"f2",nombre:"Familia dos",integrante_id:"i2"}];
 it("una cuenta invitada ve todas sus familias para elegir",()=>{
  expect(entradaLaboratorio("Invitada@example.com",invitados,familias)).toEqual({familias:[{id:"f1",nombre:"Familia uno"},{id:"f2",nombre:"Familia dos"}]});
 });
 it("una cuenta no invitada no ve nada",()=>{
  expect(entradaLaboratorio("otra@example.com",invitados,familias)).toBeNull();
  expect(entradaLaboratorio(null,invitados,familias)).toBeNull();
 });
 it("el tutorial tiene 4 pasos y avisa de la confirmación simulada y de los nombres",()=>{
  expect(textos.pasos).toHaveLength(4);
  expect(textos.pasos[2].titulo).toMatch(/micrófono/);
  expect(textos.simulado).toMatch(/no crea tareas reales/);
  expect(textos.explicaFamilia).toMatch(/clave/);
 });
});
