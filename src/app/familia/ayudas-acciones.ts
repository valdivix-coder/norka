"use server";
import {esquemaProxima,esquemaResponderAyuda,type PedidoAyuda} from "../../core/contracts/ayudas";
import {aplazarAyuda,ayudaGuardada,ayudasVigentes,mensualDesde,montoNuevo,recurrenciaDe} from "../../core/usecases/ayudas";
import {esUuid} from "../../core/usecases/personas-reales";
import {fechaFamilia} from "../../core/usecases/recurrencia";
import {ErrorAnticipacion,type ConexionAnticipacion,type MotivoAnticipacion} from "../../data/anticipacion-supabase";
import {completarCumpleanos,crearProxima,guardarAyuda,leerAyudas} from "../../data/ayudas-supabase";
import {configuracion,reloj} from "../../lib/entrada/servidor";
import {cuentaActual} from "../../lib/familia/cuenta";
import {editarFamiliaAccion} from "./gestion-acciones";
import {guardarFichaAccion} from "./pagos-acciones";
import {proponerObjetoAccion} from "./propuestas-acciones";
import {cambiarTareaAccion} from "./tareas-acciones";

type Resultado={ok:true}|{ok:false;motivo:MotivoAnticipacion|"sesion"}|{ok:false;motivo:"pausa";desde:string};
const SIN_RED=new Set(["CONEXION","NO_GUARDADO","conexion","respuesta"]);
class EnPausa extends Error{constructor(public readonly desde:string){super("EN_PAUSA");}}
/** Cada paso usa la misma acción que su pantalla: mismas reglas, permisos y avisos. */
function exigir(r:{ok:true}|{ok:false;motivo:string;desde?:string}){
 if(r.ok)return;
 if(r.motivo==="PROPUESTA_EN_PAUSA"&&r.desde)throw new EnPausa(r.desde);
 throw new ErrorAnticipacion(SIN_RED.has(r.motivo)?"conexion":"cambio");
}
/** Vuelve a calcular la ayuda con lo que hay ahora: el navegador no decide títulos, montos ni repeticiones. */
async function responder(c:ConexionAnticipacion,p:PedidoAyuda){
 const {familiaId,cuentaId}=c,d=await leerAyudas(c),hoy=fechaFamilia(reloj.ahoraMs()),{regla,objetoTipo,objetoId}=p.cual;
 const a=ayudasVigentes(d,hoy).find(x=>x.regla===regla&&x.objetoTipo===objetoTipo&&x.objetoId===objetoId),cambio=new ErrorAnticipacion("cambio");
 if(!a)throw cambio;
 const antes=ayudaGuardada(d,a)?.vecesAplazada??0;
 if(p.accion!=="aceptar"){await guardarAyuda(c,a,p.accion==="aplazar"?aplazarAyuda(antes,hoy):{estado:"descartada",mostrarDesde:hoy,veces:antes},antes);return;}
 const con=p.con,responsabilidad=(id:string,revision:number,datos:object)=>editarFamiliaAccion(familiaId,cuentaId,{tipo:"responsabilidad",id,revision,datos});
 const proponer=(objeto:"tarea"|"responsabilidad",x:{id:string;revision:number},y:{para:string;propuestaId:string})=>proponerObjetoAccion(familiaId,cuentaId,{objeto,objetoId:x.id,revision:x.revision,paraId:y.para,propuestaId:y.propuestaId});
 const ficha=d.fichas.find(x=>x.id===objetoId);
 if(regla==="R5"&&con.tipo==="directo"&&ficha?.responsabilidad){
  exigir(await responsabilidad(ficha.responsabilidad.id,ficha.responsabilidad.revision,{recurrencia:mensualDesde(ficha.pagos[0]),seguimiento_meses:null}));return;
 }
 if(regla==="R9"&&con.tipo==="directo"&&ficha){
  exigir(await guardarFichaAccion(familiaId,cuentaId,{fichaId:ficha.id,revision:ficha.revision,datos:{monto_habitual:montoNuevo(ficha)}}));return;
 }
 if(regla==="R6"&&con.tipo==="repetir"){
  const t=d.repetidas.find(x=>x.id===objetoId)!;
  exigir(await responsabilidad(con.id,-1,{titulo:t.titulo,persona_a_cargo_id:t.personaId,ambito_id:t.ambitoId,minutos_estimados:t.minutos,titular_id:d.yo,recurrencia:recurrenciaDe(con.cada,t.ultima,hoy)}));return;
 }
 if(regla==="R7"&&con.tipo==="persona"){
  const r=d.sinTitular.find(x=>x.id===objetoId)!;
  exigir(con.para===d.yo?await responsabilidad(r.id,r.revision,{titular_id:d.yo}):await proponer("responsabilidad",r,con));return;
 }
 if(regla==="R8"){
  const t=d.movidas.find(x=>x.id===objetoId)!,cambiar=(cambio:object)=>cambiarTareaAccion(familiaId,cuentaId,{tareaId:t.id,revision:t.revision,cambio});
  if(con.tipo==="persona"&&con.para!==d.yo)exigir(await proponer("tarea",t,con));
  else if(con.tipo==="plazo"&&con.fecha>=hoy)exigir(await cambiar({accion:"cambiar_plazo",fecha:con.fecha,hora:t.plazoHora}));
  else if(con.tipo==="quitar"){exigir(await cambiar({accion:"descartar"}));return;}
  else throw new ErrorAnticipacion("datos");
  // La tarea sigue abierta y ya se decidió qué hacer: no se vuelve a preguntar. Si esto falla, lo elegido ya quedó guardado.
  await guardarAyuda(c,a,{estado:"aceptada",mostrarDesde:hoy,veces:antes},antes).catch(()=>undefined);return;
 }
 if(regla==="R13"&&con.tipo==="cumple"){await completarCumpleanos(c,a,con.dia,con.mes);return;}
 throw new ErrorAnticipacion("datos");
}
async function conexion(familiaId:string,cuentaEsperada:string):Promise<ConexionAnticipacion|null>{
 const cuentaId=await cuentaActual();
 if(!cuentaId||cuentaId!==cuentaEsperada)return null;
 const {url,claveServicio}=configuracion();
 return {url,claveServicio,familiaId,cuentaId};
}
export async function responderAyudaAccion(familiaId:string,cuentaEsperada:string,pedido:unknown):Promise<Resultado>{
 const p=esquemaResponderAyuda.safeParse(pedido);
 if(!esUuid(familiaId)||!p.success)return {ok:false,motivo:"datos"};
 try{
  const c=await conexion(familiaId,cuentaEsperada);
  if(!c)return {ok:false,motivo:"sesion"};
  await responder(c,p.data);return {ok:true};
 }catch(e){return e instanceof EnPausa?{ok:false,motivo:"pausa",desde:e.desde}:{ok:false,motivo:e instanceof ErrorAnticipacion?e.motivo:"conexion"};}
}
/** 5.6 · La próxima de una tarea que se acaba de cerrar. */
export async function crearProximaAccion(familiaId:string,cuentaEsperada:string,pedido:unknown):Promise<{ok:true}|{ok:false;motivo:MotivoAnticipacion|"sesion"}>{
 const p=esquemaProxima.safeParse(pedido);
 if(!esUuid(familiaId)||!p.success)return {ok:false,motivo:"datos"};
 try{
  const c=await conexion(familiaId,cuentaEsperada);
  if(!c)return {ok:false,motivo:"sesion"};
  await crearProxima(c,p.data);return {ok:true};
 }catch(e){return {ok:false,motivo:e instanceof ErrorAnticipacion?e.motivo:"conexion"};}
}
