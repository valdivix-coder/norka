// V8-8 · Transcribe las planillas de la propietaria (CSV exportado) a evals/corpus-v8-humano.json.
// No escribe ni completa frases ni etiquetas: solo copia, valida y seudonimiza lo que las planillas dicen.
//
// Decisión de la propietaria (14-dic-2026): las frases se escriben con su familia real y la fecha real
// del día en que se escriben. Como el repositorio es público, el conversor cambia cada nombre y apodo
// real por uno inventado y fijo, en el texto y en las respuestas. Las planillas originales nunca se
// guardan en el repositorio (carpeta evals/privado/, ignorada por git).
//
// Uso: node evals/planilla-corpus-v8.mjs familia.csv planilla.csv evals/corpus-v8-humano.json
import { readFileSync, writeFileSync } from "node:fs";

export const ZONA = "America/Santiago";
export const AMBITOS = ["Salud", "Colegio", "Pagos y finanzas", "Crianza diaria", "Hogar", "Mascotas", "Trámites", "Compras"];
export const GRUPOS = { "diaria": 20, "voz": 15, "coordinación": 15 };
export const TIPOS = ["tarea", "responsabilidad", "propuesta", "nota"];
export const INTENCIONES = ["crear", "proponer", "consultar", "hecho", "cambiar", "nota", "indeterminada"];
// Tipo escrito en la planilla de familia → tipo de remo.
export const TIPOS_FAMILIA = {
  "hija": "hija_hijo", "hijo": "hija_hijo", "hija o hijo": "hija_hijo", "hija/hijo": "hija_hijo",
  "mascota": "mascota", "adulto dependiente": "adulto_dependiente", "casa": "hogar", "hogar": "hogar",
  "integrante": "integrante", "adulto": "integrante",
};
// Nombres inventados que reemplazan a los reales. Cada uno trae apodos inventados para los apodos reales.
export const SEUDONIMOS = {
  hija_hijo: [["Martina", "Marti", "Tina", "Martu", "Martinita", "Mati"], ["Lucas", "Lucho", "Luqui", "Lu", "Luquitas", "Lucky"], ["Emilia", "Emi", "Mila", "Emita", "Milita", "Emilita"], ["Vicente", "Vicho", "Vice", "Chente", "Vichito", "Vicentito"], ["Josefa", "Jose", "Pepa", "Jo", "Pepita", "Josefita"], ["Gaspar", "Gaspi", "Gas", "Pachi", "Gaspita", "Gasparito"]],
  mascota: [["Canela", "Cane", "Nela", "Canelita", "Canelucha", "Nelita"], ["Rayo", "Rayito", "Ray", "Rayín", "Rayitos", "Rayucho"], ["Nube", "Nubecita", "Nubi", "Nu", "Nubita", "Nubesita"]],
  adulto_dependiente: [["Rosa", "Rosita", "Ro", "Rosi", "Rosalía", "Rosiña"], ["Hernán", "Nano", "Herni", "Nanito", "Hernancito", "Nanín"]],
  integrante: [["Carla", "Carli", "Caro", "Carlita", "Carlucha", "Carlota"], ["Andrés", "Andy", "Andresito", "Dre", "Andi", "Andresín"], ["Paula", "Pau", "Paulita", "Pauli", "Pauly", "Paulina"], ["Diego", "Dieguito", "Die", "Dieguín", "Diegol", "Didi"]],
};
// Ejemplos de las instrucciones: nunca entran al corpus.
export const EJEMPLOS = [
  "Pedir hora al pediatra para Martina el jueves a las 10",
  "Comprar alimento para la Canela y pagar la cuota del colegio de Lucas el 20",
  "Andrés, ¿puedes llevar a Martina a la otra casa el viernes a las 6 de la tarde?",
  "Tengo que pedir hora al pediatra para la Marti el jueves a las 10",
  "Andrés, ¿puedes comprar el alimento de la Canela mañana?",
];
const MAX_ACCIONES = 3;
const normal = (s) => s.normalize("NFC").trim().replace(/\s+/g, " ");
const clave = (s) => normal(s).toLowerCase();
const plano = (s) => clave(s).normalize("NFD").replace(/\p{M}/gu, "");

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
function tabla(texto, obligatorias) {
  const filas = leerCsv(texto); const encabezado = filas.shift()?.map(clave) ?? [];
  const col = (nombre) => encabezado.indexOf(clave(nombre));
  const faltan = obligatorias.filter(n => col(n) < 0).map(n => `Falta la columna «${n}».`);
  if (faltan.length) throw new Error(faltan.join("\n"));
  return filas.map(f => (nombre) => { const i = col(nombre); return i < 0 ? "" : normal(f[i] ?? ""); });
}

/** Fecha escrita como 14-12-2026, 14/12/2026 o 2026-12-14 → 2026-12-14; null si no es válida. */
export function fechaIso(s) {
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s), a, me, d;
  if (m) [a, me, d] = [m[1], m[2], m[3]];
  else if ((m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(s))) [d, me, a] = [m[1], m[2], m[3]];
  else return null;
  const iso = `${a}-${me.padStart(2, "0")}-${d.padStart(2, "0")}`, t = new Date(iso + "T12:00:00Z");
  return Number.isNaN(t.getTime()) || t.toISOString().slice(0, 10) !== iso ? null : iso;
}
/** Hora escrita como 16:00, 9:30 o 16.00 → HH:MM; null si no es válida. */
export function horaIso(s) {
  const m = /^(\d{1,2})[:.](\d{2})$/.exec(s);
  return m && Number(m[1]) <= 23 && Number(m[2]) <= 59 ? `${m[1].padStart(2, "0")}:${m[2]}` : null;
}

/** Lee la planilla de familia y arma el cambio de cada nombre y apodo real por uno inventado. */
export function leerFamilia(texto) {
  const errores = [], personas = [], integrantes = [], reemplazos = [], usados = {}, quien = [];
  const filas = tabla(texto, ["Nombre", "Apodos", "Tipo"]);
  const reales = new Set(filas.flatMap(v => [v("Nombre"), ...v("Apodos").split(",")].map(plano).filter(Boolean)));
  const vistos = new Set();
  for (const v of filas) {
    const nombre = v("Nombre"), tipo = TIPOS_FAMILIA[clave(v("Tipo"))];
    const apodos = v("Apodos").split(",").map(normal).filter(Boolean);
    if (!nombre) { errores.push("Familia: hay una fila sin nombre."); continue; }
    if (!tipo) { errores.push(`Familia, ${nombre}: el tipo debe ser hija, hijo, mascota, adulto dependiente, casa o integrante.`); continue; }
    if (apodos.length > 5) errores.push(`Familia, ${nombre}: como máximo 5 apodos (como en remo).`);
    for (const n of [nombre, ...apodos]) { if (vistos.has(plano(n))) errores.push(`Familia: «${n}» aparece dos veces; cada nombre o apodo debe ser de una sola persona.`); vistos.add(plano(n)); }
    // La casa no es un dato privado y «casa» es una palabra común: se conserva tal cual y no se toca el texto.
    if (tipo === "hogar") { personas.push({ nombre, apodos, tipo }); quien.push(...[nombre, ...apodos].map(n => [n, nombre])); continue; }
    const banco = SEUDONIMOS[tipo].filter(s => !s.some(x => reales.has(plano(x))));
    const k = usados[tipo] ?? 0; usados[tipo] = k + 1;
    const falso = banco[k];
    if (!falso) { errores.push(`Familia: hay más personas de tipo «${v("Tipo")}» de las que el conversor sabe reemplazar.`); continue; }
    const [falsoNombre, ...falsosApodos] = falso;
    reemplazos.push([nombre, falsoNombre], ...apodos.map((a, i) => [a, falsosApodos[i]]));
    quien.push(...[nombre, ...apodos].map(n => [n, falsoNombre]));
    const dato = { nombre: falsoNombre, apodos: falsosApodos.slice(0, apodos.length) };
    if (tipo === "integrante") integrantes.push(dato); else personas.push({ ...dato, tipo });
  }
  if (!integrantes.length) errores.push("Familia: falta al menos un integrante (quien escribe).");
  if (!personas.length) errores.push("Familia: falta al menos una persona a cargo.");
  if (errores.length) throw new Error([...new Set(errores)].join("\n"));
  return { personas, integrantes, reemplazos, quien };
}

const letra = (c) => ({ a: "[aáàä]", e: "[eéèë]", i: "[iíìï]", o: "[oóòö]", u: "[uúùü]" })[c] ?? c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const patron = (s) => new RegExp(`(?<![\\p{L}\\p{N}])${[...plano(s)].map(letra).join("")}(?![\\p{L}\\p{N}])`, "giu");
/** Cambia cada nombre y apodo real por el inventado, sin importar mayúsculas ni tildes; primero los más largos. */
export function seudonimizar(texto, reemplazos) {
  const orden = [...reemplazos].sort((a, b) => b[0].length - a[0].length);
  const marcas = [];
  let t = texto;
  orden.forEach(([real, falso], i) => { t = t.replace(patron(real), () => { marcas[i] = falso; return `\u0000${i}\u0000`; }); });
  return t.replace(/\u0000(\d+)\u0000/g, (_, i) => marcas[Number(i)]);
}
const distancia = (a, b) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
};
/** Palabras que se parecen a un nombre real (por ejemplo, mal dictadas): se avisan para revisarlas a mano. */
export function parecidos(texto, reemplazos) {
  const reales = reemplazos.map(([r]) => plano(r)).filter(r => r.length >= 4 && !r.includes(" "));
  return [...new Set(texto.split(/[^\p{L}]+/u).filter(p => p.length >= 4 && reales.some(r => distancia(plano(p), r) === 1)))];
}

/** Convierte las dos planillas en el corpus seudonimizado. completo=true exige 50 frases repartidas 20/15/15. */
export function planillaACorpus(textoFamilia, textoFrases, { completo = true } = {}) {
  const familia = leerFamilia(textoFamilia);
  const { reemplazos } = familia;
  const cambiar = (s) => s ? seudonimizar(s, reemplazos) : s;
  // Nombre o apodo real escrito en una respuesta → nombre inventado de esa persona.
  const nombreReal = new Map(familia.quien.map(([r, f]) => [plano(r), f]));
  const personas = new Set(familia.personas.map(p => p.nombre)), integrantes = new Set(familia.integrantes.map(p => p.nombre));
  const errores = [], avisos = [], casos = [], vistas = new Set(), porGrupo = Object.fromEntries(Object.keys(GRUPOS).map(g => [g, 0]));
  const ejemplos = new Set(EJEMPLOS.map(clave));
  let dia = null;
  for (const v of tabla(textoFrases, ["N.º", "Grupo", "Escrita el", "Escribe", "Frase", "Intención"])) {
    const n = Number(v("N.º")); const donde = `Fila ${v("N.º") || "?"}`;
    if (!Number.isInteger(n) || n < 1) { errores.push(`${donde}: el N.º debe ser un número entero desde 1.`); continue; }
    const frase = v("Frase"), grupo = clave(v("Grupo")), intencion = clave(v("Intención"));
    const filaVacia = !frase && !v("Intención") && !v("Escribe");
    if (filaVacia && !completo) continue;
    if (v("Escrita el")) { dia = fechaIso(v("Escrita el")); if (!dia) errores.push(`${donde}: «Escrita el» va como 14-12-2026.`); }
    else if (!dia) errores.push(`${donde}: falta «Escrita el» (en la primera fila es obligatoria; después, vacía significa el mismo día de la fila anterior).`);
    const autor = nombreReal.get(plano(v("Escribe")));
    if (!autor || !integrantes.has(autor)) errores.push(`${donde}: «Escribe» debe ser el nombre de un integrante de la planilla de familia.`);
    if (!frase) errores.push(`${donde}: falta la frase.`);
    if (ejemplos.has(clave(frase))) errores.push(`${donde}: es una fila de ejemplo y no entra al corpus.`);
    if (vistas.has(clave(frase))) errores.push(`${donde}: frase repetida.`);
    vistas.add(clave(frase));
    if (!(grupo in GRUPOS)) errores.push(`${donde}: el grupo debe ser «diaria», «voz» o «coordinación».`); else porGrupo[grupo]++;
    if (!INTENCIONES.includes(intencion)) errores.push(`${donde}: la intención debe ser una de: ${INTENCIONES.join(", ")}.`);
    const elementos = [];
    for (let k = 1; k <= MAX_ACCIONES; k++) {
      const p = (campo) => v(`Acción ${k}: ${campo}`);
      const tipo = clave(p("tipo")), beneficia = p("a quién beneficia"), hace = p("quién lo hace"), ambito = p("ámbito"), fecha = p("fecha"), hora = p("hora");
      if (!tipo && !beneficia && !hace && !ambito && !fecha && !hora) continue;
      const d = `${donde}, acción ${k}`;
      const persona = beneficia ? nombreReal.get(plano(beneficia)) : null, ejecutor = hace ? nombreReal.get(plano(hace)) : null;
      if (!TIPOS.includes(tipo)) errores.push(`${d}: el tipo debe ser tarea, responsabilidad, propuesta o nota.`);
      if (beneficia && !personas.has(persona)) errores.push(`${d}: «a quién beneficia» debe ser una persona a cargo de la planilla de familia.`);
      if (hace && !integrantes.has(ejecutor)) errores.push(`${d}: «quién lo hace» debe ser un integrante de la planilla de familia.`);
      if (ambito && !AMBITOS.includes(ambito)) errores.push(`${d}: ámbito «${ambito}» no existe.`);
      if (fecha && !fechaIso(fecha)) errores.push(`${d}: la fecha va como 14-12-2026.`);
      if (hora && !horaIso(hora)) errores.push(`${d}: la hora va como 16:00.`);
      if (tipo === "nota" && (beneficia || hace || ambito)) errores.push(`${d}: una nota no lleva a quién beneficia, quién lo hace ni ámbito.`);
      if (tipo === "propuesta" && ejecutor && ejecutor === autor) errores.push(`${d}: una propuesta se le pide a otra persona; «quién lo hace» no puede ser quien escribe.`);
      elementos.push({ tipo, persona_a_cargo: persona ?? null, ejecutor: ejecutor ?? null, ambito: ambito || null, plazo_fecha: fecha ? fechaIso(fecha) : null, plazo_hora: hora ? horaIso(hora) : null });
    }
    if (!elementos.length) errores.push(`${donde}: falta al menos una acción.`);
    const texto = cambiar(frase);
    const dudosas = parecidos(texto, reemplazos);
    if (dudosas.length) avisos.push(`${donde}: revisar a mano si es un nombre mal escrito: ${dudosas.join(", ")}.`);
    casos.push({ id: n, grupos: [grupo], intencion, fecha: dia, autor: autor ?? null, texto, esperado: { elementos } });
  }
  casos.sort((a, b) => a.id - b.id);
  casos.forEach((c, i) => { if (c.id !== i + 1) errores.push(`Los N.º deben ir de 1 en 1 sin saltos (falta o sobra el ${i + 1}).`); });
  if (completo) {
    if (casos.length !== 50) errores.push(`Debe haber 50 frases; hay ${casos.length}.`);
    for (const [g, cuantas] of Object.entries(GRUPOS)) if (porGrupo[g] !== cuantas) errores.push(`El grupo «${g}» debe tener ${cuantas} frases; tiene ${porGrupo[g]}.`);
  }
  if (errores.length) throw new Error([...new Set(errores)].join("\n"));
  return { corpus: { version: 2, zona_horaria: ZONA, seudonimizado: true, personas: familia.personas, integrantes: familia.integrantes, ambitos: AMBITOS, casos }, avisos };
}

if (process.argv[1] && import.meta.url === new URL("file://" + process.argv[1]).href) {
  const [familia, frases, salida] = process.argv.slice(2);
  if (!familia || !frases || !salida) { console.error("Uso: node evals/planilla-corpus-v8.mjs familia.csv planilla.csv evals/corpus-v8-humano.json"); process.exit(2); }
  try {
    const { corpus, avisos } = planillaACorpus(readFileSync(familia, "utf8"), readFileSync(frases, "utf8"));
    writeFileSync(salida, JSON.stringify(corpus, null, 1) + "\n");
    console.log(`Corpus escrito: ${corpus.casos.length} frases, seudonimizado.`);
    for (const a of avisos) console.log("AVISO " + a);
  } catch (e) { console.error(e.message); process.exit(1); }
}
