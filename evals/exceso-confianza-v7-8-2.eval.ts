// Auditoría independiente V7.8.2 · análisis de excesos de confianza (referencia «baja», salida «alta»).
// Copia del cargador congelado de replay-v7-8-2.eval.ts; sin proveedor. Sin artefactos de Actions usa solo los 61 fixtures versionados.
import { test, expect } from "vitest";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { cargarFixtures } from "./replay-validadores";
import { validarV782 } from "../src/core/usecases/validar-interpretacion-v7-8-2";
import { validarV781 } from "../src/core/usecases/validar-interpretacion-v7-8-1";
import { validarV77 } from "../src/core/usecases/validar-interpretacion-v7-7";
import { medirAcciones77 } from "./metricas-acciones-v7-7";
import { medirInvariantes782 } from "./metricas-semanticas-v7-8-2";
import { prepararDesarrollo77 } from "./preparar-desarrollo-v7-7";
import { contratoInterpretacion, type Interpretacion } from "../src/core/contracts/interpretacion";
import type { SalidaInternaV71 } from "../src/core/contracts/interpretacion-interna-v7-1";
import type { ContextoV74 } from "../src/core/usecases/validar-interpretacion-v7-4";
type Caso = { fuente: string; id: number; version: string; ctx: ContextoV74; interna: SalidaInternaV71; esperado: Interpretacion };

function cargar(): { casos: Caso[]; completo: boolean } {
  const casos: Caso[] = [];
  for (const f of cargarFixtures()) for (const c of f.casos) for (const [version, b] of Object.entries(c.brazos)) {
    if (version === "6.0" || b.estado !== "valida" || !b.brutaInterna || !b.bruta) continue;
    casos.push({ fuente: f.fuente.run, id: c.id, version, ctx: { fecha: f.contexto.fecha, texto: c.texto, personas: f.contexto.personas_a_cargo, integrantes: f.contexto.integrantes, ambitos: f.contexto.ambitos, autor: f.contexto.autor }, interna: b.brutaInterna, esperado: c.esperado });
  }
  const rutas = ["/tmp/replay-v73/salida-eval-v7-3.json", "/tmp/replay-v74/salida-eval-v7-4.json", "/tmp/replay-v75/salida-eval-v7-5.json", "/tmp/replay-resistencia/salida-eval-v7-5.json", "/tmp/replay-b77/salida-b-v7-7.json"];
  if (!rutas.every(existsSync)) return { casos, completo: false };
  for (const [ruta, corpus, fuente] of [[rutas[0], "desarrollo-v7-3", "45994191002"], [rutas[1], "desarrollo-v7-4", "46034647175"], [rutas[2], "desarrollo-v7-5", "46037265864"], [rutas[3], "desarrollo-v7-4", "46039721333"]]) {
    const j = JSON.parse(readFileSync(ruta, "utf8")), c = JSON.parse(readFileSync("evals/" + corpus + ".json", "utf8"));
    for (const d of j.detalle) { if (d.version === "6.0" || d.estado !== "valida" || !d.brutaInterna || !d.bruta) continue; const q = c.casos.find((x: { id: number }) => x.id === d.id); casos.push({ fuente, id: d.id, version: d.version, ctx: { fecha: c.fecha, texto: q.texto, personas: c.personas_a_cargo, integrantes: c.integrantes, ambitos: c.ambitos, autor: c.autor }, interna: d.brutaInterna, esperado: q.esperado }); }
  }
  const jB = JSON.parse(readFileSync(rutas[4], "utf8")), prep = prepararDesarrollo77();
  for (const f of jB.filas) { if (f.estado !== "valida") continue; const x = prep.entradas.find(x => x.id === f.id)!; const q = x.corpus.casos[0], c = x.corpus; casos.push({ fuente: "B77", id: q.id, version: "7.7", ctx: { fecha: c.fecha, texto: q.texto, personas: c.personas_a_cargo, integrantes: c.integrantes, ambitos: c.ambitos, autor: c.autor }, interna: f.datos.interna, esperado: q.esperado }); }
  return { casos, completo: true };
}

test("X-1 excesos de confianza V7.7 / V7.8.1 / V7.8.2 con texto, salida, referencia y ajustes", () => {
  const { casos, completo } = cargar();
  const filas = casos.flatMap(c => {
    const salida = (v: "7.7" | "7.8.1" | "7.8.2") => { const r = v === "7.8.2" ? validarV782(structuredClone(c.interna), c.ctx) : v === "7.8.1" ? validarV781(structuredClone(c.interna), c.ctx) : validarV77(structuredClone(c.interna), c.ctx); return { a: contratoInterpretacion.parse(r.publica), ajustes: r.ajustes }; };
    const n = salida("7.8.2"), m = medirAcciones77(n.a, c.esperado), v77 = salida("7.7"), v781 = salida("7.8.1");
    return m.pares.flatMap(p => {
      const x = n.a.elementos[p.actual], ref = c.esperado.elementos[p.esperado];
      if (ref.confianza !== "baja" || x.confianza !== "alta") return [];
      return [{ fuente: c.fuente, id: c.id, version: c.version, texto: c.ctx.texto, indice: p.actual, n: n.a.elementos.length, nRef: c.esperado.elementos.length, correcta: p.correcta, camposDistintos: p.campos,
        salida: [x.tipo, x.titulo, x.persona_a_cargo, x.ambito, x.plazo_fecha, x.plazo_hora, x.dirigida_a].join(" | "),
        referencia: [ref.tipo, ref.titulo, ref.persona_a_cargo, ref.ambito, ref.plazo_fecha, ref.plazo_hora, ref.dirigida_a].join(" | "),
        brutaInterna: c.interna.elementos[p.actual]?.confianza, v77: v77.a.elementos[p.actual]?.confianza, v781: v781.a.elementos[p.actual]?.confianza,
        ajustes: n.ajustes.filter(a => a.indice === p.actual).map(a => a.motivo) }];
    });
  });
  const salida = { completo, respuestas: casos.length, excesos: filas.length, filas };
  writeFileSync("/tmp/exceso-v782.json", JSON.stringify(salida, null, 1));
  console.log("EXCESO_V782", JSON.stringify({ completo, respuestas: casos.length, excesos: filas.length }));
  if (completo) { expect(casos.length).toBe(187); expect(filas.length).toBe(19); } else expect(casos.length).toBe(61);
});

test("X-2 discrepancias de invariantes semánticos V7.8.2 (polaridad, monto, condición, cantidad) con texto y títulos", () => {
  const { casos, completo } = cargar();
  const filas = casos.flatMap(c => {
    const a = contratoInterpretacion.parse(validarV782(structuredClone(c.interna), c.ctx).publica), m = medirInvariantes782(a, c.esperado);
    return m.detalles.filter(d => d.diferencias.length).map(d => ({ fuente: c.fuente, id: c.id, version: c.version, texto: c.ctx.texto, salida: a.elementos[d.indice].titulo, referencia: c.esperado.elementos[d.esperado].titulo, diferencias: d.diferencias, compatible: d.compatible }));
  });
  writeFileSync("/tmp/invariantes-v782.json", JSON.stringify({ completo, respuestas: casos.length, filas }, null, 1));
  console.log("INVARIANTES_V782", JSON.stringify({ completo, discrepancias: filas.length }));
  expect(casos.length).toBe(completo ? 187 : 61);
});
