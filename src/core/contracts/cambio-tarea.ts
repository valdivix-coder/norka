import {z} from "zod";
import {LARGO_TITULO,fechaValida,horaValida,type CambioTarea} from "../usecases/cambiar-tarea";

// 3.5 · Lo único que el navegador puede pedir al cambiar una tarea. La cuenta sale de la cookie, nunca de aquí.
const fecha=z.string().refine(fechaValida);
const hora=z.string().refine(horaValida).nullable();
const titulo=z.string().refine(s=>{const t=s.trim();return t.length>0&&[...t].length<=LARGO_TITULO;});
export const esquemaCambioTarea:z.ZodType<CambioTarea>=z.discriminatedUnion("accion",[
 z.object({accion:z.literal("hecha")}).strict(),
 z.object({accion:z.literal("posponer"),fecha,hora}).strict(),
 z.object({accion:z.literal("cambiar_plazo"),fecha:fecha.nullable(),hora}).strict(),
 z.object({accion:z.literal("editar"),titulo}).strict(),
 z.object({accion:z.literal("descartar")}).strict(),
 z.object({accion:z.literal("restaurar"),estado:z.enum(["pendiente","pospuesta"]),fecha:fecha.nullable(),hora}).strict(),
]);
export const esquemaPedidoCambio=z.object({
 tareaId:z.uuid(),revision:z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),cambio:esquemaCambioTarea,
}).strict();
