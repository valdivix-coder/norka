import {revisarAnticipacion,type Sugerencia} from "@/core/usecases/anticipacion";
import {pasosDelPlan,textosSugerencia,type PasoPlan} from "@/core/usecases/plan-anticipacion";
import {fechaFamilia} from "@/core/usecases/recurrencia";
import {leerAnticipacion} from "@/data/anticipacion-supabase";
import {configuracion,reloj} from "@/lib/entrada/servidor";
import {titularSugeridoDeFamilia} from "./titular-sugerido";

// 5.4 · «Se viene» en Hoy. Se calcula al abrir, sin escribir nada: la fila se guarda cuando alguien responde.
export type SugerenciaEnPantalla=Pick<Sugerencia,"regla"|"objetoTipo"|"objetoId"|"anio">&{titulo:string;texto:string;
 pasos:Pick<PasoPlan,"id"|"titulo"|"plazo">[];
 /** Solo las vacaciones de invierno preguntan también el último día. */
 conFin:boolean;
 /** Quienes pueden llevar el plan: nunca quien cumple años. */
 integrantes:{id:string;nombre:string}[];titular:string};
export type SeVieneEnPantalla={hoy:string;cuentaId:string;yo:string;sugerencias:SugerenciaEnPantalla[]};

export async function seVieneDeFamilia(familiaId:string,cuentaId:string):Promise<SeVieneEnPantalla>{
 const {url,claveServicio}=configuracion(),d=await leerAnticipacion({url,claveServicio,familiaId,cuentaId});
 const hoy=fechaFamilia(reloj.ahoraMs()),suyas=revisarAnticipacion(d,d.guardadas,reloj).vigentes.filter(s=>s.ocultaA!==d.yo);
 const sugerido=suyas.some(s=>s.objetoTipo==="fecha_clave")?await titularSugeridoDeFamilia(cuentaId,familiaId):null;
 return {hoy,cuentaId,yo:d.yo,sugerencias:suyas.flatMap(s=>{
  const t=textosSugerencia(s,d),f=d.fechas.find(x=>x.id===s.objetoId),pasos=pasosDelPlan(s,d,hoy);
  if(!t||(s.objetoTipo==="fecha_clave"&&!pasos.length))return [];
  const integrantes=d.integrantes.filter(i=>i.id!==s.ocultaA).map(({id,nombre})=>({id,nombre}));
  return [{regla:s.regla,objetoTipo:s.objetoTipo,objetoId:s.objetoId,anio:s.anio,titulo:t.titulo,texto:t.texto,pasos:pasos.map(({id,titulo,plazo})=>({id,titulo,plazo})),
   conFin:f?.clave==="vacaciones_de_invierno",integrantes,titular:integrantes.find(i=>i.id===sugerido)?.id??d.yo}];
 })};
}
