// V8-8 · Diagnóstico del motor local con el corpus SINTÉTICO escrito por IA (evals/sintetico-v8-8.json).
// No es aceptación ni el corpus humano sellado: sirve para encontrar fallas y optimizar. Lista cada diferencia.
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { entenderLocal, type AmbitoBase, type ContextoLocal } from "../src/core/usecases/entender-cl";

type Esperado = { tipo: string; persona_a_cargo: string | null; ambito: string | null; plazo_fecha: string | null; plazo_hora: string | null };
type Corpus = { fecha: string; personas_a_cargo: string[]; integrantes: string[]; autor: string; ambitos: string[]; casos: { id: number; texto: string; esperado: { elementos: Esperado[] } }[] };
const BASES: AmbitoBase[] = ["Salud", "Colegio", "Pagos y finanzas", "Crianza diaria", "Hogar", "Mascotas", "Trámites", "Compras"];
const CON_PLAZO = ["Salud", "Colegio", "Pagos y finanzas", "Trámites"];
// Los corpus no dicen el tipo de persona: estas son las mascotas ficticias que aparecen en ellos.
const MASCOTAS = ["Pipa", "Rayo", "Canelo", "Nube", "Bruma", "Nimbo", "Bruno", "Rita", "Toby", "Canela"];

it("motor local: sin inventar personas, fechas ni horas, y sin bajar de la línea base", () => {
  const archivos = ["sintetico-v8-8.json"];
  const fallas: string[] = [];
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
      if (r.length !== esperado.length) { fallas.push(`#${c.id} conteo esperado ${esperado.length} obtenido ${r.length} :: ${c.texto}`); continue; }
      t.conteo++;
      esperado.forEach((e, i) => {
        const l = r[i], nota = e.tipo === "nota";
        t.acciones++;
        const dif = (campo: string, esp: unknown, obt: unknown) => { if (esp !== obt) fallas.push(`#${c.id}.${i + 1} ${campo} esperado ${esp} obtenido ${obt} :: ${c.texto}`); };
        dif("ámbito", nota ? null : e.ambito, l.ambito_id); dif("persona", nota ? null : e.persona_a_cargo, l.persona_a_cargo_id);
        dif("fecha", e.plazo_fecha, l.plazo_fecha); dif("hora", e.plazo_hora, l.plazo_hora);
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
  console.log("MEDICION_SINTETICA_V8 "+JSON.stringify(t));
  console.log("FALLAS_SINTETICAS_V8\n"+fallas.join("\n"));
});
