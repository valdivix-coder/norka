import { z } from "zod";
import { MONTO_MAXIMO, TIPOS_CUENTA, type FichaPago, type PagoRegistrado } from "../usecases/pagos";

// 3.8 · Lo único que el navegador puede pedir sobre pagos. La cuenta sale de la cookie, nunca de aquí.
const revision = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
const monto = z.number().int().min(1).max(MONTO_MAXIMO);
const texto = (largo: number) => z.string().max(largo).nullable();

/** Datos que se pueden escribir en una ficha: texto como lo escribió la persona; el núcleo y la base lo normalizan. */
export const esquemaDatosFicha = z.strictObject({
  nombre: z.string().trim().min(1).max(80),
  destinatario: texto(100),
  banco: texto(60),
  tipo_cuenta: z.enum(TIPOS_CUENTA).nullable(),
  numero_cuenta: texto(40),
  rut: texto(20),
  correo: texto(254),
  monto_habitual: monto.nullable(),
  enlace_portal: texto(500),
}).partial().refine(d => Object.keys(d).length > 0);

export const esquemaPedidoFicha = z.strictObject({
  fichaId: z.uuid(),
  /** -1 crea la ficha. */
  revision: z.number().int().min(-1).max(Number.MAX_SAFE_INTEGER),
  datos: esquemaDatosFicha,
  responsabilidad: z.strictObject({ id: z.uuid(), revision }).optional(),
});
export type PedidoFicha = z.infer<typeof esquemaPedidoFicha>;

export const esquemaPedidoVinculo = z.strictObject({
  responsabilidadId: z.uuid(),
  revision,
  fichaId: z.uuid().nullable(),
});
export type PedidoVinculo = z.infer<typeof esquemaPedidoVinculo>;

export const esquemaPedidoPago = z.strictObject({
  pagoId: z.uuid(),
  tareaId: z.uuid(),
  revision,
  monto,
  pagadoPor: z.uuid(),
});
export type PedidoPago = z.infer<typeof esquemaPedidoPago>;

/** Fila de fichas_de_pago tal como la entrega la base (lectura y respuesta de las funciones). */
export const esquemaFichaGuardada = z.object({
  id: z.uuid(),
  familia_id: z.uuid(),
  nombre: z.string().min(1).max(80),
  destinatario: z.string().max(100).nullable(),
  banco: z.string().max(60).nullable(),
  tipo_cuenta: z.enum(TIPOS_CUENTA).nullable(),
  numero_cuenta: z.string().max(30).nullable(),
  rut: z.string().max(12).nullable(),
  correo: z.string().max(254).nullable(),
  monto_habitual: monto.nullable(),
  enlace_portal: z.string().max(500).nullable(),
  revision: z.union([z.number(), z.string().regex(/^\d+$/)]).transform(Number).pipe(revision),
});
export function fichaDesdeFila(f: z.infer<typeof esquemaFichaGuardada>): FichaPago {
  return {
    id: f.id, nombre: f.nombre, destinatario: f.destinatario, banco: f.banco, tipo_cuenta: f.tipo_cuenta,
    numero_cuenta: f.numero_cuenta, rut: f.rut, correo: f.correo, monto_habitual: f.monto_habitual,
    enlace_portal: f.enlace_portal, revision: f.revision,
  };
}
export const esquemaPagoGuardado = z.object({
  id: z.uuid(),
  familia_id: z.uuid(),
  tarea_id: z.uuid(),
  ficha_de_pago_id: z.uuid(),
  monto,
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  metodo: z.literal("manual"),
  pagado_por: z.uuid(),
  marcado_por: z.uuid(),
});
export function pagoDesdeFila(p: z.infer<typeof esquemaPagoGuardado>): PagoRegistrado {
  return { id: p.id, tarea_id: p.tarea_id, ficha_de_pago_id: p.ficha_de_pago_id, monto: p.monto, fecha: p.fecha, pagado_por: p.pagado_por, marcado_por: p.marcado_por };
}
