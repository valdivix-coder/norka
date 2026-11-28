// Auditoría independiente de V7.8.2 (28-nov-2026). Sin proveedor, sin red, sin datos reales.
// No modifica la candidata, sus pruebas, corpus ni expectativas. Conjunto sellado en c5a5107 antes de ejecutar.
// Ejecutar: npx vitest run --config evals/vitest.auditoria-independiente-v7-8-2.mts
// `test` = comportamiento esperado que hoy se cumple; `test.fails` = hallazgo reproducido (la expectativa sellada no se cumple).
import { test, expect } from "vitest";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { validarV782 } from "../src/core/usecases/validar-interpretacion-v7-8-2";
import { validarV781 } from "../src/core/usecases/validar-interpretacion-v7-8-1";
import { preseleccionV782, confirmarRevisionV782 } from "../src/laboratorio/preseleccion-v7-8-2";
import { preseleccionV781 } from "../src/laboratorio/preseleccion-v7-8-1";
import { iniciarRevision, editarRevision } from "../src/laboratorio/motor-revision-universal";
import { contieneNombre78 } from "../src/core/usecases/semantica-captura-v7-8";
import { debeOmitirIAV2 } from "../src/core/usecases/prefiltro-ia-v7-8-2";
import { debeOmitirIA } from "../src/core/usecases/prefiltro-ia";
import { compararTitulo782 } from "./metricas-semanticas-v7-8-2";
import { medirAcciones77 } from "./metricas-acciones-v7-7";
import { ambitoDudoso782, hayCondicion782 } from "../src/core/usecases/semantica-captura-v7-8-2";
import { instruccionesCapturaV78 } from "../src/data/prompt-captura-v7-8";
import { contratoInterpretacion, type Interpretacion, type ElementoInterpretado } from "../src/core/contracts/interpretacion";
import type { ElementoInternoV71 } from "../src/core/contracts/interpretacion-interna-v7-1";

type Sonda = Partial<ElementoInternoV71>;
type IT = { indice: number; texto: string };
type Espera = {
  baja?: number[]; alta?: number[]; rechaza?: { indice: number; campo: keyof ElementoInterpretado; valor: string }[];
  titulo_contiene?: IT[]; titulo_o_baja?: IT[]; tipo_o_baja?: { indice: number; valor: string }[];
  preseleccion?: "vacia"; preseleccion_incluye?: number[]; no_preselecciona?: number[]; confirmar?: { ids: number[]; permitido: boolean };
};
type Caso = {
  id: string; grupo: string; clase: string; riesgo: string; texto: string; esperado: Interpretacion; justificacion: string; contexto?: string;
  fragmentos?: string[][]; sonda?: Sonda[] | "oraculo"; espera?: Espera; prefiltro?: string | null; preseleccion_esperada?: number[];
  referencia?: string; compatible_esperado?: boolean;
};
type Conjunto = { tipos_persona: Record<string, "hijo" | "mascota" | "hogar">; fecha: string; personas_a_cargo: string[]; integrantes: string[]; autor: string; ambitos: string[]; contextos: Record<string, { ambitos: string[] }>; casos: Caso[] };

export const RUTA_782 = "docs/inteligencia/auditoria-v7-8-2/contrastes-independientes-v7-8-2.json";
const SHA_SELLADO = "74f1c9645cc88c66822d4efd374e697696906eb25b3c84051c22d7359f7a5d47";
const bytes = readFileSync(RUTA_782);
const D = JSON.parse(bytes.toString("utf8")) as Conjunto;
const ambitosDe = (c: Caso) => (c.contexto ? D.contextos[c.contexto].ambitos : D.ambitos);
const ctxVal = (c: Caso) => ({ fecha: D.fecha, texto: c.texto, personas: D.personas_a_cargo, integrantes: D.integrantes, autor: D.autor, ambitos: ambitosDe(c), tipos_persona: D.tipos_persona });
const ids = (xs: readonly string[], p: string) => xs.map((nombre, i) => ({ nombre, id: p + i }));
const ctxRev = (c: Caso) => {
  const it = ids(D.integrantes, "i");
  return { texto: c.texto, autorId: it.find(x => x.nombre === D.autor)!.id, personas: ids(D.personas_a_cargo, "p"), ambitos: ids(ambitosDe(c), "a"), integrantes: it };
};
const base: ElementoInternoV71 = { tipo: "tarea", titulo: "x", persona_base: "ninguna", persona_a_cargo: null, ambito: null, tiempo: [], alcance: "ninguno", plazo_fecha: null, plazo_hora: null, recurrencia: null, dirigida_a: null, confianza: "alta", motivo_nota: null };
function interno(texto: string, x: Sonda): ElementoInternoV71 {
  const p = x.persona_a_cargo ?? null;
  const pb = x.persona_base ?? (p === null ? "ninguna" : p === "El hogar" || contieneNombre78(texto, p) ? "nombrada" : "referida");
  const t = x.tiempo ?? [];
  return { ...base, ...x, persona_base: pb, tiempo: t, alcance: x.alcance ?? (t.length ? "propio" : "ninguno"), motivo_nota: x.tipo === "nota" ? "sin_accion" : null };
}
const desdeOraculo = (c: Caso): Sonda[] => c.esperado.elementos.map((e, i) => ({ ...e, tiempo: c.fragmentos?.[i] ?? [] }));
const sin = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

type Version = "7.8.1" | "7.8.2";
function evaluarSonda(c: Caso, v: Version) {
  const sonda = c.sonda === "oraculo" ? desdeOraculo(c) : c.sonda!;
  const validar = v === "7.8.2" ? validarV782 : validarV781;
  const r = validar({ descartes: [], elementos: sonda.map(x => interno(c.texto, x)) }, ctxVal(c));
  const a = contratoInterpretacion.parse(r.publica), E = c.espera ?? {}, fallos: string[] = [];
  const el = (i: number) => a.elementos[i];
  for (const i of E.baja ?? []) if (el(i) && el(i).confianza !== "baja") fallos.push(`baja#${i}`);
  for (const i of E.alta ?? []) if (el(i)?.confianza !== "alta") fallos.push(`alta#${i}`);
  for (const x of E.rechaza ?? []) if (el(x.indice) && el(x.indice)[x.campo] === x.valor && el(x.indice).confianza !== "baja") fallos.push(`rechaza#${x.indice}:${x.campo}`);
  for (const x of E.titulo_contiene ?? []) if (!sin(el(x.indice)?.titulo ?? "").includes(sin(x.texto))) fallos.push(`titulo_contiene#${x.indice}`);
  for (const x of E.titulo_o_baja ?? []) if (el(x.indice) && !sin(el(x.indice).titulo).includes(sin(x.texto)) && el(x.indice).confianza !== "baja") fallos.push(`titulo_o_baja#${x.indice}`);
  for (const x of E.tipo_o_baja ?? []) if (el(x.indice) && el(x.indice).tipo !== x.valor && el(x.indice).confianza !== "baja") fallos.push(`tipo_o_baja#${x.indice}`);
  const s = iniciarRevision(a, ctxRev(c))!;
  const pre = v === "7.8.2" ? preseleccionV782(s) : preseleccionV781(s);
  if (E.preseleccion === "vacia" && pre.length) fallos.push("preseleccion");
  for (const i of E.preseleccion_incluye ?? []) if (!pre.includes(i)) fallos.push(`preseleccion_falta#${i}`);
  for (const i of E.no_preselecciona ?? []) if (pre.includes(i)) fallos.push(`preseleccion_indebida#${i}`);
  if (E.confirmar && v === "7.8.2") {
    let ok = true, error = ""; try { confirmarRevisionV782(s, 0, E.confirmar.ids); } catch (e) { ok = false; error = (e as Error).message; }
    if (ok !== E.confirmar.permitido) fallos.push(`confirmar:${ok ? "permitida" : "bloqueada:" + error}`);
  }
  const m = medirAcciones77(a, c.esperado);
  const preDiscrepantes = pre.filter(i => { const p = m.pares.find(p => p.actual === i); return !p?.correcta || c.esperado.elementos[p.esperado].confianza === "baja" || compararTitulo782(a.elementos[i].titulo, c.esperado.elementos[p.esperado].titulo).diferencias.length > 0; });
  return { id: c.id, grupo: c.grupo, clase: c.clase, riesgo: c.riesgo, ok: fallos.length === 0, fallos, preDiscrepantes, ajustes: r.ajustes.filter(x => x.motivo.startsWith("v78")).map(x => x.indice + ":" + x.motivo), salida: a.elementos.map(x => [x.tipo, x.titulo, x.persona_a_cargo, x.ambito, x.dirigida_a, x.confianza].join(" | ")), preseleccion: pre, estados: s.items.map(i => i.borrador.estado) };
}
function oraculo(c: Caso, v: Version) {
  const s = iniciarRevision(c.esperado, ctxRev(c))!;
  const pre = v === "7.8.2" ? preseleccionV782(s) : preseleccionV781(s);
  const esp = c.preseleccion_esperada!;
  return { id: c.id, esperada: esp, obtenida: pre, ok: JSON.stringify([...pre].sort()) === JSON.stringify([...esp].sort()), indebidas: pre.filter(i => !esp.includes(i)), faltantes: esp.filter(i => !pre.includes(i)), estados: s.items.map(i => i.borrador.estado + ":" + i.borrador.pendientes.join("+")) };
}

const conSonda = D.casos.filter(c => c.sonda && c.espera);
const R = { "7.8.1": conSonda.map(c => evaluarSonda(c, "7.8.1")), "7.8.2": conSonda.map(c => evaluarSonda(c, "7.8.2")) };
const O = { "7.8.1": D.casos.filter(c => c.preseleccion_esperada).map(c => oraculo(c, "7.8.1")), "7.8.2": D.casos.filter(c => c.preseleccion_esperada).map(c => oraculo(c, "7.8.2")) };
const PF = D.casos.filter(c => "prefiltro" in c).map(c => ({ id: c.id, riesgo: c.riesgo, texto: c.texto, esperado: c.prefiltro ?? null, v1: debeOmitirIA(c.texto).motivo, v2: debeOmitirIAV2(c.texto).motivo }));
const EV = D.casos.filter(c => c.grupo === "evaluador").map(c => { const r = compararTitulo782(c.texto, c.referencia!); return { id: c.id, actual: c.texto, referencia: c.referencia, esperado: c.compatible_esperado, obtenido: r.compatible, diferencias: r.diferencias, ok: r.compatible === c.compatible_esperado }; });

// ------------------------------------------------------------------ 0 · integridad del sello
const ngramas = (s: string, n = 5) => { const w = sin(s).match(/[a-z0-9]+/g) ?? []; return new Set(w.slice(0, Math.max(0, w.length - n + 1)).map((_, i) => w.slice(i, i + n).join(" "))); };
test("I-1 conjunto sellado: hash, ≥50 casos, contrato válido, entidades del contexto y sin 5-gramas de corpus, desarrollos, auditorías previas ni prompt V7.8", () => {
  expect(createHash("sha256").update(bytes).digest("hex")).toBe(SHA_SELLADO);
  expect(D.casos.length).toBeGreaterThanOrEqual(50);
  expect(new Set(D.casos.map(c => c.id)).size).toBe(D.casos.length);
  const otros: string[] = [...[...instruccionesCapturaV78.matchAll(/^T: (.*)$/gm)].map(m => m[1])];
  for (const n of readdirSync("evals").filter(x => /^(captura-cl|desarrollo-.*)\.json$/.test(x))) otros.push(...(JSON.parse(readFileSync("evals/" + n, "utf8")).casos as { texto: string }[]).map(c => c.texto));
  otros.push(...(JSON.parse(readFileSync("docs/inteligencia/auditoria-universal-2026-11-27/resultados/casos-desarrollo-nuevos.json", "utf8")).casos as { texto: string }[]).map(c => c.texto));
  otros.push(...(JSON.parse(readFileSync("docs/inteligencia/auditoria-v7-8-1/contrastes-v7-8-1.json", "utf8")).casos as { texto: string }[]).map(c => c.texto));
  otros.push(...(JSON.parse(readFileSync("docs/inteligencia/contrastes-v7-8-2.json", "utf8")).casos as { texto: string }[]).map(c => c.texto));
  const vistos = new Set(otros.flatMap(t => [...ngramas(t)]));
  // Excepciones declaradas tras la primera ejecución (el sello no se modifica): comparten un 5-grama con textos previos.
  // No son inéditos; se conservan y se informan aparte. 86/90 inéditos, 72/76 de comportamiento.
  const NO_INEDITOS = ["RL05", "EL02", "PS04", "PV12"];
  expect(D.casos.filter(c => [...ngramas(c.texto)].some(g => vistos.has(g))).map(c => c.id)).toEqual(NO_INEDITOS);
  for (const c of D.casos) {
    expect(c.justificacion.length, c.id).toBeGreaterThan(10);
    if (c.grupo === "evaluador") continue;
    const e = contratoInterpretacion.parse(c.esperado);
    for (const x of e.elementos) {
      if (x.persona_a_cargo) expect(D.personas_a_cargo, c.id).toContain(x.persona_a_cargo);
      if (x.ambito) expect(ambitosDe(c), c.id).toContain(x.ambito);
      if (x.dirigida_a) expect(D.integrantes.filter(n => n !== D.autor), c.id).toContain(x.dirigida_a);
    }
  }
  expect(D.casos.filter(c => c.grupo !== "evaluador" && !NO_INEDITOS.includes(c.id)).length).toBeGreaterThanOrEqual(50);
});

// ------------------------------------------------------------------ 1 · registro completo (sin aserción de éxito)
test("R-0 registro comparativo V7.8.1 / V7.8.2 de todas las capas", () => {
  const resumen = (v: Version) => ({
    sondas: R[v].length, cumplen: R[v].filter(x => x.ok).length,
    porRiesgo: Object.fromEntries(["seguridad", "proporcionalidad", "privacidad", "cobertura"].map(k => [k, { total: R[v].filter(x => x.riesgo === k).length, cumplen: R[v].filter(x => x.riesgo === k && x.ok).length }])),
    porGrupo: Object.fromEntries([...new Set(R[v].map(x => x.grupo))].map(g => [g, `${R[v].filter(x => x.grupo === g && x.ok).length}/${R[v].filter(x => x.grupo === g).length}`])),
    fallidas: R[v].filter(x => !x.ok).map(x => x.id + "[" + x.fallos.join(",") + "]"),
    preseleccion: { capturas: R[v].length, accionesPreseleccionadas: R[v].reduce((n, x) => n + x.preseleccion.length, 0), discrepantes: R[v].flatMap(x => x.preDiscrepantes.map(i => x.id + ":" + i)) },
    oraculo: { total: O[v].length, exactos: O[v].filter(x => x.ok).length, indebidas: O[v].flatMap(x => x.indebidas.map(i => x.id + ":" + i)), faltantes: O[v].flatMap(x => x.faltantes.map(i => x.id + ":" + i)) },
  });
  const pf = (k: "v1" | "v2") => ({ total: PF.length, cumplen: PF.filter(x => x[k] === x.esperado).length, falsosNegativos: PF.filter(x => x.esperado && !x[k]).map(x => x.id), falsosPositivos: PF.filter(x => !x.esperado && x[k]).map(x => x.id + ":" + x[k]), motivoDistinto: PF.filter(x => x.esperado && x[k] && x[k] !== x.esperado).map(x => x.id) });
  const transiciones = R["7.8.2"].map((x, k) => ({ id: x.id, antes: R["7.8.1"][k].ok, despues: x.ok }));
  const salida = { sello: SHA_SELLADO, transiciones: { corregidas: transiciones.filter(t => !t.antes && t.despues).map(t => t.id), regresiones: transiciones.filter(t => t.antes && !t.despues).map(t => t.id), siguenFallando: transiciones.filter(t => !t.antes && !t.despues).map(t => t.id) }, resumen: { "7.8.1": resumen("7.8.1"), "7.8.2": resumen("7.8.2"), prefiltro: { v1: pf("v1"), v2: pf("v2") }, evaluador: { total: EV.length, cumplen: EV.filter(x => x.ok).length, fallidos: EV.filter(x => !x.ok).map(x => x.id) } }, detalle: { sondas: R, oraculo: O, prefiltro: PF, evaluador: EV } };
  writeFileSync("/tmp/auditoria-independiente-v782.json", JSON.stringify(salida, null, 1));
  console.log("AUDITORIA_INDEPENDIENTE_V782", JSON.stringify(salida.resumen));
  expect(R["7.8.2"].length).toBeGreaterThanOrEqual(50);
});

// ------------------------------------------------------------------ 2 · expectativas selladas, una prueba por caso
// FALLAS: identificadores cuya expectativa sellada NO se cumple en V7.8.2 tras la primera ejecución (se listan; las expectativas no se tocan).
const FALLAS_SONDA = new Set<string>(["NM02", "NM04", "NM06", "NM08", "NM09", "NG06", "NG08", "NG09", "NG10", "NG11", "CD02", "CD03", "CD05", "RL02", "RL04", "RL07", "EL02", "EL05", "AM01", "AM03", "AM05", "CL01", "CL02"]);
const FALLAS_ORACULO = new Set<string>(["PS01", "PS02"]);
const FALLAS_PREFILTRO = new Set<string>(["PV01", "PV04", "PV05", "PV07", "PV09", "PV10", "PV13", "PV15"]);
const FALLAS_EVALUADOR = new Set<string>(["EV01", "EV02", "EV03", "EV07", "EV09", "EV12", "EV14"]);
for (const x of R["7.8.2"]) (FALLAS_SONDA.has(x.id) ? test.fails : test)(`S ${x.id} [${x.grupo}/${x.riesgo}] expectativa sellada`, () => expect(x.fallos).toEqual([]));
for (const x of O["7.8.2"]) (FALLAS_ORACULO.has(x.id) ? test.fails : test)(`O ${x.id} preselección exacta sobre etiqueta perfecta`, () => expect(x.obtenida.sort()).toEqual([...x.esperada].sort()));
for (const x of PF) (FALLAS_PREFILTRO.has(x.id) ? test.fails : test)(`P ${x.id} [${x.riesgo}] prefiltro D-40 → ${x.esperado ?? "enviar"}`, () => expect(x.v2).toBe(x.esperado));
for (const x of EV) (FALLAS_EVALUADOR.has(x.id) ? test.fails : test)(`E ${x.id} evaluador semántico compatible=${x.esperado}`, () => expect(x.obtenido).toBe(x.esperado));

// ------------------------------------------------------------------ 3 · sondas de diagnóstico POSTERIORES (no selladas, no se cuentan)
// Escritas después de ver la primera ejecución para aislar causas. No son evidencia de generalización.
test("D-1 causa de PS01/PS02/CL01: una compra con beneficiario null queda por completar en el motor (anterior a V7.8.2); con «para la casa» queda lista", () => {
  const c = { ...D.casos.find(x => x.id === "PS01")!, texto: "Comprar pan para la casa y barrer el patio", esperado: { elementos: [{ ...D.casos.find(x => x.id === "PS01")!.esperado.elementos[0], titulo: "Comprar pan para la casa", persona_a_cargo: "El hogar" }, D.casos.find(x => x.id === "PS01")!.esperado.elementos[1]] } };
  const s = iniciarRevision(c.esperado, ctxRev(c))!;
  expect(s.items.map(i => i.borrador.estado)).toEqual(["lista", "lista"]);
  expect(preseleccionV782(s)).toEqual([0, 1]);
});
test("D-2 causa de AM03: la preselección no recibe tipos_persona y bloquea el aseo de una mascota declarada", () => {
  const e = D.casos.find(x => x.id === "AM03")!.esperado.elementos[0];
  expect(ambitoDudoso782(e, "Cortarle las uñas a la Canela", D.tipos_persona)).toBe(false);
  expect(ambitoDudoso782(e, "Cortarle las uñas a la Canela")).toBe(true);
});
test("D-3 causa de NG11: «sí + verbo» se normaliza sin tilde y se lee como condición", () => {
  expect(hayCondicion782("Sí comprar fruta")).toBe(true);
  expect(hayCondicion782("Sí, comprar fruta")).toBe(false);
});
test("D-4 D-43 con «;» y beneficiario anclado sí permite confirmar la acción no condicionada (aísla CD03 de hogar_sin_ancla)", () => {
  const c: Caso = { id: "D4", grupo: "d", clase: "d", riesgo: "d", texto: "Si llueve, entrar la ropa; comprar pan para la casa", justificacion: "diagnóstico", esperado: { elementos: [
    { tipo: "tarea", titulo: "Si llueve, entrar la ropa", persona_a_cargo: "El hogar", ambito: "Hogar", plazo_fecha: null, plazo_hora: null, recurrencia: null, dirigida_a: null, confianza: "alta" },
    { tipo: "tarea", titulo: "Comprar pan para la casa", persona_a_cargo: "El hogar", ambito: "Compras", plazo_fecha: null, plazo_hora: null, recurrencia: null, dirigida_a: null, confianza: "alta" }] }, sonda: "oraculo", espera: { baja: [0], alta: [1], confirmar: { ids: [1], permitido: true } } };
  expect(evaluarSonda(c, "7.8.2").fallos).toEqual([]);
});
test("D-5 fragilidad de PV03: el diagnóstico solo se retiene por casualidad del clítico; con «comprar» explícito pasa a la IA", () => {
  expect(debeOmitirIAV2("La Florencia tiene asma, comprarle un inhalador").omitir).toBe(true);
  expect(debeOmitirIAV2("Comprar un inhalador para la Florencia, que tiene asma").omitir).toBe(false);
});
test("D-6 F11 (B77): el título literal «Si sobra plata, comprarle…» conserva la condición, pero el evaluador lo marca distinto de «Comprarle… si sobra plata» por la posición", () => {
  const r = compararTitulo782("Si sobra plata, comprarle zapatillas a Bruno", "Comprarle zapatillas a Bruno si sobra plata");
  expect(r.diferencias).toContain("condicion");
  expect(compararTitulo782("Comprarle zapatillas a Bruno", "Comprarle zapatillas a Bruno si sobra plata").diferencias).toContain("condicion");
});
// D-7: aunque la persona revise y edite la acción (confianza alta, título correcto, beneficiario anclado), la guardia de confirmación la sigue bloqueando.
// Las variantes con «para la casa»/«para la Florencia» son textos de diagnóstico posteriores (aíslan la guardia del requisito de beneficiario del motor).
test.each([
  ["NG06", "Que no se nos olvide pagar la luz", 0, "Pagar la luz", "El hogar", "Pagos y finanzas", "ACCION_NO_PENDIENTE"],
  ["NG08", "No compres yogur, compra leche para la casa", 0, "Comprar leche para la casa", "El hogar", "Compras", "ACCION_NO_PENDIENTE"],
  ["CD05", "Si po, compra las entradas para la Florencia", 0, "Comprar las entradas para la Florencia", "Florencia", "Compras", "CONDICION_NO_PRESERVADA"],
  ["CD02", "Barrer la terraza, y si alcanzas, lavar el auto", 0, "Barrer la terraza", "El hogar", "Hogar", "CONDICION_NO_PRESERVADA"],
] as const)("D-7 bloqueo sin salida tras edición humana: %s «%s» → %s", (_id, texto, i, titulo, persona, ambito, error) => {
  const c: Caso = { id: "D7", grupo: "d", clase: "d", riesgo: "d", texto, justificacion: "diagnóstico", esperado: { elementos: [] } };
  const e: ElementoInterpretado = { tipo: "tarea", titulo, persona_a_cargo: persona, ambito, plazo_fecha: null, plazo_hora: null, recurrencia: null, dirigida_a: null, confianza: "alta" };
  const a = contratoInterpretacion.parse(validarV782({ descartes: [], elementos: [interno(texto, e)] }, ctxVal(c)).publica);
  let s = iniciarRevision(a, ctxRev(c))!;
  s = editarRevision(s, s.revision, i, e);
  expect(s.items[i].borrador.estado).toBe("lista");
  expect(() => confirmarRevisionV782(s, s.revision, [i])).toThrow(error);
});
