"use server";
import { esUuid } from "@/core/usecases/personas-reales";
import { esquemaPedidoFicha, esquemaPedidoPago, esquemaPedidoVinculo } from "@/core/contracts/pagos";
import type { ResultadoPago } from "@/core/ports/pagos";
import type { FichaPago } from "@/core/usecases/pagos";
import { cuentaActual } from "@/lib/familia/cuenta";
import { configuracion } from "@/lib/entrada/servidor";
import { ErrorPago, guardarFicha, registrarPago, vincularFicha, type Vinculo } from "@/data/pagos-supabase";
import type { MotivoPago } from "@/core/ports/pagos";

// 3.8 · Pagos manuales. La cuenta sale de la cookie de sesión y debe ser la que abrió la pantalla;
// la base comprueba que integre la familia. Los registros solo guardan categorías técnicas:
// nunca nombres, montos, RUT, cuentas ni el cuerpo de la respuesta.
async function cuenta(familiaId: string, cuentaEsperada: string): Promise<string | null> {
  if (!esUuid(familiaId)) return null;
  const cuentaId = await cuentaActual();
  return cuentaId && cuentaId === cuentaEsperada ? cuentaId : null;
}
function fallo(etiqueta: string, error: unknown): { ok: false; motivo: MotivoPago } {
  const motivo = error instanceof ErrorPago ? error.motivo : "conexion";
  console.warn(etiqueta, motivo);
  return { ok: false, motivo };
}

export async function registrarPagoAccion(familiaId: string, cuentaEsperada: string, pedido: unknown): Promise<ResultadoPago> {
  const dato = esquemaPedidoPago.safeParse(pedido);
  if (!dato.success || !esUuid(familiaId)) return { ok: false, motivo: "datos" };
  try {
    const cuentaId = await cuenta(familiaId, cuentaEsperada);
    if (!cuentaId) return { ok: false, motivo: "sesion" };
    return { ok: true, ...await registrarPago({ ...configuracion(), familiaId, cuentaId }, dato.data) };
  } catch (error) { return fallo("pago_registro", error); }
}

export type ResultadoFicha = { ok: true; ficha: FichaPago; responsabilidad: Vinculo | null } | { ok: false; motivo: MotivoPago };
export async function guardarFichaAccion(familiaId: string, cuentaEsperada: string, pedido: unknown): Promise<ResultadoFicha> {
  const dato = esquemaPedidoFicha.safeParse(pedido);
  if (!dato.success || !esUuid(familiaId)) return { ok: false, motivo: "datos" };
  try {
    const cuentaId = await cuenta(familiaId, cuentaEsperada);
    if (!cuentaId) return { ok: false, motivo: "sesion" };
    return { ok: true, ...await guardarFicha({ ...configuracion(), familiaId, cuentaId }, dato.data) };
  } catch (error) { return fallo("pago_ficha", error); }
}

export type ResultadoVinculo = { ok: true; responsabilidad: Vinculo } | { ok: false; motivo: MotivoPago };
export async function vincularFichaAccion(familiaId: string, cuentaEsperada: string, pedido: unknown): Promise<ResultadoVinculo> {
  const dato = esquemaPedidoVinculo.safeParse(pedido);
  if (!dato.success || !esUuid(familiaId)) return { ok: false, motivo: "datos" };
  try {
    const cuentaId = await cuenta(familiaId, cuentaEsperada);
    if (!cuentaId) return { ok: false, motivo: "sesion" };
    return { ok: true, responsabilidad: await vincularFicha({ ...configuracion(), familiaId, cuentaId }, dato.data) };
  } catch (error) { return fallo("pago_vinculo", error); }
}
