import { z } from 'zod';
import { esquemaRecurrencia } from './recurrencia';
const uuid = z.string().uuid();
const revision = z.union([z.number().int().nonnegative().safe(), z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().nonnegative().safe())]);
export const tareaGestion = z.object({ archivada_en:z.string().nullable().optional().default(null),id: uuid, familia_id: uuid, titulo: z.string(), estado: z.enum(['pendiente', 'hecha', 'pospuesta', 'descartada']), plazo_fecha: z.string().date().nullable(), plazo_hora: z.string().nullable(), por_revisar: z.boolean(), persona_a_cargo_id: uuid.nullable(), ambito_id: uuid.nullable(), ejecutor_id: uuid.nullable(), revision, responsabilidad_id: uuid.nullable(), minutos_estimados: z.number().int().nonnegative().nullable() });
export const responsabilidadGestion = z.object({ archivada_en:z.string().nullable().optional().default(null),id: uuid, familia_id: uuid, titulo: z.string(), estado: z.enum(['activa', 'pausada', 'archivada']), persona_a_cargo_id: uuid, ambito_id: uuid, titular_id: uuid.nullable(), revision, recurrencia: esquemaRecurrencia.nullable(), minutos_estimados: z.number().int().nonnegative().nullable(), seguimiento_meses: z.number().int().positive().nullable(), telefono: z.string().nullable(), enlace: z.string().nullable(), plantilla: z.string().nullable() });
export type ResponsabilidadGestion = z.infer<typeof responsabilidadGestion>;
export type TareaGestion = z.infer<typeof tareaGestion>;
export const esquemaPlantillaActiva = z.object({ id: uuid, familia_id: uuid, persona_a_cargo_id: uuid, plantilla: z.string().nullable(), estado: z.enum(['activa', 'pausada', 'archivada']) });

export const ambitoGestion=z.object({id:uuid,familia_id:uuid,nombre:z.string().min(1),color:z.string(),icono:z.string(),orden:z.number().int(),exige_plazo:z.boolean(),revision,archivada:z.boolean().optional().default(false),archivada_en:z.string().nullable().optional().default(null),nombre_base:z.string().nullable().optional().default(null)});
