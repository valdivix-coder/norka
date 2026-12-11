// L-4: forma de una evaluación del laboratorio que llega desde el navegador.
import {z} from "zod";
const texto=(max:number)=>z.string().max(max);
const opcional=texto(200).nullable();
const fila=z.object({
 id:z.string().max(5),tipo:z.enum(["tarea","responsabilidad","propuesta","nota"]),titulo:texto(300),
 persona:opcional,quien:opcional,ambito:opcional,cuando:opcional,recurrencia:opcional,
 porRevisar:z.boolean(),esPago:z.boolean(),monto:opcional,
});
export const evaluacionLaboratorio=z.object({
 ensayoId:z.uuid().optional(),familiaId:z.uuid(),texto:z.string().trim().min(1).max(600),modelo:z.string().max(60).nullable(),
 propuesta:z.array(fila).min(1).max(30),final:z.array(fila).min(1).max(30),
 estados:z.record(z.string(),z.enum(["confirmada","descartada"])),
 veredicto:z.enum(["bien","en_parte","no"]),falto:z.string().max(500),
 medicion:z.object({version:z.string().min(1).max(10),interpretacionMs:z.number().int().min(0).max(600000),revisionMs:z.number().int().min(0).max(86400000),interaccionesRevision:z.number().int().min(0).max(10000).optional(),intentosEnvio:z.number().int().min(1).max(10000).optional(),confirmacionesRevision:z.number().int().min(0).max(10000).optional(),clicsHastaCerrarRevision:z.number().int().min(1).max(10000).optional(),grave:z.enum(["si","no","indeterminado"]),faltoAccion:z.enum(["si","no"]).optional(),origen:z.enum(["comprension","presentacion","entrada","indeterminado"])}).optional(),
});
export type EvaluacionLaboratorio=z.infer<typeof evaluacionLaboratorio>;

