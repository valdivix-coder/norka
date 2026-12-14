// V8-11: las métricas de comprensión solo llevan conteos, categorías y milisegundos.
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { ContextoComprension } from "../../src/core/usecases/comprension";
const mocks = vi.hoisted(() => ({ cuenta: vi.fn(), contexto: vi.fn(), captura: vi.fn(), aplicar: vi.fn(), ajustar: vi.fn() }));
vi.mock("../../src/lib/familia/cuenta", () => ({ cuentaActual: mocks.cuenta }));
vi.mock("../../src/lib/entrada/servidor", () => ({ configuracion: () => ({ url: "https://qa.example.invalid", claveServicio: "qa-local" }) }));
vi.mock("../../src/data/comprension-supabase", () => ({
  ErrorComprension: class extends Error { constructor(public readonly motivo: string) { super("COMPRENSION_" + motivo); } },
  leerContextoComprension: mocks.contexto, leerCapturaComprension: mocks.captura, aplicarComprensionLocal: mocks.aplicar,
  ajustarResultado: mocks.ajustar, olvidarPistas: vi.fn(),
}));
import { ajustarResultadoAccion, entenderCapturaAccion } from "../../src/app/familia/entender-acciones";
import { metricaComprension, metricasAjuste, registrar } from "../../src/core/usecases/metricas-comprension";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const familia = id(1), cuenta = id(2), captura = id(3);
const ctx: ContextoComprension = {
  cuentaId: cuenta, autorId: id(5), hoy: "2027-05-04", pistas: [],
  integrantes: [{ id: id(5), nombre: "Fernanda", color: "", icono: "", apodos: [], yo: true }, { id: id(6), nombre: "Tomás", color: "", icono: "", apodos: ["Tomi"], yo: false }],
  personas: [{ id: id(11), nombre: "Sofía", tipo: "hija_hijo", color: "", icono: "", apodos: ["Sofi"] }, { id: id(12), nombre: "Benjamín", tipo: "hija_hijo", color: "", icono: "", apodos: ["Benja"] }],
  ambitos: [{ id: id(20), nombre: "Salud", nombre_base: "Salud", exige_plazo: true, color: "", icono: null }, { id: id(21), nombre: "Colegio", nombre_base: "Colegio", exige_plazo: false, color: "", icono: null }],
};
const texto = (t: string) => mocks.captura.mockResolvedValue({ id: captura, texto_original: t, estado: "pendiente" });
const vacio = { capturaId: captura, titulosVistos: [], ajustes: [] };
let info: ReturnType<typeof vi.fn<(...a: unknown[]) => void>>;
const lineas = () => info.mock.calls.map(c => [c[0], JSON.parse(String(c[1]))] as const);
/** Nada de lo que se registra puede contener un id, un nombre, un apodo ni palabras de la frase. */
function sinDatosPersonales(frase: string) {
  const todo = info.mock.calls.flat().map(String).join(" ");
  expect(todo).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/);
  for (const p of ["Fernanda", "Tomás", "Tomi", "Sofía", "Sofi", "Benjamín", "Benja", "2027", ...frase.split(/\s+/).filter(p => p.length >= 5)])
    expect(todo.toLowerCase()).not.toContain(p.toLowerCase());
}
beforeEach(() => {
  vi.clearAllMocks();
  info = vi.fn(); vi.spyOn(console, "info").mockImplementation(info);
  mocks.cuenta.mockResolvedValue(cuenta); mocks.contexto.mockResolvedValue(ctx);
  mocks.aplicar.mockImplementation(async (_c: unknown, _id: string, plan: unknown[]) => ({ estado: "aplicada", objetos: plan.map((_, i) => ({ tarea_id: id(100 + i), responsabilidad_id: null, propuesta_id: null })) }));
});
afterEach(() => vi.restoreAllMocks());

it("una captura entendida deja exactamente una línea con la forma del encargo", async () => {
  const frase = "Mañana llevar a la Sofi al pediatra a las cuatro y comprar cuadernos para el Benja";
  texto(frase);
  const r = await entenderCapturaAccion(familia, cuenta, vacio);
  expect(r).toMatchObject({ ok: true, estado: "aplicada" });
  expect(lineas()).toHaveLength(1);
  const [nombre, dato] = lineas()[0];
  expect(nombre).toBe("comprension");
  expect(Object.keys(dato)).toEqual(["camino", "acciones", "dudas", "ms"]);
  expect(Object.keys(dato.dudas)).toEqual(["persona", "ambito", "fecha", "hora"]);
  expect(dato).toMatchObject({ camino: "local", acciones: 2 });
  expect(Number.isInteger(dato.ms) && dato.ms >= 0).toBe(true);
  sinDatosPersonales(frase);
});

it("las dudas se cuentan por acción", async () => {
  texto("Comprar algo para la casa");
  await entenderCapturaAccion(familia, cuenta, vacio);
  const [, dato] = lineas()[0];
  expect(dato.acciones).toBe(1);
  expect(dato.dudas.persona + dato.dudas.ambito).toBeGreaterThan(0);
});

it.each([
  ["¿Quién lleva a la Sofi al dentista mañana?", "consulta"],
  ["Ya llevé al Benja a la plaza", "hecho"],
])("«%s» registra solo la categoría «%s»", async (frase, motivo) => {
  texto(frase);
  await entenderCapturaAccion(familia, cuenta, vacio);
  expect(lineas()).toEqual([["comprension_revisar", { motivo }]]);
  sinDatosPersonales(frase);
});

it("sin captura, sesión ajena o ya interpretada no se registra nada", async () => {
  mocks.captura.mockResolvedValue(null);
  await entenderCapturaAccion(familia, cuenta, vacio);
  mocks.captura.mockResolvedValue({ id: captura, texto_original: "Llevar a la Sofi", estado: "interpretada" });
  await entenderCapturaAccion(familia, cuenta, vacio);
  mocks.cuenta.mockResolvedValue(id(99));
  await entenderCapturaAccion(familia, cuenta, vacio);
  expect(info).not.toHaveBeenCalled();
});

it("un fallo al aplicar no registra una captura entendida", async () => {
  texto("Llevar a la Sofi al pediatra mañana");
  mocks.aplicar.mockRejectedValue(new Error("red"));
  vi.spyOn(console, "warn").mockImplementation(() => {});
  expect(await entenderCapturaAccion(familia, cuenta, vacio)).toEqual({ ok: false, motivo: "conexion" });
  expect(info).not.toHaveBeenCalled();
});

it("un ajuste registra una línea por campo, con aprendido solo en el ámbito", async () => {
  mocks.ajustar.mockResolvedValue({ tipo: "tarea", id: id(40), revision: 2 });
  const r = await ajustarResultadoAccion(familia, cuenta, { tipo: "tarea", id: id(40), revision: 1, datos: { plazo_fecha: "2027-05-06", ambito_id: id(20) }, palabras: ["pediatra"] });
  expect(r).toMatchObject({ ok: true, aprendido: true });
  expect(lineas()).toEqual([["comprension_ajuste", { campo: "ambito_id", aprendido: true }], ["comprension_ajuste", { campo: "plazo_fecha", aprendido: false }]]);
  sinDatosPersonales("pediatra");
});

it("un ajuste rechazado no registra métricas", async () => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  await ajustarResultadoAccion(familia, cuenta, { tipo: "tarea", id: id(40), revision: 1, datos: { titulo: "x" }, palabras: [] });
  expect(info).not.toHaveBeenCalled();
});

it("las funciones puras descartan lo desconocido y nunca fallan", () => {
  expect(metricaComprension("local", [{ dudas: ["persona", "persona", "hora"] }, { dudas: [] }], Number.NaN)).toEqual({ camino: "local", acciones: 2, dudas: { persona: 1, ambito: 0, fecha: 0, hora: 1 }, ms: 0 });
  expect(metricasAjuste(["titulo", "recurrencia", "persona_a_cargo_id"], true)).toEqual([{ campo: "persona_a_cargo_id", aprendido: false }, { campo: "recurrencia", aprendido: false }]);
  const ciclo: Record<string, unknown> = {}; ciclo.a = ciclo;
  expect(() => registrar("comprension", ciclo)).not.toThrow();
});
