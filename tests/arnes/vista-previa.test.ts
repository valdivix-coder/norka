import {describe,it,expect,vi,afterEach} from "vitest";
import {prepararVistaPrevia,fichasDeVista,elegirEnVista,ESPERA_VISTA_PREVIA_MS} from "../../src/core/usecases/vista-previa";
import type {ContextoComprension} from "../../src/core/usecases/comprension";
import {contextoComprensionHabilitado} from "../../src/lib/familia/contexto-comprension";
import {leerContextoComprension} from "../../src/data/comprension-supabase";
vi.mock("../../src/data/comprension-supabase",()=>({leerContextoComprension:vi.fn()}));
const id=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`;
const c:ContextoComprension={cuentaId:id(1),autorId:id(2),hoy:"2026-12-12",pistas:[{palabra:"basura",ambito_id:id(4),veces:2}],
 personas:[{id:id(3),nombre:"El hogar",tipo:"hogar",color:"var(--persona-hogar)",icono:"puerta",apodos:[]}],
 integrantes:[{id:id(2),nombre:"Ciro QA",color:"var(--persona-1)",icono:"persona",apodos:["Ciro"],yo:true}],
 ambitos:[{id:id(4),nombre:"Hogar",nombre_base:"Hogar",exige_plazo:false,color:"var(--ambito-hogar)",icono:"puerta"},
 {id:id(5),nombre:"Pagos y finanzas",nombre_base:"Pagos y finanzas",exige_plazo:true,color:"var(--ambito-pagos)",icono:"pagos"}]};

afterEach(()=>{vi.unstubAllEnvs();vi.clearAllMocks();});
describe("V8-5 vista previa local",()=>{
 it("apaga la comprensión sin leer contexto cuando COMPRENSION_LOCAL=0",async()=>{
  vi.stubEnv("COMPRENSION_LOCAL","0");
  const contexto=await contextoComprensionHabilitado({url:"https://qa.example",claveServicio:"qa",familiaId:id(10),cuentaId:id(1)});
  expect(contexto).toBeNull();expect(leerContextoComprension).not.toHaveBeenCalled();
  expect(prepararVistaPrevia("Sacar basura",contexto,true)).toBeNull();
 });
 it("con el interruptor habilitado usa solo el contexto autorizado del servidor",async()=>{
  vi.stubEnv("COMPRENSION_LOCAL","1");vi.mocked(leerContextoComprension).mockResolvedValue(c);
  expect(await contextoComprensionHabilitado({url:"https://qa.example",claveServicio:"qa",familiaId:id(10),cuentaId:id(1)})).toBe(c);
  expect(leerContextoComprension).toHaveBeenCalledTimes(1);
 });
 it.each(["", "   "])("no interpreta texto vacío %j",texto=>expect(prepararVistaPrevia(texto,c,true)).toBeNull());
 it("no interpreta sin contexto o deshabilitada",()=>{
  expect(prepararVistaPrevia("Sacar basura",null,true)).toBeNull();expect(prepararVistaPrevia("Sacar basura",c,false)).toBeNull();
 });
 it.each(["¿Quién saca la basura?","Ya saqué la basura ayer","Nota: comprar bolsas"])("retiene la intención %s antes de mostrar tarjeta",texto=>expect(prepararVistaPrevia(texto,c,true)).toBeNull());
 it("mantiene el plan visto anterior a los ajustes, sin mutarlo",()=>{
  const p=prepararVistaPrevia("Comprar pan",c,true)!;const antes=structuredClone(p);
  const fichas=fichasDeVista("Comprar pan",p,c,{titulosVistos:p.titulosVistos,vistos:p.vistos,ajustes:[{indice:0,campo:"persona_a_cargo_id",valor:id(3)}]});
  expect(fichas[0].persona_a_cargo_id).toBe(id(3));expect(fichas[0].dudas).not.toContain("persona");
  expect(p).toEqual(antes);expect(p.vistos[0].persona_a_cargo_id).toBeNull();
 });
 it("no reasocia ajustes al cambiar el texto y elegir otro campo",()=>{
  const original=prepararVistaPrevia("Comprar pan",c,true)!;
  const primera=elegirEnVista(original,null,{indice:0,campo:"persona_a_cargo_id",valor:id(3)});
  const otro=prepararVistaPrevia("Comprar pan hoy",c,true)!;
  const segunda=elegirEnVista(otro,primera,{indice:0,campo:"ambito_id",valor:id(4)});
  expect(segunda.vistos).toEqual(original.vistos);expect(segunda.vistos).not.toEqual(otro.vistos);
  expect(segunda.ajustes).toHaveLength(2);expect(primera.ajustes).toHaveLength(1);
 });
 it("fija la espera de la guía en 400 ms",()=>expect(ESPERA_VISTA_PREVIA_MS).toBe(400));
});
