import {esUuid} from "../core/usecases/personas-reales";
import type {EstadoTarea} from "../core/usecases/avance";
import {fechaValida,motivoInvalido,type CambioTarea,type TareaHoy} from "../core/usecases/cambiar-tarea";
import {revisionTarea} from "./avance-supabase";
// Solo servidor. 3.5: llama a public.cambiar_tarea (0015), que comprueba integrante, revisión y plazo obligatorio.

export type MotivoCambio="conflicto"|"plazo_obligatorio"|"cerrada"|"no_encontrada"|"datos"|"conexion"|"respuesta";
export class ErrorCambioTarea extends Error {
 constructor(public readonly motivo:MotivoCambio){super("CAMBIO_"+motivo);}
}
const MOTIVOS:Record<string,MotivoCambio>={
 CONFLICTO_REVISION:"conflicto",PLAZO_OBLIGATORIO:"plazo_obligatorio",TAREA_CERRADA:"cerrada",
 TAREA_NO_ENCONTRADA:"no_encontrada",FUERA_DE_FAMILIA:"no_encontrada",TAREA_POR_REVISAR:"cerrada",DATOS_INVALIDOS:"datos",
};
const estados=new Set<EstadoTarea>(["pendiente","hecha","pospuesta","descartada"]);
const uuidONulo=(v:unknown)=>v===null||(typeof v==="string"&&esUuid(v));
const hora=(h:unknown)=>h===null?null:typeof h==="string"&&/^\d{2}:\d{2}(:\d{2})?$/.test(h)?h.slice(0,5):undefined;

export async function cambiarTarea({url,claveServicio,familiaId,cuentaId,solicitar=fetch}:{
 url:string;claveServicio:string;familiaId:string;cuentaId:string;solicitar?:typeof fetch;
},dato:{tareaId:string;revision:number;cambio:CambioTarea}):Promise<TareaHoy>{
 if(typeof window!=="undefined")throw new Error("SOLO_SERVIDOR");
 if(new URL(url).protocol!=="https:"||!claveServicio||!esUuid(familiaId)||!esUuid(cuentaId))throw new Error("CONFIGURACION_INVALIDA");
 const c=dato.cambio;
 if(!esUuid(dato.tareaId)||!Number.isSafeInteger(dato.revision)||dato.revision<0
  ||motivoInvalido({estado:c.accion==="restaurar"?"hecha":"pendiente",por_revisar:false},c))throw new ErrorCambioTarea("datos");
 const r=await solicitar(new URL("/rest/v1/rpc/cambiar_tarea",url),{method:"POST",cache:"no-store",redirect:"error",
  signal:AbortSignal.timeout(10000),headers:{apikey:claveServicio,"Content-Type":"application/json"},
  body:JSON.stringify({p_familia:familiaId,p_cuenta:cuentaId,p_tarea:dato.tareaId,p_revision:dato.revision,p_accion:c.accion,
   p_fecha:"fecha" in c?c.fecha:null,p_hora:"hora" in c?c.hora:null,p_titulo:c.accion==="editar"?c.titulo.trim():null,
   p_estado:c.accion==="restaurar"?c.estado:null})});
 if(!r.ok){
  let mensaje:unknown;
  try{mensaje=(await r.json() as {message?:unknown}).message;}catch{/* no registrar contenido */}
  throw new ErrorCambioTarea(typeof mensaje==="string"&&Object.hasOwn(MOTIVOS,mensaje)?MOTIVOS[mensaje]:"conexion");
 }
 const v=await r.json() as Record<string,unknown>;
 let revision:number;
 try{revision=revisionTarea(v.revision);}catch{throw new ErrorCambioTarea("respuesta");}
 const plazoHora=hora(v.plazo_hora);
 if(v.familia_id!==familiaId||v.id!==dato.tareaId||revision!==dato.revision+1||typeof v.titulo!=="string"
  ||!estados.has(v.estado as EstadoTarea)||!(v.plazo_fecha===null||fechaValida(v.plazo_fecha))||plazoHora===undefined
  ||v.por_revisar!==false||!uuidONulo(v.persona_a_cargo_id)||!uuidONulo(v.ambito_id)||!uuidONulo(v.ejecutor_id))
  throw new ErrorCambioTarea("respuesta");
 const t:TareaHoy={id:v.id,titulo:v.titulo,estado:v.estado as EstadoTarea,plazo_fecha:v.plazo_fecha as string|null,plazo_hora:plazoHora,
  por_revisar:false,persona_a_cargo_id:v.persona_a_cargo_id as string|null,ambito_id:v.ambito_id as string|null,
  ejecutor_id:v.ejecutor_id as string|null,revision};
 // El resultado debe ser el cambio pedido; si no, no se muestra como guardado.
 const esperado:Partial<Record<CambioTarea["accion"],boolean>>={
  hecha:t.estado==="hecha",descartar:t.estado==="descartada",
  posponer:t.estado==="pospuesta"&&c.accion==="posponer"&&t.plazo_fecha===c.fecha,
  cambiar_plazo:c.accion==="cambiar_plazo"&&t.plazo_fecha===c.fecha,
  editar:c.accion==="editar"&&t.titulo===c.titulo.trim(),
  restaurar:c.accion==="restaurar"&&t.estado===c.estado&&t.plazo_fecha===c.fecha,
 };
 if(!esperado[c.accion])throw new ErrorCambioTarea("respuesta");
 return t;
}
