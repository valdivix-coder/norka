// Adenda A4 (V8-4.1): barrera de efectos sobre el motor congelado. Frases sintéticas; ninguna sale del corpus sellado.
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { entenderLocal, type AmbitoBase, type ContextoLocal } from "../../src/core/usecases/entender-cl";
import type { ContextoComprension } from "../../src/core/usecases/comprension";
import { motivoRevision, planSeguro } from "../../src/core/usecases/barrera-captura";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const BASES: AmbitoBase[] = ["Salud", "Colegio", "Pagos y finanzas", "Crianza diaria", "Hogar", "Mascotas", "Trámites", "Compras"];
const CON_PLAZO = ["Salud", "Colegio", "Pagos y finanzas", "Trámites"];
const ctx: ContextoComprension = {
  cuentaId: id(90), autorId: id(1), hoy: "2026-12-12", pistas: [],
  integrantes: [["Ana", 1], ["Pedro", 2], ["Juan", 3]].map(([nombre, n]) => ({ id: id(n as number), nombre: nombre as string, color: "", icono: "", apodos: [], yo: n === 1 })),
  personas: [
    { id: id(11), nombre: "Sofía", tipo: "hija_hijo", color: "", icono: "", apodos: ["Sofi"] },
    { id: id(12), nombre: "Tomás", tipo: "hija_hijo", color: "", icono: "", apodos: [] },
    { id: id(13), nombre: "Toby", tipo: "mascota", color: "", icono: "", apodos: [] },
    { id: id(14), nombre: "El hogar", tipo: "hogar", color: "", icono: "", apodos: [] },
  ],
  ambitos: BASES.map((b, i) => ({ id: id(20 + i), nombre: b, nombre_base: b, exige_plazo: CON_PLAZO.includes(b), color: "", icono: null })),
};
const local = (texto: string) => entenderLocal({ texto, autorId: ctx.autorId, hoy: ctx.hoy, pistas: [], personas: ctx.personas, integrantes: ctx.integrantes, ambitos: ctx.ambitos }).elementos;
const motivo = (texto: string) => motivoRevision(texto, local(texto), ctx);

describe("motivoRevision", () => {
  it.each([
    "Llevar a Sofía al dentista mañana",
    "Que Pedro lleve a Sofía al dentista mañana",
    "Pídele a Juan que saque la basura mañana",
    "Que Ana lleve a Sofía al dentista mañana",
    "La Sofi tiene dentista mañana",
    "No olvidar llevar a Sofía al dentista mañana",
    "No pagar el colegio de Tomás mañana; comprar pan para El hogar",
    "Dentista de Sofía el martes, perdón, el miércoles",
    "Ya, comprar pan para El hogar",
    "Comprar un regalo para Juan el viernes",
    "Cambiar las sábanas del hogar el sábado",
    "Pagar 35 lucas del colegio de Tomás mañana",
    "Todos los domingos limpiar el patio",
    "Dentista de Sofía mañana a las siete",
  ])("aplica sin revisión: %s", texto => expect(motivo(texto)).toBeNull());

  it.each([
    ["¿Quién lleva a Sofía al dentista mañana?", "consulta"],
    ["Cuánto pagamos del colegio de Tomás este mes?", "consulta"],
    ["Ya llevé a Sofía al dentista ayer", "hecho"],
    ["Ya compramos el pan", "hecho"],
    ["Ayer quedó listo el trámite de Tomás", "hecho"],
    ["a qué hora era la reunión del colegio de Tomás", "consulta"],
    ["donde quedó el pasaporte de Sofía", "consulta"],
    ["Ya está pagado el furgón de Tomás", "hecho"],
    ["Anoten que Sofía ya tomó el remedio", "nota"],
    ["Marca como hecha la tarea del dentista de Sofía", "cambio"],
    ["Cambia la cita del dentista de Sofía al miércoles", "cambio"],
    ["Cancela la hora del control de Toby", "cambio"],
    ["Guarda una nota: a Sofía le gusta leer", "nota"],
    ["No llevar a Sofía al dentista mañana", "negacion"],
    ["Pedro, lleva a Sofía al dentista mañana", "destinatario"],
    ["Pedro lleva a Sofía al dentista mañana", "destinatario"],
    ["Pedro no, Juan lleva a Sofía al dentista mañana", "destinatario"],
    ["Que Pedro lleve a Sofía al dentista mañana y que Juan saque la basura el martes", "destinatario"],
    ["Dentista de Sofía mañana a las cuatro, no, a las cinco", "rectificacion"],
    ["Llevar a Sofía al dentista mañana; olvida lo último", "rectificacion"],
    [Array.from({ length: 11 }, () => "Comprar pan para El hogar").join("; "), "limite"],
  ])("queda «Por revisar»: %s → %s", (texto, esperado) => expect(motivo(texto)).toBe(esperado));

  it("no usa al autor como destinatario ni confunde un nombre dentro de otra palabra", () => {
    const otro = { ...ctx, integrantes: [...ctx.integrantes, { id: id(4), nombre: "Pía", color: "", icono: "", apodos: [], yo: false }] };
    for (const texto of ["Ana, comprar pan para El hogar", "Comprar pan para El hogar y una pila nueva"]) expect(motivoRevision(texto, local(texto), otro)).toBeNull();
    expect(motivoRevision("Pía, compra pan para El hogar", local("Pía, compra pan para El hogar"), otro)).toBe("destinatario");
  });
});

describe("planSeguro", () => {
  it("conserva montos con cifras y anula los que el texto no respalda", () => {
    for (const texto of ["Pagar 35 lucas del colegio de Tomás mañana", "Pagar $35.000 del colegio de Tomás mañana", "Pagar 35 mil del colegio de Tomás mañana"]) {
      const plan = local(texto);
      expect(plan[0].monto).toBe(35000);
      expect(planSeguro(texto, plan)[0].monto).toBe(35000);
    }
    for (const [texto, motor] of [["Pagar treinta y cinco lucas del colegio de Tomás mañana", 5000], ["Pagar 2 lucas y media del colegio de Tomás mañana", 2000]] as const) {
      const plan = local(texto);
      expect(plan[0].monto).toBe(motor);
      expect(planSeguro(texto, plan)[0].monto).toBeNull();
    }
  });
  it("una hora dudosa deja la tarea «Por revisar» y no modifica el plan recibido", () => {
    const texto = "Dentista de Sofía mañana a las siete", plan = local(texto), antes = structuredClone(plan);
    expect(plan[0].dudas).toContain("hora");
    expect(plan[0].por_revisar).toBe(false);
    const seguro = planSeguro(texto, plan);
    expect(seguro[0].por_revisar).toBe(true);
    expect(plan).toEqual(antes);
    expect(seguro).not.toBe(plan);
  });
});

// Guarda contra los corpus sintéticos de desarrollo: la barrera solo retiene estos seis casos (cinco notas o salidas erróneas y un sujeto adulto sin «que»).
it("corpus de desarrollo: retiene exactamente los casos conocidos", () => {
  const MASCOTAS = ["Pipa", "Rayo", "Canelo", "Nube", "Bruma", "Nimbo", "Bruno", "Rita", "Toby"];
  const retenidos: string[] = [];
  let total = 0;
  for (const archivo of readdirSync("evals").filter(f => /^desarrollo-.*\.json$/.test(f)).sort()) {
    const d = JSON.parse(readFileSync("evals/" + archivo, "utf8"));
    const base: Omit<ContextoLocal, "texto"> = {
      hoy: d.fecha.slice(0, 10), autorId: "i-" + d.autor, pistas: [],
      personas: d.personas_a_cargo.map((n: string) => ({ id: n, nombre: n, tipo: n === "El hogar" ? "hogar" : MASCOTAS.includes(n) ? "mascota" : "hija_hijo", apodos: [] })),
      integrantes: d.integrantes.map((n: string) => ({ id: "i-" + n, nombre: n, apodos: [] })),
      ambitos: d.ambitos.map((n: string) => ({ id: n, nombre: n, nombre_base: (BASES as string[]).includes(n) ? n as AmbitoBase : null, exige_plazo: CON_PLAZO.includes(n) })),
    };
    const integrantes = base.integrantes.map(i => ({ ...i, apodos: [...i.apodos], color: "", icono: "", yo: i.id === base.autorId }));
    for (const c of d.casos as { id: number; texto: string }[]) {
      total++;
      const m = motivoRevision(c.texto, entenderLocal({ ...base, texto: c.texto }).elementos, { autorId: base.autorId, integrantes });
      if (m) retenidos.push(`${archivo}#${c.id}:${m}`);
    }
  }
  expect(total).toBe(189);
  expect(retenidos).toEqual([
    "desarrollo-cl-v6.json#23:rectificacion", "desarrollo-cl-v6.json#25:rectificacion", "desarrollo-cl-v6.json#26:negacion",
    "desarrollo-cl-v6.json#50:negacion", "desarrollo-v7-1.json#14:destinatario", "desarrollo-v7-1.json#16:negacion",
  ]);
});

// Guarda con los 60 casos del diagnóstico V8-4.1 (PR #13). Se usaron para diseñar la barrera: son desarrollo, nunca aceptación.
// Retiene 18 casos mal resueltos por el motor y ninguno de los 36 que el diagnóstico clasificó como correctos o ambigüedad bien resuelta.
it("diagnóstico V8-4.1: retiene exactamente los 18 casos conocidos", () => {
  const d = JSON.parse(readFileSync("docs/inteligencia/evidencia-v8-4-1/casos.json", "utf8"));
  const integrantes = d.contexto_base.integrantes.map((i: { id: string; nombre: string; apodos: string[] }) => ({ ...i, color: "", icono: "", yo: i.id === d.contexto_base.autorId }));
  const retenidos: Record<string, string> = {};
  for (const c of d.casos as { id: string; frase: string; contexto?: string }[]) {
    const base = structuredClone(d.contexto_base);
    if (c.contexto === "alias_duplicado") base.personas.find((p: { nombre: string }) => p.nombre === "Tomás").apodos.push("Sofi");
    const m = motivoRevision(c.frase, entenderLocal({ ...base, texto: c.frase }).elementos, { autorId: base.autorId, integrantes });
    if (m) retenidos[c.id] = m;
  }
  expect(d.casos).toHaveLength(60);
  expect(retenidos).toEqual({
    I01: "consulta", I02: "hecho", I03: "cambio", I04: "cambio", I05: "cambio", I06: "nota", I10: "consulta",
    D02: "destinatario", D03: "destinatario", D04: "destinatario", D08: "destinatario", M03: "destinatario",
    N01: "negacion", N05: "rectificacion", N06: "rectificacion", N08: "rectificacion", N09: "rectificacion", M10: "rectificacion",
  });
});
