import {z} from "zod";
import {esUuid} from "../core/usecases/personas-reales";

// 4.5 · Solo servidor. Lee lo mínimo para calcular el reparto: sin teléfonos, enlaces, fichas de pago ni montos.
type Lectura={url:string;claveServicio:string;familiaId:string;solicitar?:typeof fetch};
const uuid=z.guid(),revision=z.union([z.number().int().nonnegative().safe(),z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().nonnegative().safe())]);
const minutos=z.number().int().nonnegative().nullable(),momento=z.string().refine(v=>!Number.isNaN(Date.parse(v)));
const tareaCerrada=z.object({id:uuid,familia_id:uuid,estado:z.literal("hecha"),minutos_estimados:minutos,cerrada_por:uuid.nullable(),cerrada_en:momento,
 responsabilidad_id:uuid.nullable(),ambito_id:uuid.nullable(),persona_a_cargo_id:uuid.nullable()});
const responsabilidad=z.object({id:uuid,familia_id:uuid,titulo:z.string(),estado:z.enum(["activa","pausada","archivada"]),titular_id:uuid.nullable(),
 persona_a_cargo_id:uuid,ambito_id:uuid,revision});
const propuesta=z.object({id:uuid,familia_id:uuid,de_id:uuid,para_id:uuid,responsabilidad_id:uuid,estado:z.enum(["enviada","declinada"]),creado_en:momento});
export type TareaCerrada=z.infer<typeof tareaCerrada>;
export type ResponsabilidadEquilibrio=z.infer<typeof responsabilidad>;
export type PropuestaEquilibrio=z.infer<typeof propuesta>;

/** Supabase entrega como máximo 1000 filas: si llegan todas, puede faltar alguna y no se muestra un reparto incompleto. */
export const LIMITE_EQUILIBRIO=1000;
async function leer<T extends {familia_id:string}>({url,claveServicio,familiaId,solicitar=fetch}:Lectura,tabla:string,esquema:z.ZodType<T>,filtros:Record<string,string>):Promise<T[]>{
 if(typeof window!=="undefined")throw new Error("SOLO_SERVIDOR");
 if(new URL(url).protocol!=="https:"||!claveServicio||!esUuid(familiaId))throw new Error("CONFIGURACION_INVALIDA");
 const d=new URL("/rest/v1/"+tabla,url);
 d.search=new URLSearchParams({familia_id:"eq."+familiaId,...filtros,select:Object.keys((esquema as unknown as z.ZodObject).shape).join(),limit:String(LIMITE_EQUILIBRIO)}).toString();
 const r=await solicitar(d,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000),headers:{apikey:claveServicio}});
 if(!r.ok)throw new Error("EQUILIBRIO_NO_DISPONIBLE");
 const filas:unknown=await r.json();
 if(!Array.isArray(filas))throw new Error("RESPUESTA_INVALIDA");
 if(filas.length>=LIMITE_EQUILIBRIO)throw new Error("EQUILIBRIO_INCOMPLETO");
 return filas.map(f=>{const v=esquema.parse(f);if(v.familia_id!==familiaId)throw new Error("FUERA_DE_FAMILIA");return v;});
}
/** Tareas hechas desde el día `desde`. La medianoche UTC es anterior a la de Chile: el núcleo descarta lo que sobra. */
export function leerTareasCerradas(l:Lectura&{desde:string}):Promise<TareaCerrada[]>{
 if(!/^\d{4}-\d{2}-\d{2}$/.test(l.desde))throw new Error("CONFIGURACION_INVALIDA");
 return leer(l,"tareas",tareaCerrada,{estado:"eq.hecha",por_revisar:"is.false",cerrada_en:`gte.${l.desde}T00:00:00Z`,order:"cerrada_en.desc,id.asc"});
}
export const leerResponsabilidadesEquilibrio=(l:Lectura)=>leer(l,"responsabilidades",responsabilidad,{order:"titulo.asc,id.asc"});
/** Propuestas de titular en espera o declinadas, para no volver a pedir lo mismo. */
export const leerPropuestasDeTitular=(l:Lectura)=>leer(l,"propuestas",propuesta,{tipo:"neq.tarea",estado:"in.(enviada,declinada)",order:"creado_en.desc,id.asc"});
