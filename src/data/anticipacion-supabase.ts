import {esUuid} from "../core/usecases/personas-reales";
import {filaAnticipacion} from "../core/contracts/anticipacion";
import {z} from "zod";
import {revisarAnticipacion,type Guardada} from "../core/usecases/anticipacion";
import {fechaFamilia} from "../core/usecases/recurrencia";
import {pasosDelPlan,textosSugerencia,type LecturaAnticipacion,type PasoPlan} from "../core/usecases/plan-anticipacion";
// Solo servidor. 5.4: leer_anticipacion, guardar_sugerencia, aceptar_plan y guardar_fecha_escolar (0036). Nunca registra nombres ni textos.
export type MotivoAnticipacion="cambio"|"datos"|"conexion";
export class ErrorAnticipacion extends Error{constructor(public readonly motivo:MotivoAnticipacion){super("ANTICIPACION_"+motivo);}}
const MOTIVOS:Record<string,MotivoAnticipacion>={SUGERENCIA_CAMBIO:"cambio",CASA_CAMBIO:"cambio",ESTADIA_CAMBIO:"cambio",SOLO_CORRESPONSABLES:"cambio",CASA_REPETIDA:"datos",SUGERENCIA_NO_DISPONIBLE:"cambio",PARA_INVALIDO:"cambio",PERSONA_INVALIDA:"cambio",FUERA_DE_FAMILIA:"cambio",FECHA_CAMBIO:"cambio",FECHA_NO_DISPONIBLE:"cambio",TAREA_CERRADA:"cambio",TAREA_NO_ENCONTRADA:"cambio",ID_EN_USO:"cambio",DATOS_INVALIDOS:"datos"};
export type ConexionAnticipacion={url:string;claveServicio:string;familiaId:string;cuentaId:string;solicitar?:typeof fetch};
export async function llamar(c:ConexionAnticipacion,funcion:string,cuerpo:Record<string,unknown>):Promise<unknown>{
 if(!esUuid(c.familiaId)||!esUuid(c.cuentaId))throw new Error("CONFIGURACION_INVALIDA");
 return pedir(c,funcion,{p_familia:c.familiaId,p_cuenta:c.cuentaId,...cuerpo});
}
async function pedir(c:Pick<ConexionAnticipacion,"url"|"claveServicio"|"solicitar">,funcion:string,cuerpo:Record<string,unknown>):Promise<unknown>{
 if(typeof window!=="undefined")throw new Error("SOLO_SERVIDOR");
 if(new URL(c.url).protocol!=="https:"||!c.claveServicio)throw new Error("CONFIGURACION_INVALIDA");
 const r=await (c.solicitar??fetch)(new URL("/rest/v1/rpc/"+funcion,c.url),{method:"POST",cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000),
  headers:{apikey:c.claveServicio,"Content-Type":"application/json"},body:JSON.stringify(cuerpo)});
 if(r.ok)return r.json();
 let mensaje:unknown;
 try{mensaje=(await r.json() as {message?:unknown}).message;}catch{/* no registrar contenido */}
 throw new ErrorAnticipacion(typeof mensaje==="string"&&Object.hasOwn(MOTIVOS,mensaje)?MOTIVOS[mensaje]:"conexion");
}
export async function leerAnticipacion(c:ConexionAnticipacion):Promise<LecturaAnticipacion>{
 const v=filaAnticipacion.safeParse(await llamar(c,"leer_anticipacion",{}));
 if(!v.success)throw new ErrorAnticipacion("conexion");
 return v.data;
}
type Servicio=Pick<ConexionAnticipacion,"url"|"claveServicio"|"solicitar">;
/** Proceso de las 06:00: guarda lo nuevo de cada familia con teléfono activo. Una familia con error no detiene a las demás. */
export async function anticiparDia(c:Servicio,ahoraMs:number):Promise<{nuevas:number;fallidas:number}>{
 const filas=z.array(z.object({familia_id:z.guid(),datos:z.unknown()})).parse(await pedir(c,"leer_anticipacion_dia",{p_ahora:new Date(ahoraMs).toISOString()}));
 let nuevas=0,fallidas=0;
 for(const f of filas)try{
  const d=filaAnticipacion.parse(f.datos);
  const hoy=fechaFamilia(ahoraMs);
  const p_filas=revisarAnticipacion(d,d.guardadas,{ahoraMs:()=>ahoraMs}).nuevas.flatMap(s=>{
   const t=textosSugerencia(s,d);
   // Un plan al que le quitaron todas las tareas no avisa: no habría nada que armar.
   return t&&(s.objetoTipo==="pregunta_fecha"||pasosDelPlan(s,d,hoy).length)?[{regla:s.regla,objeto_tipo:s.objetoTipo,objeto_id:s.objetoId,anio:s.anio,texto:t.texto,motivo:t.motivo}]:[];
  });
  if(p_filas.length)nuevas+=z.number().int().parse(await pedir(c,"guardar_sugerencias_nuevas",{p_familia:f.familia_id,p_filas}));
 }catch{fallidas++;}
 return {nuevas,fallidas};
}
type Textos={texto:string;motivo:string};
/** `antes`: las veces que se había aplazado según lo leído; si otra persona respondió mientras tanto, no se pisa. */
export const guardarSugerencia=(c:ConexionAnticipacion,g:Guardada,t:Textos,antes:number)=>llamar(c,"guardar_sugerencia",{p_regla:g.regla,p_objeto_tipo:g.objetoTipo,p_objeto_id:g.objetoId,p_anio:g.anio,
 p_texto:t.texto,p_motivo:t.motivo,p_estado:g.estado,p_mostrar_desde:g.mostrarDesde,p_veces:g.vecesAplazada,p_veces_antes:antes});
export const aceptarPlan=(c:ConexionAnticipacion,d:Textos&{regla:string;fechaClaveId:string;anio:number;responsabilidadId:string;titulo:string;personaId:string;ambitoId:string;para:string;tareas:readonly PasoPlan[]})=>
 llamar(c,"aceptar_plan",{p_regla:d.regla,p_fecha_clave:d.fechaClaveId,p_anio:d.anio,p_texto:d.texto,p_motivo:d.motivo,p_responsabilidad:d.responsabilidadId,p_titulo:d.titulo,p_persona:d.personaId,p_ambito:d.ambitoId,
  p_para:d.para,p_tareas:d.tareas.map(t=>({titulo:t.titulo,plazo_fecha:t.plazo,ambito_id:t.ambitoId,minutos_estimados:t.minutos}))});
export const guardarFechaEscolar=(c:ConexionAnticipacion,d:{fechaClaveId:string;revision:number;inicio:string;fin:string|null})=>
 llamar(c,"guardar_fecha_escolar",{p_fecha_clave:d.fechaClaveId,p_revision:d.revision,p_inicio:d.inicio,p_fin:d.fin});
