import {z} from "zod";
import {fechaValida} from "../usecases/cambiar-tarea";
import type {LecturaFechas} from "../usecases/fechas-familia";
import {filaAnticipacion} from "./anticipacion";
// 5.5 · Lo que la pantalla «Fechas clave» puede pedir y lo que lee.
const fecha=z.string().refine(fechaValida),revision=z.number().int().min(0);
/** La tarea más temprana deja siete días para avisar dentro del máximo de 180. */
export const MAXIMO_DIAS_ANTES=173,MAXIMO_PASOS=30;
export const esquemaCambioFecha=z.discriminatedUnion("accion",[
 z.strictObject({accion:z.literal("activar"),id:z.guid(),activa:z.boolean()}),
 z.strictObject({accion:z.literal("propia"),id:z.guid(),revision:revision.nullable(),titulo:z.string().trim().min(1).max(80),fecha,seRepite:z.boolean(),como:z.guid().nullable()}),
 z.strictObject({accion:z.literal("quitar"),id:z.guid()}),
 z.strictObject({accion:z.literal("escolar"),id:z.guid(),revision,inicio:fecha,fin:fecha.nullable()}),
 z.strictObject({accion:z.literal("plan"),planId:z.guid(),revision,
  pasos:z.array(z.strictObject({id:z.guid().nullable(),titulo:z.string().trim().min(1).max(200),diasAntes:z.number().int().min(0).max(MAXIMO_DIAS_ANTES),ambitoId:z.guid()})).max(MAXIMO_PASOS)}),
]);
export type CambioFecha=z.infer<typeof esquemaCambioFecha>;
export const filaFechas=z.object({anticipacion:filaAnticipacion,guiones:z.array(z.object({id:z.guid(),nombre:z.string(),revision})),
 finales:z.array(z.object({id:z.guid(),fecha_fin:fecha}).transform(f=>({id:f.id,fin:f.fecha_fin}))),
 ambitos:z.array(z.object({id:z.guid(),nombre:z.string(),archivado:z.boolean()}))}).transform((v):LecturaFechas=>v);
