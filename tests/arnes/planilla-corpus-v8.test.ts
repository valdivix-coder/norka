// V8-8 · El conversor solo transcribe, valida y seudonimiza las planillas humanas; no inventa nada.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
// @ts-expect-error módulo .mjs sin tipos
import { EJEMPLOS, fechaIso, horaIso, leerCsv, planillaACorpus, seudonimizar } from "../../evals/planilla-corpus-v8.mjs";

// Familia de prueba inventada (no es la real): dos integrantes, dos hijos, una mascota y la casa.
const FAMILIA = ["Nombre;Apodos;Tipo", "Valentina;Vale, Valu;integrante", "Ignacio;Nacho;integrante", "Florencia;Flo, Florcita;hija", "Agustín;Agus;hijo", "Mota;;mascota", "Casa;;casa"].join("\n");
const CAMPOS = ["tipo", "a quién beneficia", "quién lo hace", "ámbito", "fecha", "hora"];
const CAB = ["N.º", "Grupo", "Escrita el", "Escribe", "Frase", "Intención", ...[1, 2, 3].flatMap(k => CAMPOS.map(c => `Acción ${k}: ${c}`))];
const vacia = ["", "", "", "", "", ""];
const fila = (n: number, grupo: string, dia: string, escribe: string, frase: string, intencion: string, ...acciones: string[][]) =>
  [String(n), grupo, dia, escribe, frase, intencion, ...[0, 1, 2].flatMap(i => acciones[i] ?? vacia)];
const csv = (filas: string[][], sep = ";") => [CAB, ...filas].map(f => f.map(c => /[;,"\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c).join(sep)).join("\n");
const parcial = (filas: string[][], sep = ";") => planillaACorpus(FAMILIA, csv(filas, sep), { completo: false });

describe("planillas del corpus V8 con la familia real, seudonimizadas", () => {
  it("cambia nombres y apodos reales por inventados en el texto y en las respuestas", () => {
    const { corpus } = parcial([
      fila(1, "diaria", "14-12-2026", "Valentina", "Tengo que llevar a la Flo al dentista mañana a las 4 y el Agus necesita zapatillas", "crear",
        ["tarea", "Flo", "Valu", "Salud", "15-12-2026", "16:00"], ["tarea", "Agustín", "", "Compras", "", ""]),
      fila(2, "coordinación", "", "Vale", "NACHO, ¿puedes sacar a pasear a la Mota? La dejé en la Casa", "proponer",
        ["propuesta", "Mota", "Ignacio", "Mascotas", "", ""]),
    ]);
    const todo = JSON.stringify(corpus);
    for (const real of ["Valentina", "Vale", "Valu", "Ignacio", "Nacho", "NACHO", "Florencia", "Flo", "Agustín", "Agus", "Mota"]) expect(todo).not.toMatch(new RegExp(`\\b${real}\\b`));
    expect(corpus.integrantes).toEqual([{ nombre: "Carla", apodos: ["Carli", "Caro"] }, { nombre: "Andrés", apodos: ["Andy"] }]);
    expect(corpus.personas.map((p: { nombre: string }) => p.nombre)).toEqual(["Martina", "Lucas", "Canela", "Casa"]);
    expect(corpus.casos[0]).toEqual({ id: 1, grupos: ["diaria"], intencion: "crear", fecha: "2026-12-14", autor: "Carla",
      texto: "Tengo que llevar a la Marti al dentista mañana a las 4 y el Lucho necesita zapatillas",
      esperado: { elementos: [
        { tipo: "tarea", persona_a_cargo: "Martina", ejecutor: "Carla", ambito: "Salud", plazo_fecha: "2026-12-15", plazo_hora: "16:00" },
        { tipo: "tarea", persona_a_cargo: "Lucas", ejecutor: null, ambito: "Compras", plazo_fecha: null, plazo_hora: null },
      ] } });
    expect(corpus.casos[1]).toMatchObject({ fecha: "2026-12-14", autor: "Carla", texto: "Andy, ¿puedes sacar a pasear a la Canela? La dejé en la Casa" });
    expect(corpus.seudonimizado).toBe(true);
  });
  it("la casa no se cambia ni toca la palabra común «casa»", () => {
    expect(seudonimizar("llevar la mochila a la otra casa", [["Casa", "X"]].filter(() => false))).toBe("llevar la mochila a la otra casa");
    const { corpus } = parcial([fila(1, "diaria", "14-12-2026", "Ignacio", "Limpiar la casa el sábado", "crear", ["tarea", "Casa", "", "Hogar", "19-12-2026", ""])]);
    expect(corpus.casos[0].texto).toBe("Limpiar la casa el sábado");
    expect(corpus.casos[0].esperado.elementos[0].persona_a_cargo).toBe("Casa");
  });
  it("no reemplaza dentro de otras palabras y avisa nombres mal dictados", () => {
    const { corpus, avisos } = parcial([fila(1, "voz", "14-12-2026", "Ignacio", "la florista y el nacho con queso para florencia y floencia", "nota", ["nota", "", "", "", "", ""])]);
    expect(corpus.casos[0].texto).toBe("la florista y el Andy con queso para Martina y floencia");
    expect(avisos.join(" ")).toMatch(/floencia/);
  });
  it("acepta fechas y horas como se escriben en Chile y hereda el día", () => {
    expect([fechaIso("14-12-2026"), fechaIso("4/1/2027"), fechaIso("2026-12-14"), fechaIso("31-02-2027")]).toEqual(["2026-12-14", "2027-01-04", "2026-12-14", null]);
    expect([horaIso("9:30"), horaIso("16.00"), horaIso("25:00")]).toEqual(["09:30", "16:00", null]);
    const { corpus } = parcial([fila(1, "diaria", "14-12-2026", "Ignacio", "A", "crear", ["tarea"]), fila(2, "diaria", "", "Ignacio", "B", "crear", ["tarea"]), fila(3, "diaria", "15/12/2026", "Ignacio", "C", "crear", ["tarea"])]);
    expect(corpus.casos.map((c: { fecha: string }) => c.fecha)).toEqual(["2026-12-14", "2026-12-14", "2026-12-15"]);
  });
  it("lee CSV separado por comas y con BOM igual que por punto y coma", () => {
    const filas = [fila(1, "voz", "14-12-2026", "Ignacio", "Prueba sintética B", "crear", ["tarea", "Casa", "", "Hogar", "", ""])];
    expect(planillaACorpus(FAMILIA, "﻿" + csv(filas, ","), { completo: false })).toEqual(parcial(filas));
    expect(leerCsv("a;b\r\n1;2\r\n")).toEqual([["a", "b"], ["1", "2"]]);
  });
  it("rechaza ejemplos, repetidas, valores fuera de la familia y respuestas incoherentes", () => {
    const t = (...f: string[][]) => () => parcial(f);
    expect(t(fila(1, "diaria", "14-12-2026", "Ignacio", EJEMPLOS[3], "crear", ["tarea"]))).toThrow(/ejemplo/);
    expect(t(fila(1, "diaria", "14-12-2026", "Ignacio", "X", "crear", ["tarea", "Sofía"]))).toThrow(/a quién beneficia/);
    expect(t(fila(1, "diaria", "14-12-2026", "Ignacio", "X", "crear", ["tarea", "", "Flo"]))).toThrow(/quién lo hace/);
    expect(t(fila(1, "diaria", "14-12-2026", "Pedro", "X", "crear", ["tarea"]))).toThrow(/Escribe/);
    expect(t(fila(1, "diaria", "", "Ignacio", "X", "crear", ["tarea"]))).toThrow(/Escrita el/);
    expect(t(fila(1, "diaria", "14-12-2026", "Ignacio", "X", "crear", ["tarea", "", "", "Deportes"]))).toThrow(/ámbito/);
    expect(t(fila(1, "diaria", "14-12-2026", "Ignacio", "X", "crear", ["tarea", "", "", "", "2027-13-40", "25:00"]))).toThrow(/14-12-2026[\s\S]*16:00/);
    expect(t(fila(1, "diaria", "14-12-2026", "Ignacio", "X", "nota", ["nota", "Agus"]))).toThrow(/nota no lleva/);
    expect(t(fila(1, "diaria", "14-12-2026", "Ignacio", "X", "proponer", ["propuesta", "", "Nacho"]))).toThrow(/propuesta se le pide/);
    expect(t(fila(1, "diaria", "14-12-2026", "Ignacio", "X", "quizas", ["tarea"]))).toThrow(/intención/);
    expect(t(fila(1, "diaria", "14-12-2026", "Ignacio", "X", "crear", ["tarea"]), fila(2, "voz", "", "Ignacio", "x", "crear", ["tarea"]))).toThrow(/repetida/);
    expect(t(fila(1, "diaria", "14-12-2026", "Ignacio", "X", "crear"))).toThrow(/al menos una acción/);
    expect(t(fila(2, "diaria", "14-12-2026", "Ignacio", "X", "crear", ["tarea"]))).toThrow(/sin saltos/);
  });
  it("valida la planilla de familia", () => {
    const f = (texto: string) => () => planillaACorpus(texto, csv([]), { completo: false });
    expect(f("Nombre;Apodos;Tipo\nAna;;integrante")).toThrow(/persona a cargo/);
    expect(f("Nombre;Apodos;Tipo\nTomi;;hijo")).toThrow(/integrante/);
    expect(f("Nombre;Apodos;Tipo\nAna;;integrante\nTomi;;sobrino")).toThrow(/el tipo debe ser/);
    expect(f("Nombre;Apodos;Tipo\nAna;Tomi;integrante\nTomi;;hijo")).toThrow(/dos veces/);
  });
  it("un nombre real igual a uno inventado no se usa como seudónimo", () => {
    const { corpus } = planillaACorpus("Nombre;Apodos;Tipo\nCarla;;integrante\nMartina;Tina;hija", csv([fila(1, "diaria", "14-12-2026", "Carla", "Llevar a la Tina al doctor", "crear", ["tarea", "Martina", "Carla"])]), { completo: false });
    expect(corpus.casos[0]).toMatchObject({ autor: "Andrés", texto: "Llevar a la Lucho al doctor" });
    expect(corpus.casos[0].esperado.elementos[0]).toMatchObject({ persona_a_cargo: "Lucas", ejecutor: "Andrés" });
  });
  it("las planillas en blanco del repositorio no pasan como corpus completo", () => {
    const blanca = readFileSync("docs/inteligencia/v8/planilla-corpus-v8.csv", "utf8"), familia = readFileSync("docs/inteligencia/v8/familia-corpus-v8.csv", "utf8");
    expect(() => planillaACorpus(FAMILIA, blanca)).toThrow(/falta la frase/);
    expect(() => planillaACorpus(familia, blanca)).toThrow(/integrante/);
    expect(blanca.trim().split("\n")).toHaveLength(51);
  });
  it("exige 50 frases 20/15/15 cuando es el corpus completo", () => {
    const filas = Array.from({ length: 50 }, (_, i) => fila(i + 1, i < 20 ? "diaria" : i < 35 ? "voz" : "coordinación", i ? "" : "14-12-2026", "Ignacio", `Prueba sintética ${i + 1}`, "crear", ["tarea"]));
    expect(planillaACorpus(FAMILIA, csv(filas)).corpus.casos).toHaveLength(50);
    expect(() => planillaACorpus(FAMILIA, csv(filas.slice(0, 49)))).toThrow(/50 frases[\s\S]*coordinación/);
  });
});
