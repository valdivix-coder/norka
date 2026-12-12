// Adenda A4 (V8-4.1, dictamen S-10 D2): un ajuste previo solo se aplica sobre el mismo plan que la persona vio.
// Sin emparejamientos aproximados: si el plan cambió o un ajuste ya no vale, no se aplica nada interpretado.
import type { ElementoLocal } from "./entender-cl";
import { aplicarAjustesPrevios, type AjustePrevio, type ContextoComprension } from "./comprension";

export const CAMPOS_VISTOS = ["tipo", "titulo", "persona_a_cargo_id", "ambito_id", "plazo_fecha", "plazo_hora", "dirigida_a_id"] as const;
export type ElementoVisto = Pick<ElementoLocal, (typeof CAMPOS_VISTOS)[number]>;
export type Reconciliacion = { ok: true; plan: ElementoLocal[] } | { ok: false };

export function vistosDe(plan: readonly ElementoLocal[]): ElementoVisto[] {
  return plan.map(e => ({ tipo: e.tipo, titulo: e.titulo, persona_a_cargo_id: e.persona_a_cargo_id, ambito_id: e.ambito_id, plazo_fecha: e.plazo_fecha, plazo_hora: e.plazo_hora, dirigida_a_id: e.dirigida_a_id }));
}

export function reconciliarAjustes(plan: ElementoLocal[], ajustes: readonly AjustePrevio[], c: ContextoComprension, vistos: readonly ElementoVisto[]): Reconciliacion {
  if (ajustes.length === 0) return { ok: true, plan };
  if (vistos.length !== plan.length || plan.some((e, i) => CAMPOS_VISTOS.some(k => e[k] !== vistos[i][k]))) return { ok: false };
  const claves = ajustes.map(a => a.indice + "|" + a.campo);
  if (new Set(claves).size !== claves.length || ajustes.some(a => a.indice >= plan.length)) return { ok: false };
  const salida = aplicarAjustesPrevios(plan, ajustes, c, plan.map(e => e.titulo));
  // Un ajuste que no quedó aplicado (persona archivada, ámbito retirado, hora sin fecha) pide revisión en vez de perderse.
  const aplicado = (a: AjustePrevio) => {
    const e = salida[a.indice];
    return e[a.campo] === a.valor || (e.tipo === "responsabilidad" && plan[a.indice].tipo === "tarea" && (a.campo === "plazo_fecha" || a.campo === "plazo_hora"));
  };
  return ajustes.every(aplicado) ? { ok: true, plan: salida } : { ok: false };
}
