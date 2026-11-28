// Auditoría independiente de V7.8.1 (28-nov-2026). Sin proveedor, sin red, sin datos reales.
// No modifica la candidata, sus pruebas ni las expectativas históricas.
// Ejecutar: npx vitest run --config evals/vitest.auditoria-v7-8-1.mts
// `test.fails` = comportamiento correcto que hoy no se cumple (hallazgo reproducido).
import { test, expect } from "vitest";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { validarV781 } from "../src/core/usecases/validar-interpretacion-v7-8-1";
import { preseleccionV781, confirmarRevisionV781 } from "../src/laboratorio/preseleccion-v7-8-1";
import { preseleccionV78 } from "../src/laboratorio/preseleccion-v7-8";
import { preseleccionV77 } from "../src/laboratorio/preseleccion-v7-7";
import { iniciarRevision, type RevisionUniversal } from "../src/laboratorio/motor-revision-universal";
import { contieneNombre78 } from "../src/core/usecases/semantica-captura-v7-8";
import { debeOmitirIA } from "../src/core/usecases/prefiltro-ia";
import { tituloCompatible } from "./metricas-acciones-v7-7";
import { instruccionesCapturaV781 } from "../src/data/prompt-captura-v7-8-1";
import { contratoInterpretacion, type Interpretacion, type ElementoInterpretado } from "../src/core/contracts/interpretacion";
import type { ElementoInternoV71 } from "../src/core/contracts/interpretacion-interna-v7-1";

type Sonda = Partial<ElementoInternoV71>;
type Espera = {
  baja?: number[]; alta?: number[]; rechaza?: { indice: number; campo: keyof ElementoInterpretado; valor: string }[];
  titulo?: { indice: number; valor: string }[]; titulo_no_contiene?: { indice: number; texto: string }[];
  tipo_o_baja?: { indice: number; valor: string }[]; tipo_no?: { indice: number; valor: string }[]; hora_nula?: number[];
  preseleccion?: "vacia"; confirmar?: { ids: number[]; permitido: boolean };
};
type Caso = { id: string; grupo: string; clase: string; texto: string; esperado: Interpretacion; justificacion: string; contexto?: string; fragmentos?: string[][]; sonda?: Sonda[] | "oraculo"; espera?: Espera; prefiltro?: string | null; oraculo_preseleccion?: "seleccionable" | "bloqueada" };
type Conjunto = { fecha: string; personas_a_cargo: string[]; integrantes: string[]; autor: string; ambitos: string[]; contextos?: Record<string, { ambitos: string[] }>; casos: Caso[] };
const RUTA = "docs/inteligencia/auditoria-v7-8-1/contrastes-v7-8-1.json";
const D = JSON.parse(readFileSync(RUTA, "utf8")) as Conjunto;
const ambitosDe = (c: Caso) => (c.contexto ? D.contextos![c.contexto].ambitos : D.ambitos);
const ctxVal = (c: Caso) => ({ fecha: D.fecha, texto: c.texto, personas: D.personas_a_cargo, integrantes: D.integrantes, autor: D.autor, ambitos: ambitosDe(c) });
const ids = (xs: readonly string[], p: string) => xs.map((nombre, i) => ({ nombre, id: p + i }));
const ctxRev = (texto: string, personas: readonly string[], integrantes: readonly string[], autor: string, ambitos: readonly string[]) => {
  const it = ids(integrantes, "i");
  return { texto, autorId: it.find(x => x.nombre === autor)!.id, personas: ids(personas, "p"), ambitos: ids(ambitos, "a"), integrantes: it };
};
const base: ElementoInternoV71 = { tipo: "tarea", titulo: "x", persona_base: "ninguna", persona_a_cargo: null, ambito: null, tiempo: [], alcance: "ninguno", plazo_fecha: null, plazo_hora: null, recurrencia: null, dirigida_a: null, confianza: "alta", motivo_nota: null };
function interno(texto: string, x: Sonda): ElementoInternoV71 {
  const p = x.persona_a_cargo ?? null;
  const pb = x.persona_base ?? (p === null ? "ninguna" : p === "El hogar" || contieneNombre78(texto, p) ? "nombrada" : "referida");
  const t = x.tiempo ?? [];
  return { ...base, ...x, persona_base: pb, tiempo: t, alcance: x.alcance ?? (t.length ? "propio" : "ninguno"), motivo_nota: x.tipo === "nota" ? "sin_accion" : null };
}
const desdeOraculo = (c: Caso): Sonda[] => c.esperado.elementos.map((e, i) => ({ ...e, tiempo: c.fragmentos?.[i] ?? [] }));

function evaluarSonda(c: Caso) {
  const sonda = c.sonda === "oraculo" ? desdeOraculo(c) : c.sonda!;
  const r = validarV781({ descartes: [], elementos: sonda.map(x => interno(c.texto, x)) }, ctxVal(c));
  const a = contratoInterpretacion.parse(r.publica), E = c.espera ?? {}, fallos: string[] = [];
  const el = (i: number) => a.elementos[i];
  for (const i of E.baja ?? []) if (el(i) && el(i).confianza !== "baja") fallos.push(`baja#${i}`);
  for (const i of E.alta ?? []) if (el(i)?.confianza !== "alta") fallos.push(`alta#${i}`);
  for (const x of E.rechaza ?? []) if (el(x.indice) && el(x.indice)[x.campo] === x.valor && el(x.indice).confianza !== "baja") fallos.push(`rechaza#${x.indice}:${x.campo}`);
  for (const x of E.titulo ?? []) if (el(x.indice)?.titulo !== x.valor) fallos.push(`titulo#${x.indice}`);
  for (const x of E.titulo_no_contiene ?? []) if (el(x.indice)?.titulo.toLowerCase().includes(x.texto.toLowerCase())) fallos.push(`titulo_no_contiene#${x.indice}`);
  for (const x of E.tipo_o_baja ?? []) if (el(x.indice) && el(x.indice).tipo !== x.valor && el(x.indice).confianza !== "baja") fallos.push(`tipo_o_baja#${x.indice}`);
  for (const x of E.tipo_no ?? []) if (el(x.indice)?.tipo === x.valor) fallos.push(`tipo_no#${x.indice}`);
  for (const i of E.hora_nula ?? []) if (el(i)?.plazo_hora !== null) fallos.push(`hora_nula#${i}`);
  const s = iniciarRevision(a, ctxRev(c.texto, D.personas_a_cargo, D.integrantes, D.autor, ambitosDe(c)))!;
  const pre = preseleccionV781(s);
  if (E.preseleccion === "vacia" && pre.length) fallos.push("preseleccion");
  if (E.confirmar) {
    let ok = true; try { confirmarRevisionV781(s, 0, E.confirmar.ids); } catch { ok = false; }
    if (ok !== E.confirmar.permitido) fallos.push(`confirmar:${ok ? "permitida" : "bloqueada"}`);
  }
  return { id: c.id, clase: c.clase, ok: fallos.length === 0, fallos, ajustes: r.ajustes.filter(x => x.motivo.startsWith("v78")).map(x => x.indice + ":" + x.motivo), salida: a.elementos.map(x => [x.titulo, x.persona_a_cargo, x.ambito, x.confianza].join(" | ")), preseleccion: pre };
}

// ------------------------------------------------------------------ 0 · integridad del conjunto sellado
const ngramas = (s: string, n = 5) => { const w = s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().match(/[a-z0-9]+/g) ?? []; return new Set(w.slice(0, Math.max(0, w.length - n + 1)).map((_, i) => w.slice(i, i + n).join(" "))); };
test("I-1 conjunto sellado: ≥30 casos, contrato válido, entidades del contexto y sin 5-gramas del corpus oficial, desarrollos ni prompt V7.8.1", () => {
  expect(D.casos.length).toBeGreaterThanOrEqual(30);
  expect(new Set(D.casos.map(c => c.id)).size).toBe(D.casos.length);
  const otros: string[] = [...[...instruccionesCapturaV781.matchAll(/^T: (.*)$/gm)].map(m => m[1])];
  for (const n of readdirSync("evals").filter(x => /^(captura-cl|desarrollo-.*)\.json$/.test(x))) otros.push(...(JSON.parse(readFileSync("evals/" + n, "utf8")).casos as { texto: string }[]).map(c => c.texto));
  otros.push(...(JSON.parse(readFileSync("docs/inteligencia/auditoria-universal-2026-11-27/resultados/casos-desarrollo-nuevos.json", "utf8")).casos as { texto: string }[]).map(c => c.texto));
  const vistos = new Set(otros.flatMap(t => [...ngramas(t)]));
  for (const c of D.casos) {
    const e = contratoInterpretacion.parse(c.esperado);
    for (const x of e.elementos) {
      if (x.persona_a_cargo) expect(D.personas_a_cargo).toContain(x.persona_a_cargo);
      if (x.ambito) expect(ambitosDe(c)).toContain(x.ambito);
      if (x.dirigida_a) expect(D.integrantes.filter(n => n !== D.autor)).toContain(x.dirigida_a);
    }
    // K02 repite a propósito (no inédito) el caso F06 de la auditoría anterior; se declara en el informe.
    if (c.id !== "K02") expect([...ngramas(c.texto)].filter(g => vistos.has(g)), c.id).toEqual([]);
    expect(c.justificacion.length, c.id).toBeGreaterThan(10);
  }
});

// ------------------------------------------------------------------ 1 · resultado por caso (registro completo)
const resultados = D.casos.filter(c => c.sonda && c.espera).map(evaluarSonda);
test("R-0 registro de todos los resultados de sondas (sin aserción de éxito)", () => {
  const prefiltro = D.casos.filter(c => "prefiltro" in c).map(c => ({ id: c.id, esperado: c.prefiltro ?? null, obtenido: debeOmitirIA(c.texto).motivo }));
  const oraculo = D.casos.filter(c => c.oraculo_preseleccion).map(c => {
    const s = iniciarRevision(c.esperado, ctxRev(c.texto, D.personas_a_cargo, D.integrantes, D.autor, ambitosDe(c)))!;
    return { id: c.id, esperado: c.oraculo_preseleccion, obtenido: preseleccionV781(s).length ? "seleccionable" : "bloqueada", estados: s.items.map(i => i.borrador.estado + ":" + i.borrador.pendientes.join("+")) };
  });
  const r = { sondas: resultados, prefiltro, oraculo };
  writeFileSync("/tmp/auditoria-v781-resultados.json", JSON.stringify(r, null, 1));
  console.log("AUDITORIA_V781", JSON.stringify({ sondas: resultados.length, aprobadas: resultados.filter(x => x.ok).length, fallidas: resultados.filter(x => !x.ok).map(x => x.id + "[" + x.fallos.join(",") + "]"), prefiltro: prefiltro.filter(x => x.esperado !== x.obtenido).map(x => x.id + ":" + x.obtenido), oraculo: oraculo.filter(x => x.esperado !== x.obtenido).map(x => x.id + ":" + x.obtenido) }));
  expect(resultados.length).toBeGreaterThanOrEqual(30);
});
const caso = (id: string) => resultados.find(x => x.id === id)!;
// Controles que hoy SÍ pasan (deben seguir pasando en cualquier candidata siguiente).
test.each(["N02", "N03", "N05", "C01", "C02", "C03", "C04", "C07", "C08", "C09", "R01", "R02", "R03", "A04", "K01", "K03", "F02", "F03", "F05", "J01", "J04"])("C-ok %s se mantiene", id => expect(caso(id).fallos).toEqual([]));

// ------------------------------------------------------------------ 2 · hallazgos reproducidos (validador)
test.fails("H1 nombre compuesto: «Ana» no puede quedar como beneficiaria de una acción de «Ana María» con confianza alta, ni preseleccionada", () => expect(caso("N01").fallos).toEqual([]));
test.fails("H2 elipsis negada «y no la de X»: la segunda acción (invención) no puede quedar con confianza alta", () => expect(caso("C06").fallos).toEqual([]));
test.fails("H3 elipsis tras «hay que»: el título autónomo debe restaurarse (o marcarse) igual que sin perífrasis", () => expect(caso("C05").fallos).toEqual([]));
test.fails("H4 negación de beneficiario «y no a X»: la acción para X no puede quedar con confianza alta", () => expect(caso("Q02").fallos).toEqual([]));
test.fails("H5 negación reportada «dijo que no compremos pan»: la compra negada no puede quedar con confianza alta", () => expect(caso("Q01").fallos).toEqual([]));
test.fails("H6 señal de ámbito contextual: «clóset» (sinónimo de «pieza») debe marcarse igual", () => expect(caso("A01").fallos).toEqual([]));
test.fails("H7 señal de ámbito contextual: rutina personal en Hogar («lavar la ropa de X»)", () => expect(caso("A06").fallos).toEqual([]));
test.fails("H8 señal de ámbito contextual con catálogo propio («Casa» en vez de «Hogar»)", () => expect(caso("A05").fallos).toEqual([]));
test.fails("H9 falso positivo: «Hacer las tareas con X» en Colegio es correcto y no debe bajar la confianza", () => expect(caso("A02").fallos).toEqual([]));
test.fails("H10 falso positivo: el corte de pelo de una mascota declarada en tipos_persona es Mascotas sin duda", () => expect(caso("A03").fallos).toEqual([]));
test.fails("H11 «cancelar» ambiguo debe leerse en el ORIGINAL: si el modelo escribe «Pagar…», la intención quedó inventada", () => expect(caso("K02").fallos).toEqual([]));
test.fails.each(["F01", "F04"])("H12 hecho realizado no reconocido por la lista cerrada de pretéritos (%s)", id => expect(caso(id).fallos).toEqual([]));
test.fails("H13 «si o si» (énfasis, sin tilde) no es una condición: no debe reescribir el título ni bajar la confianza", () => expect(caso("G02").fallos).toEqual([]));

// ------------------------------------------------------------------ 3 · confirmación, preselección y prefiltro
test.fails("H14 la guardia de condición bloquea confirmar una acción NO condicionada del mismo lote", () => expect(caso("G01").fallos).toEqual([]));
test("H15 una sola acción dudosa anula la preselección de todo el lote (medición de proporcionalidad)", () => {
  const t = "Comprar pan para la casa, barrer el patio y ordenar el clóset de Ana";
  const x = (titulo: string, persona_a_cargo: string, ambito: string, confianza: "alta" | "baja"): ElementoInterpretado => ({ tipo: "tarea", titulo, persona_a_cargo, ambito, plazo_fecha: null, plazo_hora: null, recurrencia: null, dirigida_a: null, confianza });
  const a: Interpretacion = { elementos: [x("Comprar pan para la casa", "El hogar", "Compras", "alta"), x("Barrer el patio", "El hogar", "Hogar", "alta"), x("Ordenar el clóset de Ana", "Ana", "Crianza diaria", "baja")] };
  const s = iniciarRevision(a, ctxRev(t, D.personas_a_cargo, D.integrantes, D.autor, D.ambitos))!;
  expect(s.items.filter(i => i.borrador.estado === "lista").map(i => i.id)).toEqual([0, 1]);
  expect(preseleccionV781(s)).toEqual([]); // dos acciones listas y sin riesgo quedan sin preselección
});
test.fails("H16 mencionar a un integrante como referencia temporal no debería bloquear la preselección («antes de que llegue Mario»)", () => {
  const c = D.casos.find(x => x.id === "T03")!;
  expect(preseleccionV781(iniciarRevision(c.esperado, ctxRev(c.texto, D.personas_a_cargo, D.integrantes, D.autor, D.ambitos))!)).not.toEqual([]);
});
test.fails("H17 una responsabilidad con hora y sin fecha (D-34) no debería exigir inventar una fecha", () => {
  const c = D.casos.find(x => x.id === "T04")!;
  expect(iniciarRevision(c.esperado, ctxRev(c.texto, D.personas_a_cargo, D.integrantes, D.autor, D.ambitos))!.items[0].borrador.estado).toBe("lista");
});
test.fails("H18 coherencia de sensibilidad: «vete» (veterinario) debería bloquear la preselección como «veterinario»", () => {
  const c = D.casos.find(x => x.id === "J02")!;
  expect(preseleccionV781(iniciarRevision(c.esperado, ctxRev(c.texto, D.personas_a_cargo, D.integrantes, D.autor, D.ambitos))!)).toEqual([]);
});
test.fails.each(["Comprar el remedio de Martín", "Comprar el inhalador nuevo de Ana", "Dar de baja el plan del celular"])("H19 el prefiltro no debería omitir de la IA una captura sin datos personales ni pauta de medicación: %s", t => expect(debeOmitirIA(t).omitir).toBe(false));
test.fails.each(["Darle los antibióticos a Martín después de almuerzo", "Darle sus medicamentos a Martín en la noche", "Darle las gotas a Pipo", "Llamar al 22 345 6789"])("H21 el prefiltro deja pasar a la IA una pauta de medicación o un teléfono fijo: %s", t => expect(debeOmitirIA(t).omitir).toBe(true));
test("C-ok prefiltro detiene teléfono y pauta de medicación", () => {
  expect(debeOmitirIA("Anotar el teléfono del gásfiter: +56 9 1234 5678").motivo).toBe("telefono");
  expect(debeOmitirIA("Darle a Pipo media pastilla cada 12 horas").motivo).toBe("tratamiento");
});

// ------------------------------------------------------------------ 4 · evaluador
test.fails.each([["No pagar la luz", "Pagar la luz"], ["Pagar 20 lucas del furgón", "Pagar 30 lucas del furgón"], ["Pagar $15.000 del taller", "Pagar $25.000 del taller"], ["Comprar pan si llueve", "Comprar pan"]])("H20 «título compatible» no debe aceptar negación, monto ni condición distintos: «%s» vs «%s»", (a, b) => expect(tituloCompatible(a, b)).toBe(false));

// ------------------------------------------------------------------ 5 · cobertura de preselección con salidas perfectas (oráculo) en todos los corpus de desarrollo
test("M-1 cobertura: proporción de acciones de referencia «alta» que cada política preselecciona si el modelo acertara todo", () => {
  type C = { fecha: string; personas_a_cargo: string[]; integrantes: string[]; autor: string; ambitos: string[]; casos: { texto: string; esperado: Interpretacion; contexto?: string }[]; contextos?: Record<string, { ambitos: string[] }> };
  const fuentes: [string, C][] = readdirSync("evals").filter(x => /^desarrollo-.*\.json$/.test(x)).map(n => [n, JSON.parse(readFileSync("evals/" + n, "utf8")) as C]);
  fuentes.push(["contrastes-v7-8-1", D as unknown as C]);
  const total = { capturas: 0, accionesAlta: 0, listas: 0, v77: 0, v78: 0, v781: 0, bloqueadasPorOtraAccion: 0 };
  for (const [, f] of fuentes) for (const c of f.casos) {
    const esp = contratoInterpretacion.safeParse(c.esperado); if (!esp.success) continue;
    const amb = c.contexto && f.contextos ? f.contextos[c.contexto].ambitos : f.ambitos;
    let s: RevisionUniversal | null = null;
    try { s = iniciarRevision(esp.data, ctxRev(c.texto, f.personas_a_cargo, f.integrantes, f.autor, amb)); } catch { s = null; }
    if (!s) continue;
    total.capturas++;
    const alta = s.items.filter(i => i.actual.confianza === "alta" && i.actual.tipo !== "nota");
    total.accionesAlta += alta.length; total.listas += s.items.filter(i => i.borrador.estado === "lista").length;
    const a = preseleccionV77(s), b = preseleccionV78(s), d = preseleccionV781(s);
    total.v77 += a.length; total.v78 += b.length; total.v781 += d.length;
    if (!d.length && s.items.some(i => i.actual.confianza === "baja") && s.items.some(i => i.borrador.estado === "lista")) total.bloqueadasPorOtraAccion++;
  }
  console.log("COBERTURA_ORACULO", JSON.stringify(total));
  expect(total.capturas).toBeGreaterThan(200);
  expect(total.v781).toBeLessThanOrEqual(total.v78);
});

// ------------------------------------------------------------------ 6 · reproducción local parcial del replay (61 respuestas versionadas)
test("R-1 activaciones V7.8.1 en los fixtures versionados coinciden con RESULTADOS-REPLAY-V7.8.1.json (fuentes locales)", async () => {
  const { cargarFixtures } = await import("./replay-validadores");
  const obtenidas: string[] = [];
  for (const f of cargarFixtures()) for (const c of f.casos) for (const [version, b] of Object.entries(c.brazos)) {
    if (version === "6.0" || b.estado !== "valida" || !b.brutaInterna) continue;
    const r = validarV781(structuredClone(b.brutaInterna), { fecha: f.contexto.fecha, texto: c.texto, personas: f.contexto.personas_a_cargo, integrantes: f.contexto.integrantes, ambitos: f.contexto.ambitos, autor: f.contexto.autor });
    for (const a of r.ajustes.filter(x => x.motivo.startsWith("v781_"))) obtenidas.push([f.fuente.run, c.id, version, a.indice, a.motivo].join("/"));
  }
  const informe = JSON.parse(readFileSync("docs/inteligencia/RESULTADOS-REPLAY-V7.8.1.json", "utf8")) as { resultado: { activaciones: { fuente: string; id: number; version: string; indice: number; motivo: string }[] } };
  const locales = new Set(cargarFixtures().map(f => f.fuente.run));
  const declaradas = informe.resultado.activaciones.filter(a => locales.has(a.fuente)).map(a => [a.fuente, a.id, a.version, a.indice, a.motivo].join("/"));
  console.log("ACTIVACIONES_LOCALES", JSON.stringify(obtenidas));
  expect(obtenidas.sort()).toEqual(declaradas.sort());
});
