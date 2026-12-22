// Adenda A4 (V8-4.1): la acción no llama al RPC de aplicación cuando la barrera o la reconciliación piden revisión.
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { ContextoComprension } from "../../src/core/usecases/comprension";
const mocks = vi.hoisted(() => ({ cuenta: vi.fn(), contexto: vi.fn(), captura: vi.fn(), aplicar: vi.fn() }));
vi.mock("../../src/lib/familia/cuenta", () => ({ cuentaActual: mocks.cuenta }));
vi.mock("../../src/lib/entrada/servidor", () => ({ configuracion: () => ({ url: "https://qa.example.invalid", claveServicio: "qa-local" }) }));
vi.mock("../../src/data/comprension-supabase", () => ({
  ErrorComprension: class extends Error { constructor(public readonly motivo: string) { super("COMPRENSION_" + motivo); } },
  leerContextoComprension: mocks.contexto, leerCapturaComprension: mocks.captura, aplicarComprensionLocal: mocks.aplicar,
  ajustarResultado: vi.fn(), olvidarPistas: vi.fn(),
}));
import { entenderCapturaAccion } from "../../src/app/familia/entender-acciones";
import { vistosDe } from "../../src/core/usecases/reconciliar-ajustes";
import { entenderLocal } from "../../src/core/usecases/entender-cl";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const familia = id(1), cuenta = id(2), captura = id(3), hogar = id(14);
const ctx: ContextoComprension = {
  cuentaId: cuenta, autorId: id(5), hoy: "2026-12-12", pistas: [],
  integrantes: [{ id: id(5), nombre: "Ana", color: "", icono: "", apodos: [], yo: true }, { id: id(6), nombre: "Pedro", color: "", icono: "", apodos: [], yo: false }],
  personas: [{ id: id(11), nombre: "Sofía", tipo: "hija_hijo", color: "", icono: "", apodos: [] }, { id: id(12), nombre: "Tomás", tipo: "hija_hijo", color: "", icono: "", apodos: [] }, { id: hogar, nombre: "El hogar", tipo: "hogar", color: "", icono: "", apodos: [] }],
  ambitos: [{ id: id(20), nombre: "Salud", nombre_base: "Salud", exige_plazo: true, color: "", icono: null }, { id: id(21), nombre: "Pagos y finanzas", nombre_base: "Pagos y finanzas", exige_plazo: true, color: "", icono: null }, { id: id(22), nombre: "Compras", nombre_base: "Compras", exige_plazo: false, color: "", icono: null }],
};
const texto = (t: string) => mocks.captura.mockResolvedValue({ id: captura, texto_original: t, estado: "pendiente" });
const vacio = { capturaId: captura, titulosVistos: [], ajustes: [] };
beforeEach(() => {
  vi.clearAllMocks();
  mocks.cuenta.mockResolvedValue(cuenta); mocks.contexto.mockResolvedValue(ctx);
  mocks.aplicar.mockImplementation(async (_c: unknown, _id: string, plan: unknown[]) => ({ estado: "aplicada", objetos: plan.map((_, i) => ({ tarea_id: id(100 + i), responsabilidad_id: null, propuesta_id: null })) }));
});

it.each([
  ["¿Quién lleva a Sofía al dentista mañana?", "consulta"],
  ["Ya llevé a Sofía al dentista ayer", "hecho"],
  ["Pedro, lleva a Sofía al dentista mañana", "destinatario"],
])("«%s» queda «Por revisar» (%s) sin llamar a la aplicación", async (frase, motivo) => {
  texto(frase);
  expect(await entenderCapturaAccion(familia, cuenta, vacio)).toEqual({ ok: true, estado: "revisar", motivo });
  expect(mocks.aplicar).not.toHaveBeenCalled();
});

it("una tarea clara se aplica igual que antes y el plan enviado pasa por planSeguro", async () => {
  texto("Pagar treinta y cinco lucas del colegio de Tomás mañana");
  const r = await entenderCapturaAccion(familia, cuenta, vacio);
  expect(r).toMatchObject({ ok: true, estado: "aplicada", fichas: [{ captura_id: captura, monto: null }] });
  expect(mocks.aplicar).toHaveBeenCalledTimes(1);
  expect(mocks.aplicar.mock.calls[0][2][0].monto).toBeNull();
});

it("ajustes sin plan visto o sobre otro plan: revisión y ninguna escritura", async () => {
  texto("Comprar pan");
  const ajustes = [{ indice: 0, campo: "persona_a_cargo_id" as const, valor: hogar }];
  expect(await entenderCapturaAccion(familia, cuenta, { capturaId: captura, titulosVistos: ["Comprar pan"], ajustes })).toEqual({ ok: true, estado: "revisar", motivo: "ajustes" });
  const otro = vistosDe(entenderLocal({ texto: "Comprar pan", autorId: ctx.autorId, hoy: ctx.hoy, pistas: [], personas: ctx.personas, integrantes: ctx.integrantes, ambitos: ctx.ambitos }).elementos);
  otro[0] = { ...otro[0], ambito_id: id(20) };
  expect(await entenderCapturaAccion(familia, cuenta, { capturaId: captura, titulosVistos: ["Comprar pan"], ajustes, vistos: otro })).toEqual({ ok: true, estado: "revisar", motivo: "ajustes" });
  expect(mocks.aplicar).not.toHaveBeenCalled();
});

it("ajuste sobre el mismo plan visto se aplica", async () => {
  texto("Comprar pan");
  const vistos = vistosDe(entenderLocal({ texto: "Comprar pan", autorId: ctx.autorId, hoy: ctx.hoy, pistas: [], personas: ctx.personas, integrantes: ctx.integrantes, ambitos: ctx.ambitos }).elementos);
  const r = await entenderCapturaAccion(familia, cuenta, { capturaId: captura, titulosVistos: vistos.map(v => v.titulo), ajustes: [{ indice: 0, campo: "persona_a_cargo_id", valor: hogar }], vistos });
  expect(r).toMatchObject({ ok: true, estado: "aplicada", fichas: [{ persona_a_cargo_id: hogar }] });
});

it("rechaza un plan visto mal formado o que no coincide con los títulos, antes de leer la base", async () => {
  const bueno = { tipo: "tarea", titulo: "Comprar pan", persona_a_cargo_id: null, ambito_id: null, plazo_fecha: null, plazo_hora: null, dirigida_a_id: null };
  const malos = [
    { ...vacio, titulosVistos: ["Comprar pan"], vistos: [{ ...bueno, extra: 1 }] },
    { ...vacio, titulosVistos: ["Comprar pan"], vistos: [{ ...bueno, tipo: "nota" }] },
    { ...vacio, titulosVistos: ["Otra"], vistos: [bueno] },
    { ...vacio, titulosVistos: [], vistos: [bueno] },
    { ...vacio, titulosVistos: ["Comprar pan"], vistos: [{ ...bueno, ambito_id: "x".repeat(41) }] },
  ];
  for (const dato of malos) expect(await entenderCapturaAccion(familia, cuenta, dato as unknown as typeof vacio)).toEqual({ ok: false, motivo: "no_disponible" });
  expect(mocks.contexto).not.toHaveBeenCalled();
});

// A5-6 · Día de captura: «mañana» se cuenta desde el día en que se escribió.
afterEach(() => { vi.useRealTimers(); });
const alDia = (instante: string, hoy: string) => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(instante)); mocks.contexto.mockResolvedValue({ ...ctx, hoy }); };
const plazo = () => mocks.aplicar.mock.calls.at(-1)![2][0].plazo_fecha;

it.each([
  [undefined, "2026-12-23"], ["2026-12-22", "2026-12-23"], ["2026-12-21", "2026-12-22"], ["2026-12-15", "2026-12-16"],
])("hoy es 22-dic y «mañana» se escribió el %s: queda para el %s", async (capturadaEl, esperado) => {
  alDia("2026-12-22T15:00:00Z", "2026-12-22"); texto("Comprar fruta mañana");
  expect(await entenderCapturaAccion(familia, cuenta, { ...vacio, capturadaEl })).toMatchObject({ ok: true, estado: "aplicada" });
  expect(plazo()).toBe(esperado);
});
it.each([[null], ["2026-12-23"], ["2026-12-14"], ["2026-13-01"], ["ayer"], [7]])("con el día %s no adivina: 0 llamadas y queda «Por revisar»", async (capturadaEl) => {
  alDia("2026-12-22T15:00:00Z", "2026-12-22"); texto("Comprar fruta mañana");
  expect(await entenderCapturaAccion(familia, cuenta, { ...vacio, capturadaEl: capturadaEl as string | null })).toEqual({ ok: true, estado: "sin_cambios" });
  expect(mocks.contexto).not.toHaveBeenCalled(); expect(mocks.captura).not.toHaveBeenCalled(); expect(mocks.aplicar).not.toHaveBeenCalled();
});
it("escrita un minuto antes de la medianoche y enviada un minuto después, cuenta desde el día en que se escribió", async () => {
  texto("Comprar fruta mañana");
  for (const [instante, ayer, hoy] of [["2027-01-15T03:01:00Z", "2027-01-14", "2027-01-15"], ["2027-07-15T04:01:00Z", "2027-07-14", "2027-07-15"]]) {
    alDia(instante, hoy);
    await entenderCapturaAccion(familia, cuenta, { ...vacio, capturadaEl: ayer });
    expect(plazo()).toBe(hoy);
  }
});
it("los ajustes de la vista previa se comparan con el plan de ese mismo día", async () => {
  alDia("2026-12-22T15:00:00Z", "2026-12-22"); texto("Comprar pan mañana");
  const vistos = vistosDe(entenderLocal({ texto: "Comprar pan mañana", autorId: ctx.autorId, hoy: "2026-12-21", pistas: [], personas: ctx.personas, integrantes: ctx.integrantes, ambitos: ctx.ambitos }).elementos);
  const dato = { capturaId: captura, titulosVistos: vistos.map(v => v.titulo), ajustes: [{ indice: 0, campo: "persona_a_cargo_id" as const, valor: hogar }], vistos };
  expect(await entenderCapturaAccion(familia, cuenta, { ...dato, capturadaEl: "2026-12-21" })).toMatchObject({ estado: "aplicada", fichas: [{ persona_a_cargo_id: hogar, plazo_fecha: "2026-12-22" }] });
});
it("reanudar la misma captura no repite el efecto, tampoco tras un error de conexión", async () => {
  alDia("2026-12-22T15:00:00Z", "2026-12-22"); texto("Comprar fruta mañana");
  const dato = { ...vacio, capturadaEl: "2026-12-21" };
  vi.spyOn(console, "warn").mockImplementation(() => {});
  mocks.contexto.mockRejectedValueOnce(new Error("red"));
  expect(await entenderCapturaAccion(familia, cuenta, dato)).toEqual({ ok: false, motivo: "conexion" });
  expect(mocks.aplicar).not.toHaveBeenCalled();
  expect(await entenderCapturaAccion(familia, cuenta, dato)).toMatchObject({ estado: "aplicada" });
  mocks.aplicar.mockResolvedValueOnce({ estado: "ya_aplicada", objetos: [] });
  expect(await entenderCapturaAccion(familia, cuenta, dato)).toEqual({ ok: true, estado: "sin_cambios" });
  mocks.captura.mockResolvedValue({ id: captura, texto_original: "Comprar fruta mañana", estado: "interpretada" });
  expect(await entenderCapturaAccion(familia, cuenta, dato)).toEqual({ ok: true, estado: "sin_cambios" });
  expect(mocks.aplicar).toHaveBeenCalledTimes(2);
});
