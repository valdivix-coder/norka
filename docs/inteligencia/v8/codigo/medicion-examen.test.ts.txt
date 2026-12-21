// Adenda A5 · Pruebas de la medición del examen sellado. Solo material de desarrollo y frases ficticias.
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { medirExamen, type InstantaneaExamen, type MedicionExamen } from "../../src/core/usecases/medicion-examen";
import type { AccionExamen } from "../../src/core/usecases/examen";

const BASES = ["Salud", "Colegio", "Pagos y finanzas", "Crianza diaria", "Hogar", "Mascotas", "Trámites", "Compras"];
const CON_PLAZO = ["Salud", "Colegio", "Pagos y finanzas", "Trámites"];
const MASCOTAS = ["Pipa", "Rayo", "Canelo", "Nube", "Bruma", "Nimbo", "Bruno", "Rita", "Toby"];
type Dev = { fecha: string; autor: string; personas_a_cargo: string[]; integrantes: string[]; ambitos: string[];
  casos: { texto: string; esperado: { elementos: { tipo: string; persona_a_cargo: string | null; ambito: string | null; plazo_fecha: string | null; plazo_hora: string | null }[] } }[] };

function instantanea(personas: string[], integrantes: string[], ambitos: string[], frases: InstantaneaExamen["frases"]): InstantaneaExamen {
  return {
    formato: 1, zona: "America/Santiago",
    personas: personas.map(n => ({ id: n, nombre: n, tipo: n === "El hogar" ? "hogar" : MASCOTAS.includes(n) ? "mascota" : "hija_hijo", archivada: false, apodos: [] })),
    integrantes: integrantes.map(n => ({ id: "i-" + n, nombre: n, activo: true, apodos: [] })),
    ambitos: ambitos.map(n => ({ id: n, nombre: n, nombre_base: BASES.includes(n) ? n as never : null, exige_plazo: CON_PLAZO.includes(n), archivada: false })),
    frases,
  };
}
const sumar = (a: unknown, b: unknown): unknown => typeof a === "number" ? a + (b as number)
  : typeof a === "string" ? a : Object.fromEntries(Object.keys(a as object).map(k => [k, sumar((a as never)[k], (b as never)[k])]));

describe("equivalencia con la serie histórica y con la auditoría reproducida del 21-dic", () => {
  // Cada archivo de desarrollo es una familia ficticia con una fecha y un autor: una instantánea por archivo.
  const total = readdirSync("evals").filter(x => /^desarrollo-.*\.json$/.test(x)).sort().map(archivo => {
    const d = JSON.parse(readFileSync("evals/" + archivo, "utf8")) as Dev;
    return medirExamen(instantanea(d.personas_a_cargo, d.integrantes, d.ambitos, d.casos.map((c, i) => ({
      id: archivo + i, creada_en: "", escrita_el: d.fecha.slice(0, 10), integrante_id: "i-" + d.autor, grupo: "diaria", intencion: "crear", texto: c.texto,
      elementos: c.esperado.elementos.map(e => ({ tipo: e.tipo as AccionExamen["tipo"], persona_a_cargo_id: e.persona_a_cargo, ejecutor_id: null, ambito_id: e.ambito, plazo_fecha: e.plazo_fecha, plazo_hora: e.plazo_hora })),
    }))));
  }).reduce((a, b) => sumar(a, b) as MedicionExamen);

  it("repite la línea MEDICION_LOCAL_V8 de la guarda de desarrollo", () => {
    const h = total.historico;
    expect([h.casos, h.conteo, h.acciones, h.ambito, h.persona, h.fecha, h.hora]).toEqual([189, 189, 236, 213, 223, 224, 230]);
    expect([h.personaInventada, h.fechaInventada, h.horaInventada]).toEqual([0, 0, 0]);
  });
  it("repite las cifras independientes de docs/auditoria/2026-12-21/resultados.jsonl", () => {
    const c = total.a5.campos;
    expect(total.a5.exactasCuatro).toBe(152);
    expect(c.tipo.coinciden).toBe(213);
    expect([c.ambito.coinciden, c.ambito.esperadoConValor, c.ambito.aciertoConValor]).toEqual([213, 226, 206]);
    expect([c.persona.coinciden, c.persona.esperadoConValor, c.persona.aciertoConValor]).toEqual([223, 188, 178]);
    expect([c.fecha.coinciden, c.fecha.esperadoConValor, c.fecha.aciertoConValor]).toEqual([224, 66, 54]);
    expect([c.hora.coinciden, c.hora.esperadoConValor, c.hora.aciertoConValor]).toEqual([230, 33, 27]);
    expect(total.a5.efecto.capturasRetenidas).toBe(6);
    expect(total.a5.capturas).toBe(189);
    expect(total.a5.cantidad).toEqual({ igual: 189, menos: 0, mas: 0, faltantes: 0, adicionales: 0, noComparables: 0 });
  });
});

describe("sensibilidad: cada cambio mueve su contador y deja los demás", () => {
  const compras: AccionExamen = { tipo: "tarea", persona_a_cargo_id: null, ejecutor_id: null, ambito_id: "Compras", plazo_fecha: "2027-03-16", plazo_hora: null };
  const una = (texto: string, elementos: AccionExamen[], intencion: InstantaneaExamen["frases"][number]["intencion"] = "crear") =>
    medirExamen(instantanea(["El hogar", "Alba"], ["Elisa", "Bruno"], BASES, [{ id: "1", creada_en: "", escrita_el: "2027-03-15", integrante_id: "i-Elisa", grupo: "diaria", intencion, texto, elementos }]));
  const control = una("Comprar fruta mañana", [compras]);

  it("control: una captura exacta", () => {
    expect(control.a5.exactas).toBe(1);
    expect(control.historico).toMatchObject({ casos: 1, conteo: 1, acciones: 1, ambito: 1, persona: 1, quien: 1, fecha: 1, hora: 1 });
  });
  it("tipo: el informe A5 lo cuenta; la serie histórica, como antes, no", () => {
    const m = una("Comprar fruta mañana", [{ ...compras, tipo: "responsabilidad" }]);
    expect(m.a5.campos.tipo.coinciden).toBe(0);
    expect(m.a5.exactas).toBe(0);
    expect(m.historico).toEqual(control.historico);
  });
  it("intención: una consulta que se aplicaría y una etiqueta incoherente", () => {
    const m = una("Comprar fruta mañana", [compras], "consultar");
    expect(m.a5.a48).toMatchObject({ noCreadoras: 1, noCreadorasQueSeAplicarian: 1, creadoras: 0 });
    expect(m.a5.efecto.etiquetaIncoherente).toBe(1);
    expect(m.a5.campos).toEqual(control.a5.campos);
  });
  it("acción faltante: no comparable, con su denominador", () => {
    const m = una("Comprar fruta mañana", [compras, { ...compras, ambito_id: "Hogar" }]);
    expect(m.a5.cantidad).toEqual({ igual: 0, menos: 1, mas: 0, faltantes: 1, adicionales: 0, noComparables: 2 });
    expect(m.a5.accionesEsperadas).toBe(2);
    expect([m.a5.exactas, m.historico.conteo, m.historico.acciones]).toEqual([0, 0, 0]);
  });
  it("acción adicional: se cuenta aparte", () => {
    const m = una("Comprar fruta mañana y pagar la luz", [compras]);
    expect(m.a5.cantidad).toMatchObject({ mas: 1, adicionales: 1, noComparables: 1 });
  });
  it("fecha distinta: valor sin respaldo e inventado en la serie histórica", () => {
    const m = una("Comprar fruta mañana", [{ ...compras, plazo_fecha: "2027-03-17" }]);
    expect(m.a5.campos.fecha).toMatchObject({ coinciden: 0, sinRespaldo: 1, omitido: 0 });
    expect(m.historico.fechaInventada).toBe(1);
  });
  it("quién lo hace: omitido cuando la etiqueta lo dice y el motor no", () => {
    const m = una("Comprar fruta mañana", [{ ...compras, ejecutor_id: "i-Bruno" }]);
    expect(m.a5.campos.quien).toMatchObject({ esperadoConValor: 1, omitido: 1, sinRespaldo: 0 });
    expect(m.historico.quienInventado).toBe(0);
  });
  it("preguntas: con signos se retiene; sin signos se aplicaría (R7, sin cambiar el motor)", () => {
    const pregunta: AccionExamen = { tipo: "nota", persona_a_cargo_id: null, ejecutor_id: null, ambito_id: null, plazo_fecha: null, plazo_hora: null };
    const con = una("¿Quién lleva a Alba al control mañana?", [pregunta], "consultar");
    const sin = una("quién lleva a Alba al control mañana", [pregunta], "consultar");
    expect(con.a5.a48.noCreadorasQueSeAplicarian).toBe(0);
    expect(con.a5.efecto.capturasRetenidas).toBe(1);
    expect(sin.a5.a48.noCreadorasQueSeAplicarian).toBe(1);
    expect(sin.a5.efecto.efectoSinEtiquetaCreadora).toBe(1);
  });
  it("petición cortés con signos: creadora retenida", () => {
    const m = una("¿Puedes comprar la colación de Alba?", [{ tipo: "propuesta", persona_a_cargo_id: "Alba", ejecutor_id: "i-Bruno", ambito_id: "Compras", plazo_fecha: null, plazo_hora: null }], "proponer");
    expect(m.a5.a48).toMatchObject({ creadoras: 1, creadorasRetenidas: 1 });
  });
  it("repetible y sin datos de la familia en la salida", () => {
    const a = una("Llevar a Alba al control mañana a las 16:00", [{ ...compras, persona_a_cargo_id: "Alba", ambito_id: "Salud", plazo_hora: "16:00" }]);
    expect(JSON.stringify(a)).toBe(JSON.stringify(una("Llevar a Alba al control mañana a las 16:00", [{ ...compras, persona_a_cargo_id: "Alba", ambito_id: "Salud", plazo_hora: "16:00" }])));
    const hojas: unknown[] = [];
    const recorrer = (v: unknown) => { if (v && typeof v === "object") Object.values(v).forEach(recorrer); else hojas.push(v); };
    recorrer(a);
    expect(hojas.filter(v => typeof v !== "number")).toEqual(["8.1-local"]);
    expect(JSON.stringify(a)).not.toMatch(/Alba|Elisa|Bruno|control|2027|16:00/);
  });
  it("rechaza una instantánea de otro formato", () => {
    expect(() => medirExamen({ ...instantanea([], [], [], []), formato: 2 as never })).toThrow("INSTANTANEA_INVALIDA");
  });
});
