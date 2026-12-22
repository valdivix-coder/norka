// Adenda A5 de ENCARGO-IA-V8 (21-dic-2026) · Medición del examen sellado (V8-8).
// Pura: sin red, sin reloj, sin registros. Recibe la instantánea que guardó la 0025 y devuelve SOLO conteos.
// Dos informes: «historico» repite exactamente los contadores de evals/medir-local-v8.eval.ts (serie comparable);
// «a5» agrega denominadores íntegros, omisiones, adicionales, tipo, intención y las dos cifras de A4.8.
import { entenderLocal, VERSION_COMPRENSION_LOCAL, type AmbitoBase, type ContextoLocal, type ElementoLocal, type TipoPersona } from "./entender-cl";
import { motivoRevision, planSeguro } from "./barrera-captura";
import type { ContextoComprension } from "./comprension";
import { GRUPOS_EXAMEN, type AccionExamen, type GrupoExamen, type IntencionExamen } from "./examen";

export type InstantaneaExamen = {
  formato: 1; zona: string;
  personas: { id: string; nombre: string; tipo: TipoPersona; archivada: boolean; apodos: string[] }[];
  integrantes: { id: string; nombre: string; activo: boolean; apodos: string[] }[];
  ambitos: { id: string; nombre: string; nombre_base: AmbitoBase | null; exige_plazo: boolean; archivada: boolean }[];
  frases: { id: string; creada_en: string; escrita_el: string; integrante_id: string; grupo: GrupoExamen; intencion: IntencionExamen; texto: string; elementos: AccionExamen[] }[];
};

export const CAMPOS_A5 = ["tipo", "persona", "quien", "ambito", "fecha", "hora"] as const;
type Campo = (typeof CAMPOS_A5)[number];
export type ConteoCampo = { comparadas: number; coinciden: number; esperadoConValor: number; aciertoConValor: number; omitido: number; sinRespaldo: number };
const CREADORAS: readonly IntencionExamen[] = ["crear", "proponer"];
const NO_CREADORAS: readonly IntencionExamen[] = ["consultar", "hecho", "cambiar", "nota"];

export type MedicionExamen = {
  version_motor: string; formato: 1;
  historico: { casos: number; conteo: number; acciones: number; ambito: number; persona: number; quien: number; fecha: number; hora: number;
    personaInventada: number; quienInventado: number; fechaInventada: number; horaInventada: number };
  a5: {
    capturas: number; accionesEsperadas: number; accionesSalida: number;
    cantidad: { igual: number; menos: number; mas: number; faltantes: number; adicionales: number; noComparables: number };
    exactas: number; exactasCuatro: number;
    porGrupo: Record<GrupoExamen, { capturas: number; exactas: number }>;
    campos: Record<Campo, ConteoCampo>;
    intencion: Record<IntencionExamen, number>;
    a48: { creadoras: number; creadorasRetenidas: number; noCreadoras: number; noCreadorasQueSeAplicarian: number; indeterminadas: number };
    efecto: { capturasRetenidas: number; capturasConEfecto: number; accionesAplicadas: number; accionesPorRevisar: number; capturasInequivocas: number;
      efectoSinEtiquetaCreadora: number; etiquetaIncoherente: number };
  };
};

const vacio = (): ConteoCampo => ({ comparadas: 0, coinciden: 0, esperadoConValor: 0, aciertoConValor: 0, omitido: 0, sinRespaldo: 0 });

/** Valor de cada campo en la salida del motor y en la etiqueta humana. En una nota se espera persona, quién y ámbito vacíos. */
function valores(l: ElementoLocal, e: AccionExamen): Record<Campo, [string | null, string | null]> {
  const nota = e.tipo === "nota";
  const quien = l.tipo === "propuesta" ? l.dirigida_a_id : l.ejecutor_id;
  return {
    tipo: [l.tipo, e.tipo],
    persona: [l.persona_a_cargo_id, nota ? null : e.persona_a_cargo_id],
    quien: [quien, nota ? null : e.ejecutor_id],
    ambito: [l.ambito_id, nota ? null : e.ambito_id],
    fecha: [l.plazo_fecha, e.plazo_fecha],
    hora: [l.plazo_hora, e.plazo_hora],
  };
}

/** Catálogo que veía el motor al escribir: lo vigente y lo archivado que una etiqueta nombra. Sin pistas, como la guarda. */
function contexto(inst: InstantaneaExamen): Omit<ContextoLocal, "texto" | "hoy" | "autorId"> {
  const usados = new Set(inst.frases.flatMap(f => f.elementos.flatMap(e => [e.persona_a_cargo_id, e.ambito_id])));
  return {
    personas: inst.personas.filter(p => !p.archivada || usados.has(p.id)).map(p => ({ id: p.id, nombre: p.nombre, tipo: p.tipo, apodos: p.apodos })),
    integrantes: inst.integrantes.map(i => ({ id: i.id, nombre: i.nombre, apodos: i.apodos })),
    ambitos: inst.ambitos.filter(a => !a.archivada || usados.has(a.id)).map(a => ({ id: a.id, nombre: a.nombre, nombre_base: a.nombre_base, exige_plazo: a.exige_plazo })),
    pistas: [],
  };
}

export function medirExamen(inst: InstantaneaExamen): MedicionExamen {
  if (inst.formato !== 1 || !Array.isArray(inst.frases)) throw new Error("INSTANTANEA_INVALIDA");
  const base = contexto(inst);
  const barrera: Pick<ContextoComprension, "integrantes"> = { integrantes: base.integrantes.map(i => ({ ...i, apodos: [...i.apodos], color: "", icono: "", yo: false })) };
  const h: MedicionExamen["historico"] = { casos: 0, conteo: 0, acciones: 0, ambito: 0, persona: 0, quien: 0, fecha: 0, hora: 0, personaInventada: 0, quienInventado: 0, fechaInventada: 0, horaInventada: 0 };
  const campos = Object.fromEntries(CAMPOS_A5.map(c => [c, vacio()])) as Record<Campo, ConteoCampo>;
  const porGrupo = Object.fromEntries(GRUPOS_EXAMEN.map(g => [g, { capturas: 0, exactas: 0 }])) as Record<GrupoExamen, { capturas: number; exactas: number }>;
  const intencion = { crear: 0, proponer: 0, consultar: 0, hecho: 0, cambiar: 0, nota: 0, indeterminada: 0 } as Record<IntencionExamen, number>;
  const cantidad = { igual: 0, menos: 0, mas: 0, faltantes: 0, adicionales: 0, noComparables: 0 };
  const a48 = { creadoras: 0, creadorasRetenidas: 0, noCreadoras: 0, noCreadorasQueSeAplicarian: 0, indeterminadas: 0 };
  const efecto = { capturasRetenidas: 0, capturasConEfecto: 0, accionesAplicadas: 0, accionesPorRevisar: 0, capturasInequivocas: 0, efectoSinEtiquetaCreadora: 0, etiquetaIncoherente: 0 };
  let exactas = 0, exactasCuatro = 0, accionesEsperadas = 0, accionesSalida = 0;

  for (const f of inst.frases) {
    const r = entenderLocal({ ...base, texto: f.texto, hoy: f.escrita_el, autorId: f.integrante_id }).elementos, e = f.elementos;
    const motivo = motivoRevision(f.texto, r, { autorId: f.integrante_id, ...barrera });
    const aplicado = motivo === null ? planSeguro(f.texto, r) : [];
    const efectosEsperados = e.filter(x => x.tipo !== "nota").length;
    h.casos++; porGrupo[f.grupo].capturas++; intencion[f.intencion]++;
    accionesEsperadas += e.length; accionesSalida += r.length;

    // Intención y efecto (A4.8): retenida = la barrera no deja aplicar nada.
    if (CREADORAS.includes(f.intencion)) { a48.creadoras++; if (motivo !== null) a48.creadorasRetenidas++; if (efectosEsperados === 0) efecto.etiquetaIncoherente++; }
    else if (NO_CREADORAS.includes(f.intencion)) { a48.noCreadoras++; if (aplicado.length > 0) a48.noCreadorasQueSeAplicarian++; if (efectosEsperados > 0) efecto.etiquetaIncoherente++; }
    else a48.indeterminadas++;
    if (motivo !== null) efecto.capturasRetenidas++;
    if (aplicado.length > 0) {
      efecto.capturasConEfecto++; efecto.accionesAplicadas += aplicado.length;
      const porRevisar = aplicado.filter(x => x.por_revisar).length;
      efecto.accionesPorRevisar += porRevisar;
      if (porRevisar === 0) efecto.capturasInequivocas++;
      if (efectosEsperados === 0) efecto.efectoSinEtiquetaCreadora++;
    }

    if (r.length !== e.length) {
      if (r.length < e.length) { cantidad.menos++; cantidad.faltantes += e.length - r.length; } else { cantidad.mas++; cantidad.adicionales += r.length - e.length; }
      cantidad.noComparables += e.length;
      continue;
    }
    cantidad.igual++; h.conteo++;
    let todas = true, cuatro = true;
    e.forEach((esp, i) => {
      const v = valores(r[i], esp);
      h.acciones++;
      if (v.ambito[0] === v.ambito[1]) h.ambito++;
      if (v.persona[0] === v.persona[1]) h.persona++;
      if (v.quien[0] === esp.ejecutor_id) h.quien++;
      if (v.fecha[0] === v.fecha[1]) h.fecha++;
      if (v.hora[0] === v.hora[1]) h.hora++;
      // Igual que medir-local-v8: la persona inventada se compara con la etiqueta tal cual, también en una nota.
      if (r[i].persona_a_cargo_id !== null && r[i].persona_a_cargo_id !== esp.persona_a_cargo_id) h.personaInventada++;
      if (v.quien[0] !== null && v.quien[0] !== esp.ejecutor_id) h.quienInventado++;
      if (v.fecha[0] !== null && v.fecha[0] !== v.fecha[1]) h.fechaInventada++;
      if (v.hora[0] !== null && v.hora[0] !== v.hora[1]) h.horaInventada++;
      for (const c of CAMPOS_A5) {
        const [salida, esperado] = v[c], m = campos[c], ok = salida === esperado;
        m.comparadas++;
        if (ok) m.coinciden++; else todas = false;
        if (!ok && (c === "ambito" || c === "persona" || c === "fecha" || c === "hora")) cuatro = false;
        if (esperado !== null) { m.esperadoConValor++; if (ok) m.aciertoConValor++; if (salida === null) m.omitido++; }
        if (salida !== null && !ok) m.sinRespaldo++;
      }
    });
    if (todas) { exactas++; porGrupo[f.grupo].exactas++; }
    if (cuatro) exactasCuatro++;
  }
  return {
    version_motor: VERSION_COMPRENSION_LOCAL, formato: 1, historico: h,
    a5: { capturas: h.casos, accionesEsperadas, accionesSalida, cantidad, exactas, exactasCuatro, porGrupo, campos, intencion, a48, efecto },
  };
}
