import { z } from 'zod';
import { esquemaRecurrencia } from './recurrencia';
const uuid = z.string().uuid(), texto = z.string().trim().min(1).max(200), minutos = z.number().int().min(0).max(2147483647).nullable();
const campos = { titulo: texto, persona_a_cargo_id: uuid, ambito_id: uuid, minutos_estimados: minutos };
const contenido = { ...campos, recurrencia: esquemaRecurrencia.nullable(), seguimiento_meses: z.number().int().min(1).max(2147483647).nullable() };
const patch = <T extends z.ZodRawShape>(shape: T) => z.object(shape).partial().strict().refine(v => Object.keys(v).length > 0, 'VACIO');
const base = { id: uuid, revision: z.number().int().min(-1).safe() };
export const esquemaEdicionFamilia = z.discriminatedUnion('tipo', [
    z.object({ ...base, tipo: z.literal('tarea'), datos: patch({ ...campos, plazo_fecha: z.string().date().nullable(), plazo_hora: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/).nullable(), ejecutor_id: uuid.nullable(), estado: z.enum(['pendiente', 'pospuesta', 'descartada']) }) }).strict(),
    z.object({ ...base, tipo: z.literal('responsabilidad'), datos: patch({ ...contenido, titular_id: uuid.nullable(), estado: z.enum(['activa', 'pausada', 'archivada']), telefono: z.string().regex(/^\+[1-9]\d{1,14}$/).nullable(), enlace: z.url().refine(v => { const u = new URL(v); return u.protocol === 'https:' && !u.username && !u.password; }).nullable() }) }).strict(),
    z.object({ ...base, tipo: z.literal('ambito'), datos: patch({ nombre: z.string().trim().min(1).max(60), color: z.enum(['ambito-salud', 'ambito-colegio', 'ambito-pagos', 'ambito-crianza', 'ambito-hogar', 'ambito-mascotas', 'ambito-tramites', 'ambito-compras']), icono: z.enum(['cruz', 'birrete', 'tarjeta', 'corazon', 'puerta', 'huella', 'documento', 'bolsa']), orden: z.number().int().min(0).max(2147483646), archivada: z.boolean() }) }).strict(),
    z.object({ ...base, tipo: z.literal('plantilla'), datos: patch({ titulo: texto, ambito_id: uuid, recurrencia: esquemaRecurrencia.nullable(), minutos_estimados: minutos, seguimiento_meses: z.number().int().min(1).max(2147483647).nullable(), archivada: z.boolean() }) }).strict()
]);
export type EdicionFamilia = z.infer<typeof esquemaEdicionFamilia>;
export const esquemaPlantillaPropia = z.object({archivada_en:z.string().nullable().optional().default(null), id: uuid, familia_id: uuid, titulo: texto, ambito_id: uuid, recurrencia: esquemaRecurrencia.nullable(), minutos_estimados: minutos, seguimiento_meses: z.number().int().positive().nullable(), archivada: z.boolean(), revision: z.number().int().nonnegative() });
export type PlantillaPropia = z.infer<typeof esquemaPlantillaPropia>;
export const esquemaUsarPlantillaPropia = z.object({ familiaId: uuid, plantillaId: uuid, personaId: uuid, responsabilidadId: uuid, modo: z.enum(['yo', 'otro', 'sin_titular']).optional(), paraId: uuid.nullable().optional() }).strict();

export const esquemaRecuperarArchivo=z.object({tipo:z.enum(["persona","tarea","responsabilidad","ambito","plantilla"]),id:uuid,revision:z.number().int().nonnegative().safe()}).strict();
