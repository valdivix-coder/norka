// Adenda A4 (V8-4.1, S-10 D2): los ajustes previos se aplican solo sobre el plan que la persona vio, campo por campo.
import { describe, expect, it } from "vitest";
import { entenderLocal } from "../../src/core/usecases/entender-cl";
import type { AjustePrevio, ContextoComprension } from "../../src/core/usecases/comprension";
import { reconciliarAjustes, vistosDe } from "../../src/core/usecases/reconciliar-ajustes";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const hogar = id(14), sofia = id(11), tomas = id(12), salud = id(20), compras = id(21);
const ctx: ContextoComprension = {
  cuentaId: id(90), autorId: id(1), hoy: "2026-12-12", pistas: [],
  integrantes: [{ id: id(1), nombre: "Ana", color: "", icono: "", apodos: [], yo: true }],
  personas: [
    { id: sofia, nombre: "Sofía", tipo: "hija_hijo", color: "", icono: "", apodos: [] },
    { id: tomas, nombre: "Tomás", tipo: "hija_hijo", color: "", icono: "", apodos: [] },
    { id: hogar, nombre: "El hogar", tipo: "hogar", color: "", icono: "", apodos: [] },
  ],
  ambitos: [
    { id: salud, nombre: "Salud", nombre_base: "Salud", exige_plazo: true, color: "", icono: null },
    { id: compras, nombre: "Compras", nombre_base: "Compras", exige_plazo: false, color: "", icono: null },
  ],
};
const local = (texto: string, c: ContextoComprension = ctx) => entenderLocal({ texto, autorId: c.autorId, hoy: c.hoy, pistas: [], personas: c.personas, integrantes: c.integrantes, ambitos: c.ambitos }).elementos;
const persona = (indice: number, valor: string): AjustePrevio => ({ indice, campo: "persona_a_cargo_id", valor });

describe("reconciliarAjustes", () => {
  it("sin ajustes devuelve el mismo plan", () => {
    const plan = local("Comprar pan");
    expect(reconciliarAjustes(plan, [], ctx, [])).toEqual({ ok: true, plan });
    expect((reconciliarAjustes(plan, [], ctx, []) as { plan: unknown }).plan).toBe(plan);
  });
  it("control: mismo plan visto, ajuste válido aplicado y duda resuelta", () => {
    const plan = local("Comprar pan"), r = reconciliarAjustes(plan, [persona(0, hogar)], ctx, vistosDe(plan));
    expect(r.ok).toBe(true);
    if (r.ok) { expect(r.plan[0].persona_a_cargo_id).toBe(hogar); expect(r.plan[0].dudas).not.toContain("persona"); }
  });
  it("título distinto, otra cantidad o plan visto ausente: revisión, nunca pérdida silenciosa", () => {
    const visto = vistosDe(local("Comprar pan"));
    const cambiado = local("Comprar pan"); cambiado[0].titulo = "Comprar pan de molde";
    expect(reconciliarAjustes(cambiado, [persona(0, hogar)], ctx, visto)).toEqual({ ok: false });
    expect(reconciliarAjustes([...local("Comprar pan"), ...local("Comprar pan")], [persona(0, hogar)], ctx, visto)).toEqual({ ok: false });
    expect(reconciliarAjustes(local("Comprar pan"), [persona(0, hogar)], ctx, [])).toEqual({ ok: false });
  });
  it("persona retirada del contexto: el ajuste no se ignora en silencio", () => {
    const sinHogar = { ...ctx, personas: ctx.personas.filter(p => p.id !== hogar) }, plan = local("Comprar pan", sinHogar);
    expect(reconciliarAjustes(plan, [persona(0, hogar)], sinHogar, vistosDe(plan))).toEqual({ ok: false });
  });
  it("mismo título con otra fecha porque cambió el día: revisión", () => {
    const visto = vistosDe(local("Dentista de Sofía mañana")), otroDia = { ...ctx, hoy: "2026-12-13" }, plan = local("Dentista de Sofía mañana", otroDia);
    expect(plan[0].titulo).toBe(visto[0].titulo);
    expect(reconciliarAjustes(plan, [{ indice: 0, campo: "ambito_id", valor: compras }], otroDia, visto)).toEqual({ ok: false });
  });
  it("títulos iguales en otro orden: el índice no basta", () => {
    const base = local("Dentista de Sofía mañana")[0];
    const a = { ...structuredClone(base), titulo: "Dentista" }, b = { ...structuredClone(base), titulo: "Dentista", persona_a_cargo_id: tomas };
    expect(reconciliarAjustes([b, a], [persona(0, sofia)], ctx, vistosDe([a, b]))).toEqual({ ok: false });
  });
  it("fecha corregida explícitamente sobre el mismo plan se conserva", () => {
    const plan = local("Dentista de Sofía mañana"), r = reconciliarAjustes(plan, [{ indice: 0, campo: "plazo_fecha", valor: "2026-12-20" }], ctx, vistosDe(plan));
    expect(r.ok && r.plan[0].plazo_fecha).toBe("2026-12-20");
  });
  it("ajustes repetidos, índice fuera del plan u hora sin fecha: revisión", () => {
    const plan = local("Comprar pan"), visto = vistosDe(plan);
    expect(reconciliarAjustes(plan, [persona(0, hogar), persona(0, sofia)], ctx, visto)).toEqual({ ok: false });
    expect(reconciliarAjustes(plan, [persona(1, hogar)], ctx, visto)).toEqual({ ok: false });
    expect(reconciliarAjustes(plan, [{ indice: 0, campo: "plazo_hora", valor: "10:00" }], ctx, visto)).toEqual({ ok: false });
  });
});
