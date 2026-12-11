import { esUuid } from "../core/usecases/personas-reales";
import { fechaValida, type TareaHoy } from "../core/usecases/cambiar-tarea";
import { prepararDatosFicha, type FichaPago, type PagoRegistrado } from "../core/usecases/pagos";
import { esquemaFichaGuardada, esquemaPagoGuardado, fichaDesdeFila, pagoDesdeFila, type PedidoFicha, type PedidoPago, type PedidoVinculo } from "../core/contracts/pagos";
import type { MotivoPago } from "../core/ports/pagos";
import { revisionTarea } from "./avance-supabase";
// Solo servidor. 3.8: fichas de pago y pagos manuales (0018). Nunca se registran datos bancarios ni montos.

export const LIMITE_FICHAS = 200;
/** Historial reciente de la familia: alcanza para los últimos pagos de cada ficha sin leer años de registros. */
export const LIMITE_PAGOS = 500;
const LIMITE_VINCULOS = 1000;

export type PagosDeFamilia = {
  fichas: FichaPago[];
  /** responsabilidad → ficha */
  fichaDeResponsabilidad: Record<string, string>;
  /** tarea abierta → ficha (por su responsabilidad) */
  fichaDeTarea: Record<string, string>;
  pagos: PagoRegistrado[];
};
type Conexion = { url: string; claveServicio: string; familiaId: string; solicitar?: typeof fetch };
type Escritura = Conexion & { cuentaId: string };

export class ErrorPago extends Error {
  constructor(public readonly motivo: Exclude<MotivoPago, "sesion">) { super("PAGO_" + motivo); }
}
const MOTIVOS: Record<string, Exclude<MotivoPago, "sesion">> = {
  CONFLICTO_REVISION: "conflicto", TAREA_CERRADA: "cerrada", TAREA_POR_REVISAR: "cerrada",
  TAREA_NO_ENCONTRADA: "no_encontrada", FUERA_DE_FAMILIA: "no_encontrada", REGISTRO_AUSENTE: "no_encontrada",
  SIN_FICHA: "sin_ficha", PAGADOR_INVALIDO: "pagador", DATOS_INVALIDOS: "datos", ID_EN_USO: "datos",
  FICHA_INVALIDA: "datos", RESPONSABILIDAD_ARCHIVADA: "cerrada",
};

function comprobar(c: Conexion | Escritura) {
  if (typeof window !== "undefined") throw new Error("SOLO_SERVIDOR");
  if (new URL(c.url).protocol !== "https:" || !c.claveServicio || !esUuid(c.familiaId) || ("cuentaId" in c && !esUuid(c.cuentaId)))
    throw new Error("CONFIGURACION_INVALIDA");
}

export async function leerPagos(c: Conexion): Promise<PagosDeFamilia> {
  comprobar(c);
  // completo: pide uno más que el límite y, si llega, falla en vez de mostrar un total incompleto.
  const pedir = async (tabla: string, filtros: Record<string, string>, limite: number, completo = true) => {
    const d = new URL("/rest/v1/" + tabla, c.url);
    d.search = new URLSearchParams({ familia_id: "eq." + c.familiaId, ...filtros, limit: String(completo ? limite + 1 : limite) }).toString();
    const r = await (c.solicitar ?? fetch)(d, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10000), headers: { apikey: c.claveServicio } });
    if (!r.ok) throw new Error("PAGOS_NO_DISPONIBLE");
    const filas: unknown = await r.json();
    // Cerrojo de familia: una fila ajena invalida toda la respuesta. Nunca se muestra un total incompleto.
    if (!Array.isArray(filas) || filas.length > limite || filas.some(f => (f as { familia_id?: unknown })?.familia_id !== c.familiaId))
      throw new Error("RESPUESTA_INVALIDA");
    return filas as Record<string, unknown>[];
  };
  const [f, v, p] = await Promise.all([
    pedir("fichas_de_pago", { select: "id,familia_id,nombre,destinatario,banco,tipo_cuenta,numero_cuenta,rut,correo,monto_habitual,enlace_portal,revision", order: "nombre.asc,id.asc" }, LIMITE_FICHAS),
    pedir("responsabilidades", { select: "id,familia_id,ficha_de_pago_id", ficha_de_pago_id: "not.is.null", order: "id.asc" }, LIMITE_VINCULOS),
    // Historial: los más recientes de la familia; un historial largo no impide pagar.
    pedir("pagos", { select: "id,familia_id,tarea_id,ficha_de_pago_id,monto,fecha,metodo,pagado_por,marcado_por", order: "fecha.desc,id.desc" }, LIMITE_PAGOS, false),
  ]);
  const fichas = f.map(x => fichaDesdeFila(esquemaFichaGuardada.parse(x)));
  const ids = new Set(fichas.map(x => x.id));
  const fichaDeResponsabilidad: Record<string, string> = {};
  for (const x of v) {
    if (typeof x.id !== "string" || !esUuid(x.id) || typeof x.ficha_de_pago_id !== "string" || !ids.has(x.ficha_de_pago_id)) throw new Error("RESPUESTA_INVALIDA");
    fichaDeResponsabilidad[x.id] = x.ficha_de_pago_id;
  }
  const pagos = p.map(x => pagoDesdeFila(esquemaPagoGuardado.parse(x)));
  const fichaDeTarea: Record<string, string> = {};
  const responsabilidades = Object.keys(fichaDeResponsabilidad);
  // Tareas abiertas de esas responsabilidades, en bloques para no exceder el largo de la dirección.
  for (let n = 0; n < responsabilidades.length; n += 50) {
    const grupo = responsabilidades.slice(n, n + 50);
    const filas = await pedir("tareas", { select: "id,familia_id,responsabilidad_id", responsabilidad_id: "in.(" + grupo.join(",") + ")", estado: "in.(pendiente,pospuesta)", order: "id.asc" }, LIMITE_VINCULOS);
    for (const t of filas) {
      if (typeof t.id !== "string" || !esUuid(t.id) || typeof t.responsabilidad_id !== "string" || !grupo.includes(t.responsabilidad_id)) throw new Error("RESPUESTA_INVALIDA");
      fichaDeTarea[t.id] = fichaDeResponsabilidad[t.responsabilidad_id];
    }
  }
  return { fichas, fichaDeResponsabilidad, fichaDeTarea, pagos };
}

async function llamar(c: Escritura, funcion: string, cuerpo: Record<string, unknown>): Promise<Record<string, unknown>> {
  comprobar(c);
  const r = await (c.solicitar ?? fetch)(new URL("/rest/v1/rpc/" + funcion, c.url), {
    method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10000),
    headers: { apikey: c.claveServicio, "Content-Type": "application/json" },
    body: JSON.stringify({ p_familia: c.familiaId, p_cuenta: c.cuentaId, ...cuerpo }),
  });
  if (!r.ok) {
    let mensaje: unknown;
    try { mensaje = (await r.json() as { message?: unknown }).message; } catch { /* no registrar contenido */ }
    throw new ErrorPago(typeof mensaje === "string" && Object.hasOwn(MOTIVOS, mensaje) ? MOTIVOS[mensaje] : "conexion");
  }
  const v: unknown = await r.json();
  if (!v || typeof v !== "object" || Array.isArray(v)) throw new ErrorPago("respuesta");
  return v as Record<string, unknown>;
}

export type Vinculo = { id: string; revision: number; ficha_de_pago_id: string | null };
function leerVinculo(v: unknown, id: string, ficha: string | null): Vinculo {
  const x = v as Record<string, unknown> | null;
  let revision: number;
  try { revision = revisionTarea(x?.revision); } catch { throw new ErrorPago("respuesta"); }
  if (!x || x.id !== id || (x.ficha_de_pago_id ?? null) !== ficha) throw new ErrorPago("respuesta");
  return { id, revision, ficha_de_pago_id: ficha };
}

/** Crea o edita una ficha; con responsabilidad, la vincula en el mismo paso. */
export async function guardarFicha(c: Escritura, pedido: PedidoFicha): Promise<{ ficha: FichaPago; responsabilidad: Vinculo | null }> {
  const datos = prepararDatosFicha(pedido.datos);
  if (!datos.ok || (pedido.revision === -1 && !datos.datos.nombre)) throw new ErrorPago("datos");
  const v = await llamar(c, "guardar_ficha_pago", {
    p_ficha: pedido.fichaId, p_revision: pedido.revision, p_datos: datos.datos,
    p_responsabilidad: pedido.responsabilidad?.id ?? null, p_revision_responsabilidad: pedido.responsabilidad?.revision ?? null,
  });
  const fila = esquemaFichaGuardada.safeParse(v.ficha);
  if (!fila.success || fila.data.familia_id !== c.familiaId || fila.data.id !== pedido.fichaId) throw new ErrorPago("respuesta");
  const ficha = fichaDesdeFila(fila.data);
  // Lo guardado debe ser lo pedido: si no, no se muestra como guardado.
  for (const [k, valor] of Object.entries(datos.datos)) if (ficha[k as keyof FichaPago] !== valor) throw new ErrorPago("respuesta");
  if (pedido.revision >= 0 && ficha.revision !== pedido.revision + 1) throw new ErrorPago("respuesta");
  return { ficha, responsabilidad: pedido.responsabilidad ? leerVinculo(v.responsabilidad, pedido.responsabilidad.id, pedido.fichaId) : null };
}

/** Une o separa una ficha y una responsabilidad. */
export async function vincularFicha(c: Escritura, pedido: PedidoVinculo): Promise<Vinculo> {
  const v = await llamar(c, "vincular_ficha_pago", { p_responsabilidad: pedido.responsabilidadId, p_revision: pedido.revision, p_ficha: pedido.fichaId });
  return leerVinculo(v, pedido.responsabilidadId, pedido.fichaId);
}

const hora = (h: unknown) => h === null ? null : typeof h === "string" && /^\d{2}:\d{2}(:\d{2})?$/.test(h) ? h.slice(0, 5) : undefined;
/** Registra el pago y cierra la tarea (un solo paso en la base). */
export async function registrarPago(c: Escritura, pedido: PedidoPago): Promise<{ tarea: TareaHoy; pago: PagoRegistrado }> {
  if (![pedido.pagoId, pedido.tareaId, pedido.pagadoPor].every(esUuid) || !Number.isSafeInteger(pedido.monto) || pedido.monto < 1) throw new ErrorPago("datos");
  const v = await llamar(c, "registrar_pago", {
    p_pago: pedido.pagoId, p_tarea: pedido.tareaId, p_revision: pedido.revision, p_monto: pedido.monto, p_pagado_por: pedido.pagadoPor,
  });
  let revision: number;
  try { revision = revisionTarea(v.revision); } catch { throw new ErrorPago("respuesta"); }
  const plazoHora = hora(v.plazo_hora);
  const pago = esquemaPagoGuardado.safeParse(v.pago);
  // Un reintento ya guardado puede traer una revisión mayor; nunca menor ni otra tarea.
  if (v.familia_id !== c.familiaId || v.id !== pedido.tareaId || revision < pedido.revision + 1 || v.estado !== "hecha" || typeof v.titulo !== "string"
    || !(v.plazo_fecha === null || fechaValida(v.plazo_fecha)) || plazoHora === undefined || v.por_revisar !== false || !pago.success
    || pago.data.familia_id !== c.familiaId || pago.data.id !== pedido.pagoId || pago.data.tarea_id !== pedido.tareaId
    || pago.data.monto !== pedido.monto || pago.data.pagado_por !== pedido.pagadoPor) throw new ErrorPago("respuesta");
  const uuidONulo = (x: unknown) => x === null || (typeof x === "string" && esUuid(x));
  if (!uuidONulo(v.persona_a_cargo_id) || !uuidONulo(v.ambito_id) || !uuidONulo(v.ejecutor_id)) throw new ErrorPago("respuesta");
  return {
    tarea: { id: v.id as string, titulo: v.titulo, estado: "hecha", plazo_fecha: v.plazo_fecha as string | null, plazo_hora: plazoHora, por_revisar: false,
      persona_a_cargo_id: v.persona_a_cargo_id as string | null, ambito_id: v.ambito_id as string | null, ejecutor_id: v.ejecutor_id as string | null, revision },
    pago: pagoDesdeFila(pago.data),
  };
}
