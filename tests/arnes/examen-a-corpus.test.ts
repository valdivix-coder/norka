// V8-8 · La exportación del examen guardado en remo produce el mismo corpus seudonimizado que la planilla manual.
import { describe, expect, it } from "vitest";
// @ts-expect-error módulo .mjs sin tipos
import { examenACorpus, examenAPlanillas } from "../../evals/examen-a-corpus.mjs";

// Familia inventada; los ids imitan los de la base.
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const EXPORTACION = {
  familia: [
    { id: id(1), nombre: "Valentina", tipo: "integrante", apodos: ["Vale"] },
    { id: id(2), nombre: "Ignacio", tipo: "integrante", apodos: ["Nacho"] },
    { id: id(3), nombre: "Florencia", tipo: "hija_hijo", apodos: ["Flo", "Florcita"] },
    { id: id(4), nombre: "Mota", tipo: "mascota", apodos: [] },
    { id: id(5), nombre: "La casa", tipo: "hogar", apodos: [] },
  ],
  ambitos: [{ id: id(10), nombre_base: "Salud" }, { id: id(11), nombre_base: "Mascotas" }, { id: id(12), nombre_base: null }],
  frases: [
    { grupo: "diaria", escrita_el: "2026-12-14", integrante_id: id(1), texto: "Tengo que llevar a la Flo al dentista mañana a las 4", intencion: "crear",
      elementos: [{ tipo: "tarea", persona_a_cargo_id: id(3), ejecutor_id: id(1), ambito_id: id(10), plazo_fecha: "2026-12-15", plazo_hora: "16:00" }] },
    { grupo: "coordinacion", escrita_el: "2026-12-15", integrante_id: id(1), texto: "Nacho; ¿puedes sacar a la Mota? \"ya\"", intencion: "proponer",
      elementos: [{ tipo: "propuesta", persona_a_cargo_id: id(4), ejecutor_id: id(2), ambito_id: id(11), plazo_fecha: null, plazo_hora: null },
        { tipo: "nota", persona_a_cargo_id: null, ejecutor_id: null, ambito_id: null, plazo_fecha: null, plazo_hora: null }] },
  ],
};

describe("exportación del examen → corpus V8", () => {
  it("resuelve ids a nombres, cambia «coordinacion» y escapa comillas y punto y coma", () => {
    const { familia, frases } = examenAPlanillas(EXPORTACION);
    expect(familia.split("\n")[3]).toBe("Florencia;Flo, Florcita;hija o hijo");
    expect(familia).toContain("La casa;;casa");
    const lineas = frases.trim().split("\n");
    expect(lineas).toHaveLength(3);
    expect(lineas[1]).toBe("1;diaria;2026-12-14;Valentina;Tengo que llevar a la Flo al dentista mañana a las 4;crear;tarea;Florencia;Valentina;Salud;2026-12-15;16:00");
    expect(lineas[2]).toMatch(/^2;coordinación;2026-12-15;Valentina;"Nacho; ¿puedes sacar a la Mota\? ""ya""";proponer;propuesta;Mota;Ignacio;Mascotas;;;nota;;;;;$/);
  });
  it("entrega el corpus seudonimizado, sin nombres reales", () => {
    const { corpus } = examenACorpus(EXPORTACION, { completo: false });
    const todo = JSON.stringify(corpus);
    for (const real of ["Valentina", "Vale", "Ignacio", "Nacho", "Florencia", "Flo", "Florcita", "Mota"]) expect(todo).not.toMatch(new RegExp(`\\b${real}\\b`));
    expect(corpus.casos[0]).toEqual({ id: 1, grupos: ["diaria"], intencion: "crear", fecha: "2026-12-14", autor: "Carla",
      texto: "Tengo que llevar a la Marti al dentista mañana a las 4",
      esperado: { elementos: [{ tipo: "tarea", persona_a_cargo: "Martina", ejecutor: "Carla", ambito: "Salud", plazo_fecha: "2026-12-15", plazo_hora: "16:00" }] } });
    expect(corpus.casos[1]).toMatchObject({ grupos: ["coordinación"], autor: "Carla", texto: "Andy; ¿puedes sacar a la Canela? \"ya\"" });
    expect(corpus.casos[1].esperado.elementos[0]).toMatchObject({ tipo: "propuesta", persona_a_cargo: "Canela", ejecutor: "Andrés", ambito: "Mascotas" });
  });
  it("reemplaza hasta 5 apodos, el máximo que admite remo", () => {
    const cinco = structuredClone(EXPORTACION); cinco.familia[2].apodos = ["Flo", "Florcita", "Flopi", "Florchu", "Fla"];
    cinco.frases[0].texto = "La Flopi, la Florchu y la Fla van al dentista";
    const { corpus } = examenACorpus(cinco, { completo: false });
    expect(corpus.casos[0].texto).toBe("La Martu, la Martinita y la Mati van al dentista");
    expect(corpus.personas[0]).toEqual({ nombre: "Martina", apodos: ["Marti", "Tina", "Martu", "Martinita", "Mati"], tipo: "hija_hijo" });
  });
  it("exige las 50 frases con su reparto al sellar", () => {
    expect(() => examenACorpus(EXPORTACION)).toThrow("Debe haber 50 frases; hay 2.");
  });
  it("rechaza ids que no son de la familia y exportaciones deformes", () => {
    const ajena = structuredClone(EXPORTACION); ajena.frases[0].elementos[0].persona_a_cargo_id = id(99);
    expect(() => examenAPlanillas(ajena)).toThrow("Frase 1: a quién beneficia desconocido.");
    const sinBase = structuredClone(EXPORTACION); sinBase.frases[0].elementos[0].ambito_id = id(12);
    expect(() => examenAPlanillas(sinBase)).toThrow("Frase 1: ámbito desconocido.");
    expect(() => examenAPlanillas({ familia: [] })).toThrow("La exportación no tiene familia, ámbitos y frases.");
  });
});

it("A5-1 deshabilita el programa sin leer entradas ni crear salidas", async () => {
  const {mkdtempSync,existsSync,rmSync} = await import("node:fs");
  const {tmpdir} = await import("node:os");
  const {join,resolve} = await import("node:path");
  const {spawnSync} = await import("node:child_process");
  const carpeta=mkdtempSync(join(tmpdir(),"remo-custodia-"));
  try {
    const salida=join(carpeta,"salida.json");
    const r=spawnSync(process.execPath,[resolve("evals/examen-a-corpus.mjs"),join(carpeta,"no-existe.json"),salida],{encoding:"utf8"});
    expect(r.status).toBe(3);
    expect(r.stderr.trim()).toBe("EXPORTACION_DESHABILITADA (ENCARGO-IA-V8, adenda A5)");
    expect(r.stdout).toBe("");
    expect(existsSync(salida)).toBe(false);
  } finally {rmSync(carpeta,{recursive:true,force:true});}
});
