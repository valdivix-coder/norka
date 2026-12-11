import type { PedidoPago } from "../contracts/pagos";
import type { TareaHoy } from "../usecases/cambiar-tarea";
import type { PagoRegistrado } from "../usecases/pagos";

// 3.8 · Puerto de pagos (prompt maestro §9.3). En v1 tiene un único adaptador: «manual» (copiar datos, abrir el
// portal y marcar pagado). Un proveedor futuro se conecta con otro adaptador sin cambiar pantallas ni tablas.
// Las pantallas nunca llaman al portapapeles ni abren ventanas por su cuenta: usan este puerto.

export type MotivoPago = "conflicto" | "cerrada" | "no_encontrada" | "sin_ficha" | "pagador" | "datos" | "conexion" | "respuesta" | "sesion";
export type ResultadoPago = { ok: true; tarea: TareaHoy; pago: PagoRegistrado } | { ok: false; motivo: MotivoPago };

export interface PuertoPagos {
  readonly metodo: "manual";
  /** Copia un texto (datos de transferencia o monto). Falso si el teléfono no lo permitió. */
  copiar(texto: string): Promise<boolean>;
  /** Abre el portal de pago en otra pestaña. Falso si la dirección no es segura o no se pudo abrir. */
  abrir(enlace: string): boolean;
  /** Registra lo que la familia dice que pagó y cierra la tarea. */
  registrar(pedido: PedidoPago): Promise<ResultadoPago>;
}
