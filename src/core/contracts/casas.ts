import {z} from "zod";
import {fechaValida} from "../usecases/cambiar-tarea";
import {LARGO_CASA,MAXIMO_CASAS,MOTIVOS_NOCHE,lunesDe,type LecturaCasas} from "../usecases/casas";
// 5.9 · Lo que se puede pedir y lo que devuelve la base (0042). Estricto: un campo de más, como un total, se rechaza.
const fecha=z.string().refine(fechaValida),revision=z.number().int().min(0),id=z.guid(),motivo=z.enum(MOTIVOS_NOCHE).nullable();
const lunes=fecha.refine(f=>lunesDe(f)===f),noches=z.array(id).refine(n=>[0,7,14].includes(n.length));
export const esquemaCambioCasa=z.discriminatedUnion("accion",[
 z.strictObject({accion:z.literal("casa"),id,revision:revision.nullable(),nombre:z.string().trim().min(1).max(LARGO_CASA)}),
 z.strictObject({accion:z.literal("quitar_casa"),id}),
 z.strictObject({accion:z.literal("vive"),integranteId:id,casaId:id.nullable()}),
 z.strictObject({accion:z.literal("estadia"),personaId:id,revision:revision.nullable(),inicio:lunes,noches}),
 z.strictObject({accion:z.literal("noches"),id,personaId:id,desde:fecha,hasta:fecha,casaId:id,motivo}).refine(x=>x.desde<=x.hasta),
 z.strictObject({accion:z.literal("quitar_noches"),id}),
]);
export type CambioCasa=z.infer<typeof esquemaCambioCasa>;
export const filaCasas=z.strictObject({yo:id,puede_cambiar:z.boolean(),casas:z.array(z.strictObject({id,nombre:z.string().min(1),orden:z.number().int().min(1).max(MAXIMO_CASAS),revision})).max(MAXIMO_CASAS),
 integrantes:z.array(z.strictObject({id,nombre:z.string(),casa_id:id.nullable()})),personas:z.array(z.strictObject({id,nombre:z.string(),tipo:z.string(),color:z.string().nullable()})),
 estadias:z.array(z.strictObject({persona_id:id,inicio:lunes,noches,revision})),
 cambios:z.array(z.strictObject({id,persona_id:id,desde:fecha,hasta:fecha,casa_id:id,motivo})),
}).transform((v):LecturaCasas=>({yo:v.yo,puede:v.puede_cambiar,casas:v.casas,integrantes:v.integrantes.map(i=>({id:i.id,nombre:i.nombre,casaId:i.casa_id})),personas:v.personas.map(({id,nombre,tipo})=>({id,nombre,tipo})),
 estadias:v.estadias.map(e=>({personaId:e.persona_id,inicio:e.inicio,noches:e.noches,revision:e.revision})),
 cambios:v.cambios.map(c=>({id:c.id,personaId:c.persona_id,desde:c.desde,hasta:c.hasta,casaId:c.casa_id,motivo:c.motivo}))}));
