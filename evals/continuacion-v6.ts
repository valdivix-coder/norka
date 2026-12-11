// Continuación de cobertura del examen oficial V6 (dictamen del auditor, 10-dic-2026).
// Completa SOLO los casos que no tienen respuesta válida en ninguna corrida previa, con la
// misma configuración congelada (V6, modelo fijo, individual, sin respaldos, mismo reintento).
// Nunca vuelve a consultar un caso que ya tiene respuesta válida: no hay selección de resultados.
import {ejecutarComparacion,resumenBrazo,type CorpusEvaluable} from "./comparacion-v7";

export const EXAMEN_ORIGINAL_V6 = 48411639223;
export const SEMILLA_V6 = 20261208;
export const FRASE_CONTINUACION_V6 = "Autorizo completar el examen oficial V6 en los casos pendientes";

type Salida = Awaited<ReturnType<typeof ejecutarComparacion>>;
type Detalle = Parameters<typeof resumenBrazo>[0][number];
type Solicitud = Parameters<typeof resumenBrazo>[1][number];
export type FuenteV6 = { detalle: Detalle[]; solicitudes: Solicitud[] };

const deV6 = (f: FuenteV6) => ({ detalle: f.detalle.filter(d => d.version === "6.0"), solicitudes: f.solicitudes.filter(q => q.version === "6.0") });

/** Ids del corpus sin respuesta válida en ninguna fuente, en orden ascendente. */
export function pendientesV6(fuentes: FuenteV6[], ids: number[]): number[] {
  const validos = new Set(fuentes.flatMap(f => deV6(f).detalle.filter(d => d.estado === "valida").map(d => d.id)));
  return ids.filter(id => !validos.has(id)).sort((a, b) => a - b);
}

/** Primera respuesta válida de cada caso en orden cronológico; si no hay, el último registro. */
export function combinarV6(fuentes: FuenteV6[], ids: number[]) {
  const limpias = fuentes.map(deV6);
  const detalle = ids.map(id => {
    const registros = limpias.flatMap(f => f.detalle.filter(d => d.id === id));
    return registros.find(d => d.estado === "valida") ?? registros.at(-1) ?? { id, version: "6.0" as const, estado: "no_ejecutada" as const };
  });
  for (const id of ids) if (limpias.flatMap(f => f.detalle).filter(d => d.id === id && d.estado === "valida").length > 1) throw new Error("CASO_VALIDO_DUPLICADO");
  return { detalle, solicitudes: limpias.flatMap(f => f.solicitudes) };
}

export async function continuarV6({ clave, corpus, fuentes, ids, solicitar, esperar }: {
  clave: string; corpus: CorpusEvaluable; fuentes: FuenteV6[]; ids: number[];
  solicitar?: typeof fetch; esperar?: (ms: number) => Promise<void>;
}) {
  if (!fuentes.length) throw new Error("SIN_EXAMEN_ORIGINAL");
  const todos = corpus.casos.map(c => c.id);
  const faltan = pendientesV6(fuentes, todos);
  const pedidos = [...ids].sort((a, b) => a - b);
  if (!faltan.length || JSON.stringify(faltan) !== JSON.stringify(pedidos)) throw new Error("IDS_NO_COINCIDEN_CON_PENDIENTES");
  const sub: CorpusEvaluable = { ...corpus, casos: corpus.casos.filter(c => faltan.includes(c.id)) };
  const nueva: Salida = await ejecutarComparacion({ clave, corpus: sub, versiones: ["6.0"], tamano: 1, semilla: SEMILLA_V6, solicitar, esperar });
  const { detalle, solicitudes } = combinarV6([...fuentes, nueva], todos);
  return { parada: nueva.resumen.parada, nueva, combinado: resumenBrazo(detalle, solicitudes), huellas: nueva.resumen.huellas };
}
