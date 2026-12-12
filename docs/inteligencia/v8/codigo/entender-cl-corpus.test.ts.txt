// V8 · Guarda de regresión del motor local contra los corpus SINTÉTICOS de desarrollo (nunca el oficial).
// No es aceptación: la aceptación se mide con el corpus humano nuevo y sellado (encargo V8, tarea V8-9).
import { readFileSync, readdirSync } from "node:fs";
import { expect, it } from "vitest";
import { entenderLocal, type AmbitoBase, type ContextoLocal } from "../../src/core/usecases/entender-cl";

type Esperado = { tipo: string; persona_a_cargo: string | null; ambito: string | null; plazo_fecha: string | null; plazo_hora: string | null };
type Corpus = { fecha: string; personas_a_cargo: string[]; integrantes: string[]; autor: string; ambitos: string[]; casos: { id: number; texto: string; esperado: { elementos: Esperado[] } }[] };
const BASES: AmbitoBase[] = ["Salud", "Colegio", "Pagos y finanzas", "Crianza diaria", "Hogar", "Mascotas", "Trámites", "Compras"];
const CON_PLAZO = ["Salud", "Colegio", "Pagos y finanzas", "Trámites"];
// Los corpus no dicen el tipo de persona: estas son las mascotas ficticias que aparecen en ellos.
const MASCOTAS = ["Pipa", "Rayo", "Canelo", "Nube", "Bruma", "Nimbo", "Bruno", "Rita", "Toby"];

it("motor local: sin inventar personas, fechas ni horas, y sin bajar de la línea base", () => {
  const archivos = readdirSync("evals").filter(f => /^desarrollo-.*\.json$/.test(f)).sort();
  expect(archivos).not.toContain("captura-cl.json");
  const t = { casos: 0, conteo: 0, acciones: 0, ambito: 0, persona: 0, fecha: 0, hora: 0, personaInventada: 0, fechaInventada: 0, horaInventada: 0 };
  for (const archivo of archivos) {
    const d = JSON.parse(readFileSync("evals/" + archivo, "utf8")) as Corpus;
    const base: Omit<ContextoLocal, "texto"> = {
      hoy: d.fecha.slice(0, 10), autorId: "i-" + d.autor,
      personas: d.personas_a_cargo.map(n => ({ id: n, nombre: n, tipo: n === "El hogar" ? "hogar" : MASCOTAS.includes(n) ? "mascota" : "hija_hijo", apodos: [] })),
      integrantes: d.integrantes.map(n => ({ id: "i-" + n, nombre: n, apodos: [] })),
      ambitos: d.ambitos.map(n => ({ id: n, nombre: n, nombre_base: (BASES as string[]).includes(n) ? n as AmbitoBase : null, exige_plazo: CON_PLAZO.includes(n) })),
      pistas: [],
    };
    for (const c of d.casos) {
      t.casos++;
      const r = entenderLocal({ ...base, texto: c.texto }).elementos, esperado = c.esperado.elementos;
      if (r.length !== esperado.length) continue;
      t.conteo++;
      esperado.forEach((e, i) => {
        const l = r[i], nota = e.tipo === "nota";
        t.acciones++;
        if (l.ambito_id === (nota ? null : e.ambito)) t.ambito++;
        if (l.persona_a_cargo_id === (nota ? null : e.persona_a_cargo)) t.persona++;
        if (l.plazo_fecha === e.plazo_fecha) t.fecha++;
        if (l.plazo_hora === e.plazo_hora) t.hora++;
        if (l.persona_a_cargo_id !== null && l.persona_a_cargo_id !== e.persona_a_cargo) t.personaInventada++;
        if (l.plazo_fecha !== null && l.plazo_fecha !== e.plazo_fecha) t.fechaInventada++;
        if (l.plazo_hora !== null && l.plazo_hora !== e.plazo_hora) t.horaInventada++;
      });
    }
  }
  console.log("MEDICION_LOCAL_V8", JSON.stringify(t));
  expect(t.casos).toBe(189);
  expect(t.conteo).toBe(189);
  expect([t.personaInventada, t.fechaInventada, t.horaInventada]).toEqual([0, 0, 0]);
  expect(t.ambito).toBeGreaterThanOrEqual(212);
  expect(t.persona).toBeGreaterThanOrEqual(223);
  expect(t.fecha).toBeGreaterThanOrEqual(224);
  expect(t.hora).toBeGreaterThanOrEqual(219);
});
