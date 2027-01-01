import {z} from "zod";
import {fechaValida} from "../usecases/cambiar-tarea";
import type {LecturaAnticipacion} from "../usecases/plan-anticipacion";
// 5.4 · El navegador solo dice cuál sugerencia, qué pasos y quién: textos, plazos y tareas los calcula el servidor.
const fecha=z.string().refine(fechaValida);
const cual=z.strictObject({regla:z.enum(["R1","R2","R3"]),objetoTipo:z.enum(["fecha_clave","pregunta_fecha"]),objetoId:z.guid(),anio:z.number().int().min(2000).max(2200)});
export const esquemaResponderSugerencia=z.discriminatedUnion("accion",[
 z.strictObject({accion:z.literal("aplazar"),cual}),z.strictObject({accion:z.literal("descartar"),cual}),
 z.strictObject({accion:z.literal("aceptar"),cual,responsabilidadId:z.uuid(),para:z.guid(),pasos:z.array(z.guid()).min(1).max(30)}),
 z.strictObject({accion:z.literal("fecha"),cual,inicio:fecha,fin:fecha.nullable()}),
]);
export type PedidoSugerencia=z.infer<typeof esquemaResponderSugerencia>;

const dia=z.number().int().min(1).max(31).nullable(),mes=z.number().int().min(1).max(12).nullable();
const regla=z.discriminatedUnion("tipo",[z.object({tipo:z.literal("fija"),dia:z.number().int(),mes:z.number().int()}),z.object({tipo:z.literal("domingo"),n:z.number().int(),mes:z.number().int()}),
 z.object({tipo:z.literal("pascua")}),z.object({tipo:z.literal("ingresada")})]);
export const filaAnticipacion=z.object({yo:z.guid(),
 fechas:z.array(z.object({id:z.guid(),tipo:z.enum(["cumpleanos","celebracion","periodo_escolar","propia"]),clave:z.string().nullable(),titulo:z.string().nullable(),persona_a_cargo_id:z.guid().nullable(),
  integrante_id:z.guid().nullable(),regla:regla.nullable(),fecha_inicio:fecha.nullable(),activa:z.boolean(),guion_id:z.guid().nullable(),revision:z.number().int()})),
 guiones:z.array(z.object({id:z.guid(),aparece_dias:z.number().int(),pasos:z.array(z.object({id:z.guid(),titulo:z.string(),dias_antes:z.number().int(),ambito_id:z.guid(),minutos_estimados:z.number().int().nullable(),solo_colegio:z.boolean()}))})),
 personas:z.array(z.object({id:z.guid(),nombre:z.string(),tipo:z.string(),cumple_dia:dia,cumple_mes:mes,va_al_colegio:z.boolean()})),
 integrantes:z.array(z.object({id:z.guid(),nombre:z.string(),cumple_dia:dia,cumple_mes:mes})),
 guardadas:z.array(z.object({regla:z.enum(["R1","R2","R3"]),objeto_tipo:z.enum(["fecha_clave","pregunta_fecha"]),objeto_id:z.guid(),anio:z.number().int(),estado:z.enum(["nueva","aceptada","aplazada","descartada"]),mostrar_desde:fecha,veces_aplazada:z.number().int()})),
}).transform((v):LecturaAnticipacion=>({yo:v.yo,
 fechas:v.fechas.map(f=>({id:f.id,tipo:f.tipo,clave:f.clave,titulo:f.titulo,personaId:f.persona_a_cargo_id,integranteId:f.integrante_id,regla:f.regla,fechaInicio:f.fecha_inicio,activa:f.activa,guionId:f.guion_id,revision:f.revision})),
 guiones:v.guiones.map(g=>({id:g.id,aparece:g.aparece_dias,pasos:g.pasos.map(p=>({id:p.id,titulo:p.titulo,diasAntes:p.dias_antes,ambitoId:p.ambito_id,minutos:p.minutos_estimados,soloColegio:p.solo_colegio}))})),
 personas:v.personas.map(p=>({id:p.id,nombre:p.nombre,hogar:p.tipo==="hogar",cumpleDia:p.cumple_dia,cumpleMes:p.cumple_mes,vaAlColegio:p.va_al_colegio})),
 integrantes:v.integrantes.map(i=>({id:i.id,nombre:i.nombre,cumpleDia:i.cumple_dia,cumpleMes:i.cumple_mes})),
 guardadas:v.guardadas.map(g=>({regla:g.regla,objetoTipo:g.objeto_tipo,objetoId:g.objeto_id,anio:g.anio,estado:g.estado,mostrarDesde:g.mostrar_desde,vecesAplazada:g.veces_aplazada}))}));
