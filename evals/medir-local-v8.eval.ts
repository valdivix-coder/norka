// V8-8 · Medición del motor local con el corpus humano sellado (formato 2: familia real seudonimizada,
// fecha real de cada frase y quién la escribió). Sin Gemini. No es un umbral: es el número honesto.
import { readFileSync } from "node:fs";
import { it } from "vitest";
import { entenderLocal, type AmbitoBase, type ContextoLocal, type TipoPersona } from "../src/core/usecases/entender-cl";

type Esperado = { tipo: string; persona_a_cargo: string | null; ejecutor: string | null; ambito: string | null; plazo_fecha: string | null; plazo_hora: string | null };
type Corpus = {
  version: 2; personas: { nombre: string; apodos: string[]; tipo: TipoPersona }[]; integrantes: { nombre: string; apodos: string[] }[]; ambitos: string[];
  casos: { id: number; fecha: string; autor: string; texto: string; esperado: { elementos: Esperado[] } }[];
};
const BASES: AmbitoBase[] = ["Salud", "Colegio", "Pagos y finanzas", "Crianza diaria", "Hogar", "Mascotas", "Trámites", "Compras"];
const CON_PLAZO = ["Salud", "Colegio", "Pagos y finanzas", "Trámites"];

export function medir(d: Corpus) {
  if (d.version !== 2) throw new Error("El corpus debe tener el formato 2.");
  const t = { casos: 0, conteo: 0, acciones: 0, ambito: 0, persona: 0, quien: 0, fecha: 0, hora: 0, personaInventada: 0, quienInventado: 0, fechaInventada: 0, horaInventada: 0 };
  const base: Omit<ContextoLocal, "texto" | "hoy" | "autorId"> = {
    personas: d.personas.map(p => ({ id: p.nombre, nombre: p.nombre, tipo: p.tipo, apodos: p.apodos })),
    integrantes: d.integrantes.map(p => ({ id: "i-" + p.nombre, nombre: p.nombre, apodos: p.apodos })),
    ambitos: d.ambitos.map(n => ({ id: n, nombre: n, nombre_base: (BASES as string[]).includes(n) ? n as AmbitoBase : null, exige_plazo: CON_PLAZO.includes(n) })),
    pistas: [],
  };
  for (const c of d.casos) {
    t.casos++;
    const r = entenderLocal({ ...base, texto: c.texto, hoy: c.fecha, autorId: "i-" + c.autor }).elementos, esperado = c.esperado.elementos;
    if (r.length !== esperado.length) continue;
    t.conteo++;
    esperado.forEach((e, i) => {
      const l = r[i], nota = e.tipo === "nota";
      // Quién lo hace: en una propuesta, la persona a quien se le pide; si no, quien quedó a cargo.
      const quien = l.tipo === "propuesta" ? l.dirigida_a_id : l.ejecutor_id;
      const quienEsperado = e.ejecutor === null ? null : "i-" + e.ejecutor;
      t.acciones++;
      if (l.ambito_id === (nota ? null : e.ambito)) t.ambito++;
      if (l.persona_a_cargo_id === (nota ? null : e.persona_a_cargo)) t.persona++;
      if (quien === quienEsperado) t.quien++;
      if (l.plazo_fecha === e.plazo_fecha) t.fecha++;
      if (l.plazo_hora === e.plazo_hora) t.hora++;
      if (l.persona_a_cargo_id !== null && l.persona_a_cargo_id !== e.persona_a_cargo) t.personaInventada++;
      if (quien !== null && quien !== quienEsperado) t.quienInventado++;
      if (l.plazo_fecha !== null && l.plazo_fecha !== e.plazo_fecha) t.fechaInventada++;
      if (l.plazo_hora !== null && l.plazo_hora !== e.plazo_hora) t.horaInventada++;
    });
  }
  return t;
}

it("motor local con el corpus humano sellado", () => {
  const d = JSON.parse(readFileSync(process.env.CORPUS_V8 ?? "evals/corpus-v8-humano.json", "utf8")) as Corpus;
  console.log("MEDICION_LOCAL_V8_HUMANO " + JSON.stringify(medir(d)));
});
