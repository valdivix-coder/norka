import {readFileSync} from "node:fs";
import {beforeEach,describe,expect,it,vi} from "vitest";
const {after,procesar,claves}=vi.hoisted(()=>({after:vi.fn(),procesar:vi.fn(),claves:vi.fn()}));
vi.mock("next/server",()=>({after}));
vi.mock("../../src/data/avisos-telefono-supabase",()=>({procesarAvisosTelefono:procesar}));
vi.mock("../../src/lib/familia/avisos-telefono",()=>({clavesAvisos:claves}));
vi.mock("../../src/lib/entrada/servidor",()=>({configuracion:()=>({url:"https://qa.invalid",claveServicio:"qa"})}));
import {avisarAhora} from "../../src/lib/familia/avisar-ahora";

describe("4.3 · aviso al instante",()=>{
 beforeEach(()=>vi.clearAllMocks());
 it("sale después de responder y solo para esa familia",async()=>{
  claves.mockReturnValue({publica:"qa"});avisarAhora("familia-qa");
  expect(procesar).not.toHaveBeenCalled();expect(after).toHaveBeenCalledOnce();
  await after.mock.calls[0][0]();expect(procesar.mock.calls[0].at(-1)).toBe("familia-qa");
 });
 it("si falla no molesta a nadie: lo retoma el proceso de cada minuto",async()=>{
  claves.mockReturnValue({publica:"qa"});procesar.mockRejectedValueOnce(new Error("red"));avisarAhora("familia-qa");
  await expect(after.mock.calls[0][0]()).resolves.toBeUndefined();
 });
 it("con la función apagada no hace nada",()=>{claves.mockReturnValue(null);avisarAhora("familia-qa");expect(after).not.toHaveBeenCalled();});
 it.each(["acuerdo","avisos","propuestas","contacto"])("lo usan las acciones que avisan a otra persona: %s",a=>
  expect(readFileSync(`src/app/familia/${a}-acciones.ts`,"utf8")).toContain("avisarAhora(familiaId)"));
});
