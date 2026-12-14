// V8-8 · Del examen guardado en remo (0024) al corpus sellado. Arma las mismas dos planillas que se llenarían a mano
// y usa planillaACorpus, así el seudónimo, las validaciones y el formato son uno solo.
import { readFileSync, writeFileSync } from "node:fs";
import { planillaACorpus } from "./planilla-corpus-v8.mjs";

const TIPO = { hija_hijo: "hija o hijo", mascota: "mascota", adulto_dependiente: "adulto dependiente", hogar: "casa", integrante: "integrante" };
const GRUPO = { diaria: "diaria", voz: "voz", coordinacion: "coordinación" };
const celda = (v) => { const s = v == null ? "" : String(v); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const linea = (xs) => xs.map(celda).join(";");

/** Devuelve los textos de las planillas de familia y de frases a partir de la exportación. */
export function examenAPlanillas(examen) {
  if (!examen || !Array.isArray(examen.familia) || !Array.isArray(examen.ambitos) || !Array.isArray(examen.frases)) throw new Error("La exportación no tiene familia, ámbitos y frases.");
  const nombre = new Map(examen.familia.map(p => [p.id, p.nombre]));
  const ambito = new Map(examen.ambitos.map(a => [a.id, a.nombre_base]));
  const buscar = (mapa, id, que, n) => { if (id == null) return ""; const v = mapa.get(id); if (!v) throw new Error(`Frase ${n}: ${que} desconocido.`); return v; };
  const familia = [linea(["Nombre", "Apodos", "Tipo"]), ...examen.familia.map(p => {
    if (!TIPO[p.tipo]) throw new Error(`Tipo de persona desconocido: ${p.tipo}.`);
    return linea([p.nombre, (p.apodos ?? []).join(", "), TIPO[p.tipo]]);
  })].join("\n") + "\n";
  const cab = ["N.º", "Grupo", "Escrita el", "Escribe", "Frase", "Intención"];
  for (let k = 1; k <= 3; k++) cab.push(...["tipo", "a quién beneficia", "quién lo hace", "ámbito", "fecha", "hora"].map(c => `Acción ${k}: ${c}`));
  const frases = [linea(cab), ...examen.frases.map((f, i) => {
    const n = i + 1;
    if (f.elementos.length > 3) throw new Error(`Frase ${n}: más de 3 acciones.`);
    const acciones = f.elementos.flatMap(e => [e.tipo, buscar(nombre, e.persona_a_cargo_id, "a quién beneficia", n), buscar(nombre, e.ejecutor_id, "quién lo hace", n),
      buscar(ambito, e.ambito_id, "ámbito", n), e.plazo_fecha ?? "", e.plazo_hora ?? ""]);
    return linea([n, GRUPO[f.grupo] ?? f.grupo, f.escrita_el, buscar(nombre, f.integrante_id, "quien escribe", n), f.texto, f.intencion, ...acciones]);
  })].join("\n") + "\n";
  return { familia, frases };
}

/** Exportación → corpus versión 2 seudonimizado (con sus avisos de posibles nombres mal escritos). */
export function examenACorpus(examen, opciones) {
  const { familia, frases } = examenAPlanillas(examen);
  return planillaACorpus(familia, frases, opciones);
}

if (process.argv[1] && import.meta.url === new URL("file://" + process.argv[1]).href) {
  const [entrada, salida] = process.argv.slice(2);
  if (!entrada || !salida) { console.error("Uso: node evals/examen-a-corpus.mjs evals/privado/examen.json evals/corpus-v8-humano.json"); process.exit(2); }
  try {
    const crudo = JSON.parse(readFileSync(entrada, "utf8"));
    const { corpus, avisos } = examenACorpus(crudo.examen ?? crudo);
    writeFileSync(salida, JSON.stringify(corpus, null, 1) + "\n");
    console.log(`Corpus escrito: ${corpus.casos.length} frases, seudonimizado. Revísalo a mano antes de publicarlo.`);
    for (const a of avisos) console.log("AVISO " + a);
  } catch (e) { console.error(e.message); process.exit(1); }
}
