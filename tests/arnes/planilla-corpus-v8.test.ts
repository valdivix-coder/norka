// V8-8 · El conversor solo transcribe y valida la planilla humana; no inventa nada.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
// @ts-expect-error módulo .mjs sin tipos
import { EJEMPLOS, leerCsv, planillaACorpus } from "../../evals/planilla-corpus-v8.mjs";

const CAB = ["N.º", "Grupo", "Frase", "Intención", ...[1, 2, 3].flatMap(k => ["tipo", "persona a cargo", "ámbito", "fecha", "hora"].map(c => `Acción ${k}: ${c}`))];
const fila = (n: number, grupo: string, frase: string, intencion: string, ...acciones: string[][]) =>
  [String(n), grupo, frase, intencion, ...[0, 1, 2].flatMap(i => acciones[i] ?? ["", "", "", "", ""])];
const csv = (filas: string[][], sep = ";") => [CAB, ...filas].map(f => f.map(c => /[;,"\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c).join(sep)).join("\n");
const parcial = (filas: string[][], sep = ";") => planillaACorpus(csv(filas, sep), { completo: false });

describe("planilla del corpus V8", () => {
  it("transcribe tal cual, con vacíos como null y sin columnas inventadas", () => {
    const c = parcial([
      fila(1, "diaria", "Prueba sintética A el 18", "crear", ["tarea", "Martina", "Salud", "2027-03-18", "10:00"]),
      fila(2, "dos casas", "Prueba; con punto y coma, y \"comillas\"", "nota", ["nota", "", "", "", ""]),
    ]);
    expect(c.fecha).toBe("2027-03-15T09:00:00-03:00");
    expect(c.personas_a_cargo).toEqual(["Martina", "Lucas", "Canela", "El hogar"]);
    expect(c.casos[0]).toEqual({ id: 1, grupos: ["diaria"], intencion: "crear", texto: "Prueba sintética A el 18",
      esperado: { elementos: [{ tipo: "tarea", persona_a_cargo: "Martina", ambito: "Salud", plazo_fecha: "2027-03-18", plazo_hora: "10:00" }] } });
    expect(c.casos[1].texto).toBe('Prueba; con punto y coma, y "comillas"');
    expect(c.casos[1].esperado.elementos[0]).toEqual({ tipo: "nota", persona_a_cargo: null, ambito: null, plazo_fecha: null, plazo_hora: null });
  });
  it("lee CSV separado por comas y con BOM igual que por punto y coma", () => {
    const filas = [fila(1, "voz", "Prueba sintética B", "crear", ["tarea", "El hogar", "Hogar", "", ""])];
    expect(planillaACorpus("﻿" + csv(filas, ","), { completo: false })).toEqual(parcial(filas));
    expect(leerCsv("a;b\r\n1;2\r\n")).toEqual([["a", "b"], ["1", "2"]]);
  });
  it("rechaza los ejemplos, repetidas, valores fuera de la familia y notas con persona", () => {
    expect(() => parcial([fila(1, "diaria", EJEMPLOS[0], "crear", ["tarea", "Martina", "Salud", "2027-03-18", "10:00"])])).toThrow(/ejemplo/);
    expect(() => parcial([fila(1, "diaria", "X", "crear", ["tarea", "Sofía", "", "", ""])])).toThrow(/no es de la familia/);
    expect(() => parcial([fila(1, "diaria", "X", "crear", ["tarea", "", "Deportes", "", ""])])).toThrow(/ámbito/);
    expect(() => parcial([fila(1, "diaria", "X", "crear", ["tarea", "", "", "18-03-2027", "25:00"])])).toThrow(/AAAA-MM-DD[\s\S]*HH:MM/);
    expect(() => parcial([fila(1, "diaria", "X", "nota", ["nota", "Lucas", "", "", ""])])).toThrow(/nota no lleva/);
    expect(() => parcial([fila(1, "diaria", "X", "quizas", ["tarea", "", "", "", ""])])).toThrow(/intención/);
    expect(() => parcial([fila(1, "diaria", "X", "crear", ["tarea", "", "", "", ""]), fila(2, "voz", "x", "crear", ["tarea", "", "", "", ""])])).toThrow(/repetida/);
    expect(() => parcial([fila(1, "diaria", "X", "crear")])).toThrow(/al menos una acción/);
    expect(() => parcial([fila(2, "diaria", "X", "crear", ["tarea", "", "", "", ""])])).toThrow(/sin saltos/);
  });
  it("la planilla en blanco del repositorio no pasa como corpus completo", () => {
    const blanca = readFileSync("docs/inteligencia/v8/planilla-corpus-v8.csv", "utf8");
    expect(() => planillaACorpus(blanca)).toThrow(/falta la frase/);
    expect(blanca.trim().split("\n")).toHaveLength(51);
  });
  it("exige 50 frases 20/15/15 cuando es el corpus completo", () => {
    const filas = Array.from({ length: 50 }, (_, i) => fila(i + 1, i < 20 ? "diaria" : i < 35 ? "voz" : "dos casas", `Prueba sintética ${i + 1}`, "crear", ["tarea", "", "", "", ""]));
    expect(planillaACorpus(csv(filas)).casos).toHaveLength(50);
    expect(() => planillaACorpus(csv(filas.slice(0, 49)))).toThrow(/50 frases[\s\S]*dos casas/);
  });
});
