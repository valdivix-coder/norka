import { z } from 'zod';
export const esquemaPropuestaObjeto = z.strictObject({ objeto: z.enum(['tarea', 'responsabilidad']), objetoId: z.uuid(), revision: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER), paraId: z.uuid(), propuestaId: z.uuid() });
export type PedidoPropuestaObjeto = z.infer<typeof esquemaPropuestaObjeto>;
