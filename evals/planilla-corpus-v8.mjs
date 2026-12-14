// V8-8 · Transcribe la planilla de la propietaria (CSV exportado) a evals/corpus-v8-humano.json.
// No escribe ni completa frases ni etiquetas: solo copia y valida lo que la planilla dice.
// Uso: node evals/planilla-corpus-v8.mjs planilla.csv evals/corpus-v8-humano.json
import { readFileSync, writeFileSync } from "node:fs";

export const FAMILIA = {
  fecha: "2027-03-15T09:00:00-03:00",
  zona_horaria: "America/Santiago",
  personas_a_cargo: ["Martina", "Lucas", "Canela", "El hogar"],
  integrantes: ["Carla", "Andrés"],
  autor: "Carla",
  ambitos: ["Salud", "Colegio", "Pagos y finanzas", "Crianza diaria", "Hogar", "Mascotas", "Trámites", "Compras"],
};
export const GRUPOS = { "diaria": 20, "voz": 15, "dos casas": 15 };
export const TIPOS = ["tarea", "responsabilidad", "propuesta", "nota"];
export const INTENCIONES = ["crear", "proponer", "consultar", "hecho", "cambiar", "nota", "indeterminada"];
// Las tres filas de ejemplo de CORPUS-V8-INSTRUCCIONES.md: nunca entran al corpus.
export const EJEMPLOS = [
  "Pedir hora al pediatra para Martina el jueves a las 10",
  "Comprar alimento para la Canela y pagar la cuota del colegio de Lucas el 20",
  "Andrés, ¿puedes llevar a Martina a la otra casa el viernes a las 6 de la tarde?",
];
const MAX_ACCIONES = 3;
const normal = (s) => s.normalize("NFC").trim().replace(/\s+/g, " ");
const clave = (s) => normal(s).toLowerCase();

/** CSV con «;» o «,» y comillas dobles; devuelve filas de celdas. */
export function leerCsv(texto) {
  const limpio = texto.replace(/^﻿/, "").replace(/\r\n?/g, "\n");
  const primera = limpio.split("\n", 1)[0];
  const sep = (primera.match(/;/g) ?? []).length > (primera.match(/,/g) ?? []).length ? ";" : ",";
  const filas = []; let fila = [], celda = "", comillas = false;
  for (let i = 0; i < limpio.length; i++) {
    const c = limpio[i];
    if (comillas) {
      if (c === '"' && limpio[i + 1] === '"') { celda += '"'; i++; }
      else if (c === '"') comillas = false;
      else celda += c;
    } else if (c === '"') comillas = true;
    else if (c === sep) { fila.push(celda); celda = ""; }
    else if (c === "\n") { fila.push(celda); filas.push(fila); fila = []; celda = ""; }
    else celda += c;
  }
  if (celda !== "" || fila.length) { fila.push(celda); filas.push(fila); }
  return filas.filter(f => f.some(c => c.trim() !== ""));
}

/** Convierte la planilla en el corpus. completo=true exige 50 frases repartidas 20/15/15. */
export function planillaACorpus(texto, { completo = true } = {}) {
  const filas = leerCsv(texto); const errores = [];
  const encabezado = filas.shift()?.map(clave) ?? [];
  const col = (nombre) => encabezado.indexOf(clave(nombre));
  for (const n of ["N.º", "Grupo", "Frase", "Intención"]) if (col(n) < 0) errores.push(`Falta la columna «${n}».`);
  if (errores.length) throw new Error(errores.join("\n"));
  const casos = []; const vistas = new Set(); const porGrupo = { "diaria": 0, "voz": 0, "dos casas": 0 };
  const ejemplos = new Set(EJEMPLOS.map(clave));
  for (const f of filas) {
    const v = (nombre) => { const i = col(nombre); return i < 0 ? "" : normal(f[i] ?? ""); };
    const n = Number(v("N.º")); const donde = `Fila ${v("N.º") || "?"}`;
    if (!Number.isInteger(n) || n < 1) { errores.push(`${donde}: el N.º debe ser un número entero desde 1.`); continue; }
    const frase = v("Frase"); const grupo = clave(v("Grupo")); const intencion = clave(v("Intención"));
    if (!frase) errores.push(`${donde}: falta la frase.`);
    if (ejemplos.has(clave(frase))) errores.push(`${donde}: es una fila de ejemplo y no entra al corpus.`);
    if (vistas.has(clave(frase))) errores.push(`${donde}: frase repetida.`);
    vistas.add(clave(frase));
    if (!(grupo in GRUPOS)) errores.push(`${donde}: el grupo debe ser «diaria», «voz» o «dos casas».`); else porGrupo[grupo]++;
    if (!INTENCIONES.includes(intencion)) errores.push(`${donde}: la intención debe ser una de: ${INTENCIONES.join(", ")}.`);
    const elementos = [];
    for (let k = 1; k <= MAX_ACCIONES; k++) {
      const p = (campo) => v(`Acción ${k}: ${campo}`);
      const tipo = clave(p("tipo")), persona = p("persona a cargo"), ambito = p("ámbito"), fecha = p("fecha"), hora = p("hora");
      if (!tipo && !persona && !ambito && !fecha && !hora) continue;
      const d = `${donde}, acción ${k}`;
      if (!TIPOS.includes(tipo)) errores.push(`${d}: el tipo debe ser tarea, responsabilidad, propuesta o nota.`);
      if (persona && !FAMILIA.personas_a_cargo.includes(persona)) errores.push(`${d}: persona a cargo «${persona}» no es de la familia ficticia.`);
      if (ambito && !FAMILIA.ambitos.includes(ambito)) errores.push(`${d}: ámbito «${ambito}» no existe.`);
      if (fecha && !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) errores.push(`${d}: la fecha va como AAAA-MM-DD.`);
      if (hora && !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) errores.push(`${d}: la hora va como HH:MM.`);
      if (tipo === "nota" && (persona || ambito)) errores.push(`${d}: una nota no lleva persona a cargo ni ámbito.`);
      elementos.push({ tipo, persona_a_cargo: persona || null, ambito: ambito || null, plazo_fecha: fecha || null, plazo_hora: hora || null });
    }
    if (!elementos.length) errores.push(`${donde}: falta al menos una acción.`);
    casos.push({ id: n, grupos: [grupo], intencion, texto: frase, esperado: { elementos } });
  }
  casos.sort((a, b) => a.id - b.id);
  casos.forEach((c, i) => { if (c.id !== i + 1) errores.push(`Los N.º deben ir de 1 en 1 sin saltos (falta o sobra el ${i + 1}).`); });
  if (completo) {
    if (casos.length !== 50) errores.push(`Debe haber 50 frases; hay ${casos.length}.`);
    for (const [g, cuantas] of Object.entries(GRUPOS)) if (porGrupo[g] !== cuantas) errores.push(`El grupo «${g}» debe tener ${cuantas} frases; tiene ${porGrupo[g]}.`);
  }
  if (errores.length) throw new Error([...new Set(errores)].join("\n"));
  return { ...FAMILIA, casos };
}

if (process.argv[1] && import.meta.url === new URL("file://" + process.argv[1]).href) {
  const [entrada, salida] = process.argv.slice(2);
  if (!entrada || !salida) { console.error("Uso: node evals/planilla-corpus-v8.mjs planilla.csv evals/corpus-v8-humano.json"); process.exit(2); }
  try {
    const corpus = planillaACorpus(readFileSync(entrada, "utf8"));
    writeFileSync(salida, JSON.stringify(corpus, null, 1) + "\n");
    console.log(`Corpus escrito: ${corpus.casos.length} frases.`);
  } catch (e) { console.error(e.message); process.exit(1); }
}
