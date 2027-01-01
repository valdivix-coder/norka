"use server";
import {esquemaResponderSugerencia,type PedidoSugerencia} from "../../core/contracts/anticipacion";
import {ahoraNo,revisarAnticipacion,type Guardada} from "../../core/usecases/anticipacion";
import {armarPlan,textosSugerencia} from "../../core/usecases/plan-anticipacion";
import {esUuid} from "../../core/usecases/personas-reales";
import {fechaFamilia} from "../../core/usecases/recurrencia";
import {aceptarPlan,ErrorAnticipacion,guardarFechaEscolar,guardarSugerencia,leerAnticipacion,type ConexionAnticipacion,type MotivoAnticipacion} from "../../data/anticipacion-supabase";
import {configuracion,reloj} from "../../lib/entrada/servidor";
import {avisarAhora} from "../../lib/familia/avisar-ahora";
import {cuentaActual} from "../../lib/familia/cuenta";

/** Vuelve a calcular la sugerencia con lo que hay ahora: el navegador no decide textos, plazos ni tareas. */
async function responder(c:ConexionAnticipacion,p:PedidoSugerencia){
 const d=await leerAnticipacion(c),hoy=fechaFamilia(reloj.ahoraMs());
 const es=(x:PedidoSugerencia["cual"])=>x.regla===p.cual.regla&&x.objetoTipo===p.cual.objetoTipo&&x.objetoId===p.cual.objetoId&&x.anio===p.cual.anio;
 const s=revisarAnticipacion(d,d.guardadas,reloj).vigentes.find(x=>es(x)&&x.ocultaA!==d.yo),t=s&&textosSugerencia(s,d);
 if(!s||!t)throw new ErrorAnticipacion("cambio");
 if(p.accion==="aplazar"||p.accion==="descartar"){
  const g:Guardada=d.guardadas.find(es)??{...p.cual,estado:"nueva",mostrarDesde:hoy,vecesAplazada:0};
  await guardarSugerencia(c,p.accion==="aplazar"?ahoraNo(g,hoy):{...g,estado:"descartada"},t,g.vecesAplazada);return;
 }
 if(p.accion==="fecha"){
  const f=d.fechas.find(x=>x.id===s.objetoId);
  if(s.objetoTipo!=="pregunta_fecha"||!f||!p.inicio.startsWith(String(s.anio))||p.inicio<hoy||(f.clave==="vacaciones_de_invierno")!==(p.fin!==null)||(p.fin!==null&&p.fin<p.inicio))throw new ErrorAnticipacion("datos");
  await guardarFechaEscolar(c,{fechaClaveId:f.id,revision:f.revision,inicio:p.inicio,fin:p.fin});return;
 }
 const plan=s.objetoTipo==="fecha_clave"?armarPlan(s,d,hoy,p.pasos):null;
 if(!plan||plan.tareas.length!==new Set(p.pasos).size||p.para===s.ocultaA)throw new ErrorAnticipacion("cambio");
 await aceptarPlan(c,{...t,regla:s.regla,fechaClaveId:s.objetoId,anio:s.anio,responsabilidadId:p.responsabilidadId,personaId:plan.personaId,ambitoId:plan.ambitoId,para:p.para,tareas:plan.tareas});
 if(p.para!==d.yo)avisarAhora(c.familiaId);
}
export async function responderSugerenciaAccion(familiaId:string,cuentaEsperada:string,pedido:unknown):Promise<{ok:true}|{ok:false;motivo:MotivoAnticipacion|"sesion"}>{
 const cuentaId=await cuentaActual();
 if(!cuentaId||cuentaId!==cuentaEsperada)return {ok:false,motivo:"sesion"};
 const p=esquemaResponderSugerencia.safeParse(pedido);
 if(!esUuid(familiaId)||!p.success)return {ok:false,motivo:"datos"};
 try{const {url,claveServicio}=configuracion();await responder({url,claveServicio,familiaId,cuentaId},p.data);return {ok:true};}
 catch(e){return {ok:false,motivo:e instanceof ErrorAnticipacion?e.motivo:"conexion"};}
}
