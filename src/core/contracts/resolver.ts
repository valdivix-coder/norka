import {z} from 'zod';
const uuid=z.string().uuid();
const revision=z.union([z.number().int().nonnegative().safe(),z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().nonnegative().safe())]);
export const esquemaTareaResolver=z.object({id:uuid,familia_id:uuid,titulo:z.string(),estado:z.enum(['pendiente','pospuesta']),plazo_fecha:z.string().date().nullable(),plazo_hora:z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/).nullable(),por_revisar:z.literal(false),persona_a_cargo_id:uuid.nullable(),ambito_id:uuid.nullable(),ejecutor_id:uuid,revision,responsabilidad_id:uuid.nullable()});
export const esquemaContactoResolver=z.object({titular_id:uuid.nullable().optional().default(null),id:uuid,familia_id:uuid,telefono:z.string().nullable(),enlace:z.string().nullable()});
export type TareaResolver=z.infer<typeof esquemaTareaResolver>;
export type ContactoResolver=z.infer<typeof esquemaContactoResolver>;
