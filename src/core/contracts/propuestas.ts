import {z} from "zod";
import {fechaValida} from "../usecases/cambiar-tarea";
import {MAXIMO_AVISOS,notaLimpia,respuestaInvalida,type AccionAvisos} from "../usecases/propuestas";

// 4.1 · Lo único que el navegador puede pedir. Quién responde sale de la sesión, nunca de aquí.
const respuesta=z.discriminatedUnion("respuesta",[
 z.strictObject({respuesta:z.literal("aceptada")}),
 z.strictObject({respuesta:z.literal("ajustada"),fecha:z.string().refine(fechaValida).nullable(),
  nota:z.string().max(100).nullable().transform(notaLimpia)}),
 z.strictObject({respuesta:z.literal("declinada")}),
]);
export const esquemaResponderPropuesta=z.strictObject({
 propuestaId:z.uuid(),tipo:z.enum(["nueva_responsabilidad","cambio_titular","tarea"]),
 revision:z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),respuesta,
}).refine(d=>respuestaInvalida(d.tipo,d.respuesta)===null);
export type PedidoResponderPropuesta=z.infer<typeof esquemaResponderPropuesta>;

const ids=z.array(z.uuid()).min(1).max(MAXIMO_AVISOS);
export const esquemaAccionAvisos:z.ZodType<AccionAvisos>=z.union([
 z.strictObject({accion:z.literal("leer"),ids:ids.nullable()}),
 z.strictObject({accion:z.enum(["archivar","recuperar"]),ids}),
]);

// Lo que devuelve la base. Si algo no calza, no se muestra.
const uuidONulo=z.uuid().nullable();
export const filaBandeja=z.object({sin_leer:z.number().int().min(0),avisos:z.array(z.object({
 id:z.uuid(),tipo:z.string().min(1),de_id:uuidONulo,leido_en:z.string().nullable(),creado_en:z.string().min(1),
 propuesta:z.object({id:z.uuid(),tipo:z.enum(["nueva_responsabilidad","cambio_titular","tarea"]),
  estado:z.enum(["enviada","aceptada","ajustada","declinada"]),revision:z.number().int().min(0),titulo:z.string().min(1),
  plazo_fecha:z.string().nullable(),respuesta_fecha:z.string().nullable(),respuesta_nota:z.string().nullable(),
  tarea_id:uuidONulo,responsabilidad_id:uuidONulo}).nullable(),
 // Ausente hasta aplicar la 0032.
 tarea:z.object({id:z.uuid(),titulo:z.string().min(1),plazo_fecha:z.string().refine(fechaValida),plazo_hora:z.string().regex(/^\d{2}:\d{2}$/).nullable()}).nullish(),
 // 5.9: la persona a cargo cuya estadía cambió. Ausente hasta aplicar la 0042.
 persona:z.object({id:z.uuid(),nombre:z.string().min(1)}).nullish(),
}).refine(a=>(a.tipo==="recordatorio")===!!a.tarea&&(a.tipo==="estadia")===!!a.persona)).max(MAXIMO_AVISOS)});
export const filaRespuesta=z.object({id:z.uuid(),estado:z.enum(["aceptada","ajustada","declinada"]),revision:z.number().int().min(1)});
