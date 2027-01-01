import {z} from "zod";
// 4.3 · Suscripción del navegador, ajustes de Perfil y lo que lee el proceso de cada minuto.
const hora=z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),canal=z.enum(["telefono","solo_app","apagado"]);
// El servidor llama a esta dirección: solo se aceptan los servicios de avisos de los navegadores.
const SERVICIOS=/^(?:web\.push\.apple\.com|[a-z0-9-]+\.push\.apple\.com|fcm\.googleapis\.com|(?:[a-z0-9-]+\.)*push\.services\.mozilla\.com|[a-z0-9-]+\.notify\.windows\.com)$/;
export function esServicioDeAvisos(direccion:string):boolean{
 try{const u=new URL(direccion);return u.protocol==="https:"&&u.port===""&&!u.username&&!u.password&&SERVICIOS.test(u.hostname);}catch{return false;}
}
export const esquemaSuscripcion=z.strictObject({endpoint:z.string().max(2048).refine(esServicioDeAvisos),
 p256dh:z.string().regex(/^[A-Za-z0-9_-]{87}=?$/),auth:z.string().regex(/^[A-Za-z0-9_-]{22}(==)?$/)});
export type SuscripcionTelefono=z.infer<typeof esquemaSuscripcion>;
export const esquemaCambiosAvisos=z.strictObject({propuestas:z.enum(["telefono","solo_app"]),recordatorios:canal,sugerencias:z.enum(["telefono","solo_app"]),tu_dia:z.enum(["telefono","apagado"]),
 tu_semana:z.enum(["telefono","apagado"]),hora_tu_dia:hora,hora_tu_semana:hora,silencio_desde:hora,silencio_hasta:hora,maximo:z.int().min(1).max(20),
 permiso_visto:z.literal(true)}).partial().refine(v=>Object.keys(v).length>0);
export type CambiosAvisos=z.infer<typeof esquemaCambiosAvisos>;
// `sugerencias` y `objeto_id` llegan con 0037; antes no vienen.
const base={propuestas:canal,recordatorios:canal,sugerencias:canal.optional(),tu_dia:canal,tu_semana:canal,hora_tu_dia:hora,hora_tu_semana:hora,silencio_desde:hora,silencio_hasta:hora,maximo:z.int().min(1).max(20)};
export const filaAjustes=z.object({...base,permiso_visto:z.boolean(),con_tareas:z.boolean()});
export type FilaAjustes=z.infer<typeof filaAjustes>;
const cuenta=z.int().min(0),instante=z.string().refine(v=>!Number.isNaN(Date.parse(v)));
export const filaPersonaTelefono=z.object({familia_id:z.uuid(),integrante_id:z.uuid(),desde:instante,...base,enviados_hoy:cuenta,programados_hechos:z.array(z.string()),
 telefonos:z.array(z.object({id:z.uuid(),endpoint:z.string(),p256dh:z.string(),auth:z.string()})),
 dia:z.object({total:cuenta,primera:z.string().nullable()}),semana:z.object({mias:cuenta,familia:cuenta}),
 pendientes:z.array(z.object({clave:z.string(),tipo:z.enum(["propuesta","respuesta","pedir_telefono","recordatorio","acuerdo","acuerdo_vigente","acuerdo_declinado","sugerencia"]),desde:instante,nombre:z.string().nullable(),titulo:z.string().nullable(),
  estado:z.enum(["enviada","aceptada","ajustada","declinada"]).nullable(),plazo_fecha:z.string().nullable(),plazo_hora:z.string().nullable(),tarea_id:z.uuid().nullable(),objeto_id:z.uuid().nullable().optional()}))});
export type FilaPersonaTelefono=z.infer<typeof filaPersonaTelefono>;
