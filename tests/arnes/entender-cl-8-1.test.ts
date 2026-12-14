// Motor 8.1-local · frases NUEVAS (no están en evals/sintetico-v8-8.json ni en los corpus de desarrollo).
// Familia ficticia distinta: Sofía («Sofi»), Benjamín («Benja»), Pipa (mascota), El hogar; Fernanda (autora) y Tomás («Tomi»).
// Hoy: martes 4 de mayo de 2027. Cubre: muletillas, día con número, hora de lo que se repite, primera persona,
// beneficiario (persona a cargo) distinto de quien lo hace, lo ya hecho y las preguntas, dos beneficiarios, dos casas y apodos.
import { describe, expect, it } from "vitest";
import { entenderLocal, VERSION_COMPRENSION_LOCAL, type AmbitoBase, type ContextoLocal, type ElementoLocal } from "../../src/core/usecases/entender-cl";

const BASES: AmbitoBase[] = ["Salud", "Colegio", "Pagos y finanzas", "Crianza diaria", "Hogar", "Mascotas", "Trámites", "Compras"];
const ctx = (texto: string): ContextoLocal => ({
  texto, hoy: "2027-05-04", autorId: "fernanda",
  personas: [
    { id: "sofia", nombre: "Sofía", tipo: "hija_hijo", apodos: ["Sofi"] },
    { id: "benjamin", nombre: "Benjamín", tipo: "hija_hijo", apodos: ["Benja"] },
    { id: "pipa", nombre: "Pipa", tipo: "mascota", apodos: [] },
    { id: "hogar", nombre: "El hogar", tipo: "hogar", apodos: [] },
  ],
  integrantes: [{ id: "fernanda", nombre: "Fernanda", apodos: ["Fer"] }, { id: "tomas", nombre: "Tomás", apodos: ["Tomi"] }],
  ambitos: BASES.map(b => ({ id: b, nombre: b, nombre_base: b, exige_plazo: ["Salud", "Colegio", "Pagos y finanzas", "Trámites"].includes(b) })),
  pistas: [],
});
const leer = (texto: string) => entenderLocal(ctx(texto)).elementos;
const campos = (e: ElementoLocal) => ({ persona: e.persona_a_cargo_id, ambito: e.ambito_id, fecha: e.plazo_fecha, hora: e.plazo_hora, hace: e.ejecutor_id, tipo: e.tipo });
const nota = (e: ElementoLocal) => e.persona_a_cargo_id === null && e.ambito_id === null && e.plazo_fecha === null && e.ejecutor_id === null && e.por_revisar;

it("versión del motor", () => expect(VERSION_COMPRENSION_LOCAL).toBe("8.1-local"));

describe("muletillas de voz", () => {
  it("una muletilla al inicio no anula la frase", () => {
    const [e] = leer("eeh, pasado mañana llevar a la Sofi a la pediatra a las once");
    expect(campos(e)).toMatchObject({ persona: "sofia", ambito: "Salud", fecha: "2027-05-06", hora: "11:00" });
    expect(e.titulo).not.toMatch(/eeh/i);
  });
  it("varias muletillas seguidas y una suelta en medio", () => {
    const [e] = leer("mmm bueno pagar ehh la cuota del furgón del Benja el viernes");
    expect(campos(e)).toMatchObject({ persona: "benjamin", ambito: "Pagos y finanzas", fecha: "2027-05-07" });
    expect(e.titulo).toBe("Pagar la cuota del furgón del Benja");
  });
  it("solo muletillas o duda sigue siendo nota", () => {
    expect(nota(leer("ehh no sé")[0])).toBe(true);
    expect(nota(leer("mmm")[0])).toBe(true);
  });
  it("«este» sin pausa es un día, no una muletilla", () => {
    expect(campos(leer("este jueves vacunar a la Pipa")[0])).toMatchObject({ persona: "pipa", ambito: "Mascotas", fecha: "2027-05-06" });
  });
});

describe("día de la semana con número", () => {
  it("el número manda y la hora se conserva", () => {
    expect(campos(leer("el sábado 8 cumpleaños de la Sofi a las cuatro")[0])).toMatchObject({ persona: "sofia", ambito: "Crianza diaria", fecha: "2027-05-08", hora: "16:00" });
    expect(campos(leer("Sacar hora con la kine para el Benja el jueves 6")[0])).toMatchObject({ persona: "benjamin", ambito: "Salud", fecha: "2027-05-06" });
  });
  it("si el número y el día no calzan, se pregunta con las dos fechas (primero la del número)", () => {
    const [e] = leer("el martes 13 de mayo reunión de apoderados de la Sofía a las 19:30");
    expect(e.plazo_fecha).toBeNull();
    expect(e.alternativas_fecha).toEqual(["2027-05-13", "2027-05-11"]);
    expect(e.dudas).toContain("fecha");
    expect(e.ambito_id).toBe("Colegio");
  });
  it("el título no arrastra el número del día", () => {
    expect(leer("el viernes 7 llevar la torta al curso del Benja")[0].titulo).toBe("Llevar la torta al curso del Benja");
  });
});

describe("hora de lo que se repite", () => {
  it("la responsabilidad guarda su hora y no inventa fecha", () => {
    const [e] = leer("todos los jueves a las cuatro y media llevo yo al Benja a natación");
    expect(campos(e)).toMatchObject({ tipo: "responsabilidad", persona: "benjamin", ambito: "Crianza diaria", fecha: null, hora: "16:30", hace: "fernanda" });
    expect(e.recurrencia).toEqual({ tipo: "semanal", cada: 1, dias: ["jueves"] });
  });
  it("sin hora dicha, queda sin hora", () => {
    expect(campos(leer("los lunes sacar la basura")[0])).toMatchObject({ tipo: "responsabilidad", persona: "hogar", ambito: "Hogar", hora: null });
  });
  it("si falta el beneficiario, la hora se queda en el título para no perderla", () => {
    const [e] = leer("todos los martes a las seis regar");
    expect(e.tipo).toBe("tarea");
    expect(e.plazo_hora).toBeNull();
    expect(e.titulo).toMatch(/a las seis/i);
  });
});

describe("quién lo hace: primera persona", () => {
  it.each([
    ["tengo que llevar al Benja al fútbol el sábado", "benjamin", "Crianza diaria"],
    ["yo compro el alimento de la Pipa", "pipa", "Mascotas"],
    ["debería renovar el carnet de la Sofía antes del 20", "sofia", "Trámites"],
    ["me toca pagar el agua de la casa", "hogar", "Pagos y finanzas"],
    ["voy a buscar al Benja al colegio a las 13:00 hoy", "benjamin", "Crianza diaria"],
    ["lo hago yo: pagar la matrícula de la Sofía", "sofia", "Pagos y finanzas"],
  ])("«%s» queda a nombre de quien habla; el beneficiario es otro dato", (texto, persona, ambito) => {
    const [e] = leer(texto);
    expect(e.ejecutor_id).toBe("fernanda");
    expect(e.persona_a_cargo_id).toBe(persona);
    expect(e.ambito_id).toBe(ambito);
    expect(e.dirigida_a_id).toBeNull();
  });
  it("la acción encadenada sin sujeto propio sigue siendo de quien habla", () => {
    const r = leer("me toca bañar a la Pipa y cortarle las uñas");
    expect(r.map(campos)).toEqual([
      expect.objectContaining({ persona: "pipa", ambito: "Mascotas", hace: "fernanda" }),
      expect.objectContaining({ persona: "pipa", ambito: "Mascotas", hace: "fernanda" }),
    ]);
  });
  it.each([
    "hay que pagar la luz de la casa el 15",
    "tenemos que ordenar la bodega",
    "necesito que Tomás pague el arriendo",
    "el Benja tiene que estudiar para la prueba",
  ])("«%s» no se asigna a nadie", texto => {
    for (const e of leer(texto)) expect(e.ejecutor_id).toBeNull();
  });
  it("un pedido a otra persona es propuesta: no se asigna, se propone", () => {
    const [e] = leer("Tomi puedes comprar los remedios de la Sofi");
    expect(campos(e)).toMatchObject({ tipo: "propuesta", persona: "sofia", ambito: "Salud", hace: null });
    expect(e.dirigida_a_id).toBe("tomas");
  });
  it("con «yo» dentro de un pedido manda el pedido", () => {
    expect(leer("dile a Tomás que yo llevo a la Sofi")[0].ejecutor_id).toBeNull();
  });
});

describe("lo ya hecho, las preguntas y los avisos son nota", () => {
  it.each([
    "ya llevé a la Sofi al dentista",
    "ya está pagado el furgón",
    "¿a qué hora es la reunión del Benja?",
    "dónde quedó el pasaporte de la Sofía",
    "el Benja se queda con su papá este finde",
    "anoten que la Pipa ya comió",
  ])("«%s»", texto => expect(nota(leer(texto)[0])).toBe(true));
  it("una pregunta que pide algo no es nota", () => {
    expect(leer("¿Tomás, puedes ir a dejar a la Pipa a la peluquería?")[0].tipo).toBe("propuesta");
  });
  it("una acción con el aviso dentro sigue siendo acción", () => {
    expect(campos(leer("Mover la hora del oculista de la Sofi porque esa semana se queda con su papá")[0])).toMatchObject({ persona: "sofia", ambito: "Salud" });
  });
});

describe("un verbo con dos beneficiarios", () => {
  it("se reparte en dos acciones con el mismo verbo", () => {
    const r = leer("Comprar cotona para el Benja y arena para la Pipa");
    expect(r.map(e => [e.titulo, e.persona_a_cargo_id, e.ambito_id])).toEqual([
      ["Comprar cotona para el Benja", "benjamin", "Colegio"],
      ["Comprar arena para la Pipa", "pipa", "Mascotas"],
    ]);
  });
  it("la fecha dicha al final vale para las dos", () => {
    const r = leer("Pagar el gas de la casa y la mensualidad del jardín de la Sofía el 5");
    expect(r.map(campos)).toEqual([
      expect.objectContaining({ persona: "hogar", ambito: "Pagos y finanzas", fecha: "2027-05-05" }),
      expect.objectContaining({ persona: "sofia", ambito: "Pagos y finanzas", fecha: "2027-05-05" }),
    ]);
  });
  it("dos personas en una sola acción no se reparten ni se inventa a una", () => {
    const r = leer("Llevar a la Sofía y al Benja al dentista");
    expect(r).toHaveLength(1);
    expect(r[0].persona_a_cargo_id).toBeNull();
    expect(r[0].ambito_id).toBe("Salud");
  });
  it("objetos de la misma persona no se reparten", () => {
    expect(leer("Comprar pan y queso para la casa")).toHaveLength(1);
  });
});

describe("dos casas y vocabulario de ámbitos", () => {
  it.each([
    ["dejar el uniforme del Benja listo para la otra casa", "benjamin", "Crianza diaria"],
    ["Mandar el libro de lenguaje de la Sofi en el bolso a la otra casa", "sofia", "Colegio"],
    ["firmar la libreta del Benja", "benjamin", "Colegio"],
    ["comprar una libreta", null, "Compras"],
    ["sacar el certificado de nacimiento del Benja para el colegio", "benjamin", "Trámites"],
    ["pagar el certificado de antecedentes", null, "Pagos y finanzas"],
    ["darle el antialérgico a la Sofi en la noche", "sofia", "Salud"],
    ["avisar del cambio de horario de las terapias del Benja", "benjamin", "Salud"],
  ])("«%s»", (texto, persona, ambito) => {
    const [e] = leer(texto);
    expect(e.persona_a_cargo_id).toBe(persona);
    expect(e.ambito_id).toBe(ambito);
  });
  it("«la otra casa» no es «El hogar»", () => {
    expect(leer("llevar las llaves a la otra casa")[0].persona_a_cargo_id).toBeNull();
  });
});

describe("apodos y montos sin regresión", () => {
  it("el apodo guardado identifica a la persona", () => {
    expect(leer("llevar a la Sofi al oculista")[0].persona_a_cargo_id).toBe("sofia");
    expect(leer("bañar al Benja")[0].persona_a_cargo_id).toBe("benjamin");
  });
  it("un nombre desconocido queda como candidato a apodo, sin inventar persona", () => {
    const [e] = leer("llevar a la Mati al dentista");
    expect(e.persona_a_cargo_id).toBeNull();
    expect(e.apodo_candidato).toBe("Mati");
  });
  it("el apodo de un integrante sirve para proponer", () => {
    expect(leer("pídele al Tomi que compre pan")[0].dirigida_a_id).toBe("tomas");
  });
  it("un monto escrito se conserva", () => {
    expect(leer("transferir 25 lucas del furgón del Benja")[0].monto).toBe(25000);
    expect(leer("pagar $18.500 de la cuenta del agua")[0].monto).toBe(18500);
  });
});
