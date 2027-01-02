import {z} from "zod";
import {fechaValida} from "../usecases/cambiar-tarea";
import type {DatosAyudas} from "../usecases/ayudas";
// 5.6 y 5.7 · El navegador solo dice cuál ayuda y qué se eligió: títulos, montos y repeticiones los calcula el servidor.
const fecha=z.string().refine(fechaValida),revision=z.number().int().min(0),uno=(n:number)=>z.number().int().min(1).max(n);
const regla=z.enum(["R5","R6","R7","R8","R9","R12","R13"]);
const cual=z.strictObject({regla,objetoTipo:z.enum(["ficha_de_pago","tarea","responsabilidad","persona_a_cargo","integrante"]),objetoId:z.guid()});
export const esquemaResponderAyuda=z.discriminatedUnion("accion",[
 z.strictObject({accion:z.literal("aplazar"),cual}),z.strictObject({accion:z.literal("descartar"),cual}),
 z.strictObject({accion:z.literal("aceptar"),cual,con:z.discriminatedUnion("tipo",[
  z.strictObject({tipo:z.literal("directo")}),
  z.strictObject({tipo:z.literal("repetir"),cada:z.enum(["dia","semana","mes"]),id:z.uuid()}),
  z.strictObject({tipo:z.literal("persona"),para:z.guid(),propuestaId:z.uuid()}),
  z.strictObject({tipo:z.literal("plazo"),fecha}),
  z.strictObject({tipo:z.literal("quitar")}),
  z.strictObject({tipo:z.literal("cumple"),dia:uno(31),mes:uno(12)}),
 ])}),
]);
export type PedidoAyuda=z.infer<typeof esquemaResponderAyuda>;
export type EleccionAyuda=Extract<PedidoAyuda,{accion:"aceptar"}>["con"];
export const esquemaProxima=z.strictObject({tareaId:z.uuid(),id:z.uuid(),fecha});
export const filaSeguimiento=z.record(z.guid(),z.number().int().positive().nullable());

const nombrada={id:z.guid(),nombre:z.string(),creada:fecha,sin_cumple:z.boolean()},titulada={id:z.guid(),titulo:z.string()};
export const filaAyudas=z.object({yo:z.guid(),familia_creada:fecha,integrantes:z.array(z.object(nombrada)),personas:z.array(z.object({...nombrada,responsabilidades:z.number().int()})),
 fichas:z.array(z.object({id:z.guid(),nombre:z.string(),revision,monto_habitual:z.number().int().nullable(),responsabilidad:z.object({id:z.guid(),revision}).nullable(),
  pagos:z.array(z.object({monto:z.number().int(),fecha,plazo:fecha.nullable(),marcado_por:z.guid()}))})),
 repetidas:z.array(z.object({...titulada,veces:z.number().int(),ultima:fecha,ejecutor_id:z.guid().nullable(),persona_id:z.guid(),ambito_id:z.guid(),minutos:z.number().int().nullable()})),
 sin_titular:z.array(z.object({...titulada,revision,desde:fecha})),
 movidas:z.array(z.object({...titulada,revision,veces:z.number().int(),ejecutor_id:z.guid().nullable(),plazo_hora:z.string().nullable()})),
 guardadas:z.array(z.object({regla,objeto_id:z.guid(),anio:z.number().int().nullable(),estado:z.enum(["nueva","aceptada","aplazada","descartada"]),mostrar_desde:fecha,veces_aplazada:z.number().int()})),
}).transform((v):DatosAyudas=>({yo:v.yo,familiaCreada:v.familia_creada,
 integrantes:v.integrantes.map(({sin_cumple,...i})=>({...i,sinCumple:sin_cumple})),personas:v.personas.map(({sin_cumple,...p})=>({...p,sinCumple:sin_cumple})),
 fichas:v.fichas.map(({monto_habitual,pagos,...f})=>({...f,montoHabitual:monto_habitual,pagos:pagos.map(({marcado_por,...p})=>({...p,marcadoPor:marcado_por}))})),
 repetidas:v.repetidas.map(({ejecutor_id,persona_id,ambito_id,...t})=>({...t,ejecutorId:ejecutor_id,personaId:persona_id,ambitoId:ambito_id})),sinTitular:v.sin_titular,
 movidas:v.movidas.map(({ejecutor_id,plazo_hora,...t})=>({...t,ejecutorId:ejecutor_id,plazoHora:plazo_hora})),
 guardadas:v.guardadas.map(g=>({regla:g.regla,objetoId:g.objeto_id,anio:g.anio,estado:g.estado,mostrarDesde:g.mostrar_desde,vecesAplazada:g.veces_aplazada}))}));
