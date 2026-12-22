// V8-8 · Modo examen: validación pura y acciones del servidor. Familia ficticia; sin IA.
import { beforeEach, expect, it, vi } from "vitest";
import { CUPOS_EXAMEN, conteoPropio, grupoSugerido, miGrupoListo, miGrupoSugerido, parteExamen, repartoExamen, totalExamen, validarFraseExamen } from "../../src/core/usecases/examen";
import { examen as t } from "../../src/mensajes/es-CL";
const mocks = vi.hoisted(() => ({ cuenta: vi.fn(), contexto: vi.fn(), solicitar: vi.fn<typeof fetch>() }));
vi.mock("../../src/lib/familia/cuenta", () => ({ cuentaActual: mocks.cuenta }));
vi.mock("../../src/lib/entrada/servidor", () => ({ configuracion: () => ({ url: "https://qa.example.invalid", claveServicio: "qa-local" }) }));
vi.mock("../../src/data/comprension-supabase", () => ({ leerContextoComprension: mocks.contexto }));
import { borrarFraseExamenAccion, guardarFraseExamenAccion } from "../../src/app/familia/examen-acciones";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const familia = id(1), cuenta = id(2), yo = id(5), otro = id(6), sofia = id(11), salud = id(20), propio = id(21);
const cat = { autorId: yo, personas: [{ id: sofia }], integrantes: [{ id: yo }, { id: otro }], ambitos: [{ id: salud, nombre_base: "Salud" as const }, { id: propio, nombre_base: null }] };
const accion = (x: Record<string, unknown> = {}) => ({ tipo: "tarea", persona_a_cargo_id: sofia, ejecutor_id: yo, ambito_id: salud, plazo_fecha: "2026-12-15", plazo_hora: "16:00", ...x });
const frase = (x: Record<string, unknown> = {}) => ({ grupo: "diaria", intencion: "crear", texto: "  Tengo que llevar a la Sofi   al dentista ", elementos: [accion()], ...x });

it("acepta una frase coherente y limpia espacios", () => {
  expect(validarFraseExamen(frase(), cat)).toEqual({ ok: true, frase: { grupo: "diaria", intencion: "crear", texto: "Tengo que llevar a la Sofi al dentista", elementos: [accion()] } });
  expect(validarFraseExamen(frase({ elementos: [accion({ persona_a_cargo_id: "", ejecutor_id: null, ambito_id: undefined, plazo_fecha: null, plazo_hora: "" })] }), cat))
    .toMatchObject({ ok: true, frase: { elementos: [{ persona_a_cargo_id: null, ejecutor_id: null, ambito_id: null, plazo_fecha: null, plazo_hora: null }] } });
  expect(validarFraseExamen(frase({ grupo: "coordinacion", intencion: "proponer", elementos: [accion({ tipo: "propuesta", ejecutor_id: otro })] }), cat)).toMatchObject({ ok: true });
});
it.each([
  [{ texto: "   " }, "texto"], [{ texto: "x".repeat(601) }, "texto"], [{ grupo: "dos casas" }, "grupo"], [{ intencion: "quizas" }, "intencion"],
  [{ elementos: [] }, "acciones"], [{ elementos: [accion(), accion(), accion(), accion()] }, "acciones"], [{ elementos: [accion({ titulo: "x" })] }, "acciones"],
  [{ elementos: [accion({ tipo: "otra" })] }, "tipo"], [{ elementos: [accion({ persona_a_cargo_id: id(99) })] }, "persona"],
  [{ elementos: [accion({ ejecutor_id: sofia })] }, "quien"], [{ elementos: [accion({ ambito_id: propio })] }, "ambito"],
  [{ elementos: [accion({ plazo_fecha: "2026-02-30" })] }, "fecha"], [{ elementos: [accion({ plazo_hora: "24:00" })] }, "hora"],
  [{ elementos: [accion({ tipo: "nota" })] }, "nota"], [{ elementos: [accion({ tipo: "propuesta", ejecutor_id: yo })] }, "propuesta"],
])("rechaza %j con «%s»", (cambio, error) => {
  expect(validarFraseExamen(frase(cambio), cat)).toEqual({ ok: false, error });
});
it("cuenta el avance y sugiere el primer grupo con espacio", () => {
  expect(CUPOS_EXAMEN).toEqual({ diaria: 20, voz: 15, coordinacion: 15 });
  expect(totalExamen({ diaria: 20, voz: 3, coordinacion: 0 })).toBe(23);
  expect(grupoSugerido({ diaria: 20, voz: 3, coordinacion: 0 })).toBe("voz");
  expect(grupoSugerido({ diaria: 20, voz: 15, coordinacion: 15 })).toBeNull();
});
it("cada error y motivo tiene su texto", () => {
  for (const k of ["sesion", "texto", "grupo", "intencion", "acciones", "tipo", "persona", "quien", "ambito", "fecha", "hora", "nota", "propuesta", "repetida", "completo", "datos", "no_disponible", "conexion"])
    expect(t.errores[k as keyof typeof t.errores]).toBeTruthy();
  expect(t.hojas).toHaveLength(3);
});

const estado = { conteo: { diaria: 1, voz: 0, coordinacion: 0 }, propias: [{ id: id(40), grupo: "diaria", texto: "Tengo que llevar a la Sofi al dentista", escrita_el: "2026-12-14" }] };
beforeEach(() => {
  vi.clearAllMocks(); vi.stubGlobal("fetch", mocks.solicitar);
  mocks.cuenta.mockResolvedValue(cuenta);
  mocks.contexto.mockResolvedValue({ cuentaId: cuenta, ...cat, hoy: "2026-12-14", pistas: [] });
  mocks.solicitar.mockImplementation(async (u) => String(u).endsWith("/guardar_frase_examen") ? Response.json(id(40)) : String(u).endsWith("/borrar_frase_examen") ? Response.json(true) : Response.json(estado));
});
const cuerpo = (n: number) => JSON.parse(String(mocks.solicitar.mock.calls[n][1]?.body));

it("guardar valida, llama a la 0024 con la cuenta de la sesión y devuelve el estado", async () => {
  expect(await guardarFraseExamenAccion(familia, cuenta, frase())).toEqual({ ok: true, estado });
  expect(String(mocks.solicitar.mock.calls[0][0])).toBe("https://qa.example.invalid/rest/v1/rpc/guardar_frase_examen");
  expect(cuerpo(0)).toEqual({ p_familia: familia, p_cuenta: cuenta, p_grupo: "diaria", p_intencion: "crear", p_texto: "Tengo que llevar a la Sofi al dentista", p_elementos: [accion()] });
  expect(String(mocks.solicitar.mock.calls[1][0])).toMatch(/rpc\/leer_examen$/);
});
it("no llama a la base con sesión ajena ni con datos inválidos", async () => {
  mocks.cuenta.mockResolvedValue(id(99));
  expect(await guardarFraseExamenAccion(familia, cuenta, frase())).toEqual({ ok: false, motivo: "sesion" });
  mocks.cuenta.mockResolvedValue(cuenta);
  expect(await guardarFraseExamenAccion(familia, cuenta, frase({ grupo: "x" }))).toEqual({ ok: false, motivo: "grupo" });
  expect(await borrarFraseExamenAccion(familia, cuenta, "no-uuid")).toEqual({ ok: false, motivo: "datos" });
  expect(mocks.solicitar).not.toHaveBeenCalled();
});
it.each([["REPETIDA", "repetida"], ["GRUPO_COMPLETO", "completo"], ["DATOS", "datos"], ["NO_ES_INTEGRANTE", "no_disponible"], ["detalle privado", "conexion"]])
("mapea %s a «%s» sin exponer el error", async (message, motivo) => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  mocks.solicitar.mockResolvedValueOnce(Response.json({ message }, { status: 400 }));
  expect(await guardarFraseExamenAccion(familia, cuenta, frase())).toEqual({ ok: false, motivo });
});
it("un fallo de red no registra la frase en los avisos", async () => {
  const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
  mocks.solicitar.mockRejectedValueOnce(new Error("red"));
  expect(await guardarFraseExamenAccion(familia, cuenta, frase())).toEqual({ ok: false, motivo: "conexion" });
  expect(JSON.stringify(aviso.mock.calls)).not.toMatch(/Sofi|dentista/);
});
it("borrar envía solo el id y devuelve el estado", async () => {
  expect(await borrarFraseExamenAccion(familia, cuenta, id(40))).toEqual({ ok: true, estado });
  expect(cuerpo(0)).toEqual({ p_familia: familia, p_cuenta: cuenta, p_id: id(40) });
});
it("una respuesta de lectura deforme no se acepta", async () => {
  mocks.solicitar.mockImplementation(async (u) => String(u).endsWith("/guardar_frase_examen") ? Response.json(id(40)) : Response.json({ conteo: { diaria: "1" }, propias: [] }));
  expect(await guardarFraseExamenAccion(familia, cuenta, frase())).toEqual({ ok: false, motivo: "conexion" });
});

it.each([
  // [mías, otras, cupo] → [menor, mayor]
  [0, 0, 50, 25, 25], [24, 25, 50, 25, 25], [30, 5, 50, 30, 30], [5, 30, 50, 20, 20], [25, 25, 50, 25, 25],
  [0, 0, 20, 10, 10], [0, 0, 15, 7, 8], [7, 7, 15, 7, 8], [8, 3, 15, 8, 8], [3, 8, 15, 7, 7], [0, 15, 15, 0, 0],
])("reparto: %i propias y %i de la otra persona de un cupo de %i", (mias, otras, cupo, menor, mayor) => {
  expect(parteExamen(mias, otras, cupo)).toEqual([menor, mayor]);
});
it("las dos partes siempre suman 50, se mire desde quien se mire", () => {
  for (let a = 0; a <= 50; a++) for (let b = 0; a + b <= 50; b++) {
    const mia = parteExamen(a, b, 50)[1], suya = parteExamen(b, a, 50)[1];
    expect(mia + suya).toBe(50); expect(mia).toBeGreaterThanOrEqual(a);
  }
});
it("separa lo propio y propone primero los grupos donde falta la parte propia", () => {
  const suyo = conteoPropio([...Array(10).fill({ grupo: "diaria" as const }), { grupo: "voz" as const }]);
  expect(suyo).toEqual({ diaria: 10, voz: 1, coordinacion: 0 });
  const c = { diaria: 12, voz: 4, coordinacion: 0 };
  expect(repartoExamen(c, suyo)).toEqual({ mias: 11, otras: 5, miParte: 25, suParte: 25, listo: false });
  expect(miGrupoListo(c, suyo, "diaria")).toBe(true);
  expect(miGrupoSugerido(c, suyo)).toBe("voz");
  // Con 25 propias termina su parte, aunque el examen siga abierto.
  expect(repartoExamen({ diaria: 10, voz: 8, coordinacion: 7 }, { diaria: 10, voz: 8, coordinacion: 7 })).toMatchObject({ mias: 25, otras: 0, listo: true });
  expect(miGrupoSugerido({ diaria: 20, voz: 15, coordinacion: 15 }, suyo)).toBeNull();
});
