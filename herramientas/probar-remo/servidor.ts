// Servidor en memoria para probar remo con una familia inventada. No usa red ni guarda nada.
// Repite las reglas de la base (0026, 0029, 0032 y 0033) y calcula con el mismo núcleo que la app.
import type {Ambito,PersonaACargo} from "@/core/domain/familia";
import {esquemaProponerAcuerdo,esquemaResponderAcuerdo} from "@/core/contracts/acuerdo";
import {esquemaPedidoCambio} from "@/core/contracts/cambio-tarea";
import {esquemaActivarPlantilla} from "@/core/contracts/plantilla";
import {esquemaPropuestaObjeto} from "@/core/contracts/propuesta-objeto";
import {esquemaAccionAvisos,esquemaResponderPropuesta} from "@/core/contracts/propuestas";
import {mismoAcuerdo,type Parte} from "@/core/usecases/acuerdo";
import {periodoSemana} from "@/core/usecases/avance";
import {planificarEnvios,type PendienteTelefono} from "@/core/usecases/avisos-telefono";
import {abierta,aplicarCambio,motivoInvalido,type TareaHoy} from "@/core/usecases/cambiar-tarea";
import {calcularCarga,titularQueAcerca} from "@/core/usecases/carga";
import {rellenoPersona} from "@/core/usecases/color-persona";
import {DIAS_SIN_SUGERIR,calcularEquilibrio,sugerirTraspaso} from "@/core/usecases/equilibrio";
import {ErrorPlantilla,ofrecerPlantillas,prepararActivacion} from "@/core/usecases/plantillas";
import type {Bandeja,EstadoPropuesta,TipoPropuesta} from "@/core/usecases/propuestas";
import {fechaFamilia,sumarDias} from "@/core/usecases/recurrencia";
import {armarEquilibrio} from "@/lib/familia/equilibrio-presentacion";
import {ambitoEnHoy,personaEnHoy} from "@/lib/familia/hoy-presentacion";
import {avisosTelefono} from "@/mensajes/es-CL";

export type Quien="ana"|"pablo";
export type Escena="base"|"responder"|"declinar"|"recordatorio";
export type Notificacion={para:Quien;titulo:string;cuerpo:string;ruta:string};
const uid=(n:number)=>`00000000-0000-4000-8000-${n.toString(16).padStart(12,"0")}`;
export const FAMILIA=uid(1),BASE="/familia/"+FAMILIA;
const PERSONAS=[{quien:"ana",id:uid(48),cuenta:uid(16),nombre:"Ana",rol:"mamá",color:"persona-7"},{quien:"pablo",id:uid(49),cuenta:uid(17),nombre:"Pablo",rol:"papá",color:"persona-4"}] as const;
const [ANA,PABLO]=PERSONAS.map(p=>p.id);
const HOGAR=uid(80),EMILIA=uid(81);
export const RESPONSABILIDAD={supermercado:uid(112),control:uid(114)};

type Tarea=TareaHoy&{responsabilidad_id:string|null;ocurrencia:string|null;minutos:number|null;cerrada_por:string|null;cerrada_en:string|null};
type Responsabilidad={id:string;familia_id:string;titulo:string;estado:"activa"|"pausada"|"archivada";titular_id:string|null;persona_a_cargo_id:string;ambito_id:string;revision:number;plantilla:string|null;minutos:number};
type Propuesta={id:string;de:string;para:string;tipo:TipoPropuesta;objeto:string;estado:EstadoPropuesta;revision:number;creada:string;respondida:string|null;fecha:string|null;nota:string|null;plazoAlResponder:string|null};
type AvisoGuardado={id:string;para:string;de:string|null;tipo:string;propuesta:string|null;tarea:string|null;plazo:string|null;creado:string;leido:boolean;archivado:boolean};

export function crearServidor(escena:Escena,notificar:(n:Notificacion)=>void){
 const hoy=()=>fechaFamilia(Date.now()),ahora=()=>new Date().toISOString();
 let siguiente=4096;const nuevoId=()=>uid(siguiente++);
 const cuota=new Map<string,number>([[ANA,50],[PABLO,50]]);
 const personas:PersonaACargo[]=[
  {id:EMILIA,familia_id:FAMILIA,tipo:"hija_hijo",nombre:"Emilia",cumple_dia:null,cumple_mes:null,anio_nacimiento:null,va_al_colegio:true,color:"persona-5",icono:"persona",archivada_en:null,revision:0},
  {id:HOGAR,familia_id:FAMILIA,tipo:"hogar",nombre:"El hogar",cumple_dia:null,cumple_mes:null,anio_nacimiento:null,va_al_colegio:false,color:"ambito-hogar",icono:"puerta",archivada_en:null,revision:0}];
 const ambitos:Ambito[]=([["Salud","ambito-salud","cruz",true],["Colegio","ambito-colegio","birrete",true],["Pagos y finanzas","ambito-pagos","tarjeta",true],["Crianza diaria","ambito-crianza","corazon",false],
  ["Hogar","ambito-hogar","puerta",false],["Mascotas","ambito-mascotas","huella",false],["Trámites","ambito-tramites","documento",true],["Compras","ambito-compras","bolsa",false]] as const)
  .map(([nombre,color,icono,exige_plazo],i)=>({id:uid(96+i),familia_id:FAMILIA,nombre,color,icono,orden:i+1,exige_plazo,revision:0}));
 const ambito=(nombre:string)=>ambitos.find(a=>a.nombre===nombre)!.id;
 const resp=(id:string,titulo:string,persona:string,area:string,titular:string|null,plantilla:string|null,minutos:number):Responsabilidad=>
  ({id,familia_id:FAMILIA,titulo,estado:"activa",titular_id:titular,persona_a_cargo_id:persona,ambito_id:ambito(area),revision:0,plantilla,minutos});
 const responsabilidades=[
  resp(RESPONSABILIDAD.supermercado,"Supermercado",HOGAR,"Compras",ANA,"compras.supermercado",60),
  resp(uid(113),"Basura",HOGAR,"Hogar",PABLO,"hogar.basura",15),
  resp(RESPONSABILIDAD.control,"Control sano",EMILIA,"Salud",null,"salud.control-sano",60),
  resp(uid(115),"Regar plantas",HOGAR,"Hogar",null,"hogar.regar-plantas",5),
  resp(uid(116),"Traslados a actividades",EMILIA,"Crianza diaria",ANA,"crianza.traslados-actividades",45)];
 const tareas:Tarea[]=[];
 const tarea=(titulo:string,quien:string,persona:string,area:string,plazo:string,extra:Partial<Tarea>={})=>{
  const t:Tarea={id:nuevoId(),titulo,estado:"pendiente",plazo_fecha:plazo,plazo_hora:null,por_revisar:false,persona_a_cargo_id:persona,ambito_id:ambito(area),ejecutor_id:quien,revision:0,
   responsabilidad_id:null,ocurrencia:null,minutos:null,cerrada_por:null,cerrada_en:null,...extra};
  tareas.push(t);return t;
 };
 // Cuatro semanas de tareas hechas: Ana 69 %, Pablo 31 %. Acordado: 50 / 50.
 for(const semanas of [0,1,2,3]){
  const f=sumarDias(hoy(),-1-7*semanas),hecha=(quien:string,minutos:number,r:string|null=null)=>({estado:"hecha" as const,minutos,cerrada_por:quien,cerrada_en:f+"T15:00:00Z",responsabilidad_id:r});
  tarea("Supermercado",ANA,HOGAR,"Compras",f,hecha(ANA,60,RESPONSABILIDAD.supermercado));
  tarea("Llevar a Emilia a natación",ANA,EMILIA,"Crianza diaria",f,hecha(ANA,45,uid(116)));
  tarea("Cocinar para la semana",ANA,HOGAR,"Hogar",f,hecha(ANA,80));
  tarea("Basura",PABLO,HOGAR,"Hogar",f,hecha(PABLO,15,uid(113)));
  tarea("Lavado de ropa",PABLO,HOGAR,"Hogar",f,hecha(PABLO,45));
  tarea("Baño y cuento de Emilia",PABLO,EMILIA,"Crianza diaria",f,hecha(PABLO,35));
 }
 tarea("Comprar fruta",ANA,HOGAR,"Compras",hoy(),{plazo_hora:"18:00"});
 tarea("Sacar el reciclaje",PABLO,HOGAR,"Hogar",hoy(),{plazo_hora:"20:00"});
 tarea("Supermercado",ANA,HOGAR,"Compras",sumarDias(hoy(),2),{responsabilidad_id:RESPONSABILIDAD.supermercado,ocurrencia:sumarDias(hoy(),2),minutos:60});
 const propuestas:Propuesta[]=[],avisos:AvisoGuardado[]=[];
 let acuerdo:{id:string;de:string;partes:Parte[];aceptaron:string[]}|null=null,repartosDeclinados:{de:string;partes:Parte[];cuando:string}[]=[];

 const integrante=(id:string|null)=>PERSONAS.find(p=>p.id===id);
 const deQuien=(quien:Quien)=>PERSONAS.find(p=>p.quien===quien)!;
 const objetoDe=(p:Propuesta)=>p.tipo==="tarea"?tareas.find(t=>t.id===p.objeto)!:responsabilidades.find(r=>r.id===p.objeto)!;
 function avisar(para:string,de:string|null,tipo:string,propuesta:Propuesta|null=null,callado=false){
  const a:AvisoGuardado={id:nuevoId(),para,de,tipo,propuesta:propuesta?.id??null,tarea:null,plazo:null,creado:ahora(),leido:false,archivado:false};
  avisos.push(a);
  if(callado)return;
  // El texto sale de la misma función que arma los avisos reales al teléfono.
  const pendiente:PendienteTelefono={clave:"aviso:"+a.id,tipo:tipo as PendienteTelefono["tipo"],desde:a.creado,nombre:integrante(de)?.nombre??null,titulo:propuesta?objetoDe(propuesta).titulo:null,
   estado:propuesta?.estado??null,plazoFecha:null,plazoHora:null,tareaId:null};
  for(const e of planificarEnvios({familiaId:FAMILIA,integranteId:para,desde:a.creado,enviadosHoy:0,programadosHechos:[],dia:{total:0,primera:null},semana:{mias:0,familia:0},pendientes:[pendiente],
   ajustes:{propuestas:"telefono",recordatorios:"telefono",tuDia:"apagado",tuSemana:"apagado",horaTuDia:"07:30",horaTuSemana:"19:00",silencioDesde:"00:00",silencioHasta:"00:00",maximo:20}},Date.now(),avisosTelefono))
   notificar({para:integrante(para)!.quien,titulo:e.titulo,cuerpo:e.cuerpo,ruta:e.ruta});
 }
 function crearPropuesta(id:string,de:string,para:string,tipo:TipoPropuesta,objeto:string,callado=false){
  const p:Propuesta={id,de,para,tipo,objeto,estado:"enviada",revision:0,creada:ahora(),respondida:null,fecha:null,nota:null,plazoAlResponder:null};
  propuestas.push(p);avisar(para,de,"propuesta",p,callado);return p;
 }

 // ---- lo que ya pasó antes de empezar cada prueba ----
 if(escena==="responder"){
  const t=tarea("Comprar el regalo de Emilia",ANA,EMILIA,"Compras",sumarDias(hoy(),1));
  crearPropuesta(nuevoId(),ANA,PABLO,"cambio_titular",RESPONSABILIDAD.control,true);crearPropuesta(nuevoId(),ANA,PABLO,"tarea",t.id,true);
 }
 if(escena==="declinar")crearPropuesta(nuevoId(),ANA,PABLO,"cambio_titular",RESPONSABILIDAD.control,true);
 if(escena==="recordatorio"){
  const vencio=sumarDias(hoy(),-2),t=tarea("Renovar cédula de identidad",ANA,EMILIA,"Trámites",vencio);
  avisos.push({id:nuevoId(),para:ANA,de:null,tipo:"recordatorio",propuesta:null,tarea:t.id,plazo:vencio,creado:vencio+"T12:00:00Z",leido:false,archivado:false});
 }

 // ---- lecturas ----
 function bandeja(yo:string):Bandeja{
  const visibles=avisos.filter(a=>{
   if(a.para!==yo||a.archivado)return false;
   if(!a.tarea)return true;
   // Un recordatorio se ve solo mientras la tarea siga abierta, sea mía y conserve ese plazo (0032).
   const t=tareas.find(t=>t.id===a.tarea)!;return abierta(t)&&t.ejecutor_id===yo&&t.plazo_fecha===a.plazo;
  }).sort((a,b)=>b.creado.localeCompare(a.creado)||b.id.localeCompare(a.id));
  return {sinLeer:visibles.filter(a=>!a.leido).length,avisos:visibles.map(a=>{
   const p=propuestas.find(p=>p.id===a.propuesta),t=tareas.find(t=>t.id===a.tarea),o=p&&objetoDe(p);
   return {id:a.id,tipo:a.tipo,deId:a.de,leido:a.leido,creadoEn:a.creado,tarea:t?{id:t.id,titulo:t.titulo,plazoFecha:t.plazo_fecha!,plazoHora:t.plazo_hora}:null,
    propuesta:p?{id:p.id,tipo:p.tipo,estado:p.estado,revision:p.revision,titulo:o!.titulo,plazoFecha:p.tipo==="tarea"?(o as Tarea).plazo_fecha:null,respuestaFecha:p.fecha,respuestaNota:p.nota,
     tareaId:p.tipo==="tarea"?p.objeto:null,responsabilidadId:p.tipo==="tarea"?null:p.objeto}:null};
  })};
 }
 const quienes=()=>PERSONAS.map(p=>({id:p.id as string,participacion:"corresponsable" as const,objetivo:cuota.get(p.id)!}));
 const cerradas=()=>tareas.filter(t=>t.estado==="hecha"&&t.cerrada_en).map(t=>({estado:t.estado,minutos:t.minutos,cerradaPor:t.cerrada_por,cerradaEn:t.cerrada_en,
  titularId:responsabilidades.find(r=>r.id===t.responsabilidad_id)?.titular_id??null,ambitoId:t.ambito_id,personaId:t.persona_a_cargo_id,responsabilidadId:t.responsabilidad_id}));
 function equilibrio(yo:string,cuentaId:string){
  // Mismo orden de pasos que src/lib/familia/equilibrio.ts.
  const deTitular=propuestas.filter(p=>p.tipo!=="tarea"&&(p.estado==="enviada"||p.estado==="declinada")).sort((a,b)=>b.creada.localeCompare(a.creada))
   .map(p=>({id:p.id,familia_id:FAMILIA,de_id:p.de,para_id:p.para,responsabilidad_id:p.objeto,estado:p.estado as "enviada"|"declinada",creado_en:p.creada}));
  const reparto=calcularEquilibrio({hoy:hoy(),yo,ambitos:ambitos.map(a=>a.id),personas:personas.map(p=>p.id),integrantes:quienes(),tareas:cerradas()});
  const traspaso=sugerirTraspaso({integrantes:quienes(),tareas:cerradas(),hoy:hoy(),responsabilidades:responsabilidades.filter(r=>r.estado==="activa").map(r=>({id:r.id,titularId:r.titular_id})),
   excluidos:deTitular.filter(p=>p.estado==="declinada"&&fechaFamilia(Date.parse(p.creado_en))>sumarDias(hoy(),-DIAS_SIN_SUGERIR)).map(p=>({responsabilidadId:p.responsabilidad_id,paraId:p.para_id}))});
  return {acuerdo:acuerdo&&{id:acuerdo.id,deId:acuerdo.de,partes:acuerdo.partes,acepte:acuerdo.aceptaron.includes(yo)},
   ...armarEquilibrio({cuentaId,yo,reparto,integrantes:PERSONAS,personas,ambitos,responsabilidades,propuestas:deTitular,traspaso,desde:hoy()})};
 }
 function pagina(quien:Quien,ruta:string){
  const {id:yo,cuenta:cuentaId,nombre,color}=deQuien(quien),pantalla=ruta.split("/")[3]??"familia";
  const marco={familiaId:FAMILIA,cuentaId,yo,nombre,color:rellenoPersona(color),bandeja:bandeja(yo),
   personas:PERSONAS.map(p=>({id:p.id as string,nombre:p.nombre as string,telefono:null,color:p.color as string,rol:p.rol as string}))};
  if(pantalla==="hoy"){
   const {desde,hasta}=periodoSemana(hoy());
   return {marco,pantalla:"hoy" as const,hoy:{hoy:hoy(),cuentaId,yo,personas:personas.map(personaEnHoy),ambitos:ambitos.map(ambitoEnHoy),integrantes:PERSONAS.map(p=>({id:p.id as string,nombre:p.nombre as string})),vencidasIncompletas:false,
    tareas:tareas.filter(t=>t.plazo_fecha&&((t.plazo_fecha>=desde&&t.plazo_fecha<=hasta)||(abierta(t)&&t.ejecutor_id===yo)))
     .map(({id,titulo,estado,plazo_fecha,plazo_hora,por_revisar,persona_a_cargo_id,ambito_id,ejecutor_id,revision}):TareaHoy=>({id,titulo,estado,plazo_fecha,plazo_hora,por_revisar,persona_a_cargo_id,ambito_id,ejecutor_id,revision}))}};
  }
  if(pantalla==="equilibrio")return {marco,pantalla:"equilibrio" as const,equilibrio:equilibrio(yo,cuentaId)};
  if(pantalla==="plantillas")return {marco,pantalla:"plantillas" as const,plantillas:{familiaId:FAMILIA,autorId:yo as string,sugerido:titularQueAcerca(calcularCarga(quienes(),cerradas(),hoy()),yo),
   activas:responsabilidades.filter(r=>r.estado!=="archivada").map(r=>({personaId:r.persona_a_cargo_id,plantillaId:r.plantilla})),integrantes:marco.personas.map(({id,nombre})=>({id,nombre})),
   personas:personas.map(p=>({id:p.id,nombre:p.nombre,tipo:p.tipo,color:p.color,plantillas:ofrecerPlantillas({tipo:p.tipo,va_al_colegio:p.va_al_colegio,archivada:false}).map(x=>({id:x.id,titulo:x.titulo,ambito:x.ambito as string}))}))}};
  return {marco,pantalla:pantalla==="avisos"?"avisos" as const:pantalla==="actividad"?"actividad" as const:"fuera" as const};
 }

 // ---- cambios ----
 function proponer(yo:string,pedido:unknown){
  const d=esquemaPropuestaObjeto.safeParse(pedido);
  if(!d.success)return {ok:false,motivo:"DATOS_INVALIDOS"};
  const {objeto,objetoId,revision,paraId,propuestaId}=d.data,tipo:TipoPropuesta=objeto==="tarea"?"tarea":"cambio_titular";
  if(paraId===yo||!integrante(paraId))return {ok:false,motivo:"PARA_INVALIDO"};
  const o=objeto==="tarea"?tareas.find(t=>t.id===objetoId):responsabilidades.find(r=>r.id===objetoId);
  if(!o)return {ok:false,motivo:"OBJETO_NO_DISPONIBLE"};
  const misma=propuestas.find(p=>p.id===propuestaId);
  if(misma)return {ok:true,estado:misma.estado,propuesta_id:misma.id};
  if(o.revision!==revision)return {ok:false,motivo:"CONFLICTO_REVISION"};
  const mias=propuestas.filter(p=>p.de===yo&&p.para===paraId&&p.objeto===objetoId),espera=mias.find(p=>p.estado==="enviada");
  if(espera)return {ok:true,estado:"enviada",propuesta_id:espera.id};
  // 0033: lo último que se declinó descansa 30 días; una tarea puede volver antes si cambió su fecha.
  const ultima=mias.sort((a,b)=>b.respondida!.localeCompare(a.respondida!))[0];
  if(ultima?.estado==="declinada"){
   const desde=sumarDias(fechaFamilia(Date.parse(ultima.respondida!)),30);
   if(desde>hoy()&&!(objeto==="tarea"&&(o as Tarea).plazo_fecha!==ultima.plazoAlResponder))return {ok:false,motivo:"PROPUESTA_EN_PAUSA",desde};
  }
  crearPropuesta(propuestaId,yo,paraId,tipo,objetoId);
  return {ok:true,estado:"enviada",propuesta_id:propuestaId};
 }
 function responder(yo:string,pedido:unknown){
  const d=esquemaResponderPropuesta.safeParse(pedido);
  if(!d.success)return {ok:false,motivo:"datos"};
  const {propuestaId,revision,respuesta:r}=d.data,p=propuestas.find(p=>p.id===propuestaId&&p.para===yo);
  if(!p)return {ok:false,motivo:"no_disponible"};
  if(p.estado!=="enviada")return p.estado===r.respuesta?{ok:true,valor:{estado:p.estado,revision:p.revision}}:{ok:false,motivo:"cambio"};
  if(p.revision!==revision)return {ok:false,motivo:"cambio"};
  const o=objetoDe(p),plazo=p.tipo==="tarea"?(o as Tarea).plazo_fecha:null;
  if(r.respuesta!=="declinada"){
   if(p.tipo==="tarea"){
    const t=o as Tarea;
    if(!abierta(t))return {ok:false,motivo:"no_disponible"};
    t.ejecutor_id=yo;t.revision++;if(r.respuesta==="ajustada"&&r.fecha)t.plazo_fecha=r.fecha;
   }else{
    const x=o as Responsabilidad,antes=x.titular_id;
    x.titular_id=yo;x.revision++;if(p.tipo==="nueva_responsabilidad"&&x.estado==="pausada")x.estado="activa";
    for(const t of tareas)if(t.responsabilidad_id===x.id&&t.ocurrencia&&abierta(t)&&t.plazo_fecha!>=hoy()&&t.ejecutor_id===antes){t.ejecutor_id=yo;t.revision++;}
   }
  }
  Object.assign(p,{estado:r.respuesta,revision:p.revision+1,respondida:ahora(),plazoAlResponder:plazo,fecha:r.respuesta==="ajustada"?r.fecha:null,nota:r.respuesta==="ajustada"?r.nota:null});
  for(const a of avisos)if(a.para===yo&&a.propuesta===p.id&&a.tipo==="propuesta")a.leido=true;
  avisar(p.de,yo,"respuesta",p);
  return {ok:true,valor:{estado:p.estado,revision:p.revision}};
 }
 function proponerAcuerdo(yo:string,pedido:unknown){
  const d=esquemaProponerAcuerdo.safeParse(pedido);
  if(!d.success)return {ok:false,motivo:"datos"};
  if(acuerdo)return acuerdo.id===d.data.id?{ok:true,estado:"enviado"}:{ok:false,motivo:"en_espera"};
  if(mismoAcuerdo(d.data.partes,[...cuota].map(([id,proporcion])=>({id,proporcion}))))return {ok:false,motivo:"cambio"};
  // 0034: el mismo reparto, recién declinado, descansa 30 días.
  const no=repartosDeclinados.filter(r=>r.de===yo&&mismoAcuerdo(r.partes,d.data.partes)).at(-1),desde=no&&sumarDias(fechaFamilia(Date.parse(no.cuando)),30);
  if(desde&&desde>hoy())return {ok:false,motivo:"en_pausa",desde};
  acuerdo={id:d.data.id,de:yo,partes:d.data.partes,aceptaron:[yo]};
  for(const p of PERSONAS)if(p.id!==yo)avisar(p.id,yo,"acuerdo");
  return {ok:true,estado:"enviado"};
 }
 function responderAcuerdo(yo:string,pedido:unknown){
  const d=esquemaResponderAcuerdo.safeParse(pedido);
  if(!d.success)return {ok:false,motivo:"datos"};
  const {id,respuesta}=d.data,a=acuerdo;
  if(!a||a.id!==id||(respuesta==="retirar")!==(a.de===yo))return {ok:false,motivo:"cambio"};
  const estado=respuesta==="aceptar"?"vigente":respuesta==="declinar"?"declinado":"retirado";
  acuerdo=null;
  if(estado==="vigente"){repartosDeclinados=[];for(const p of a.partes)cuota.set(p.id,p.proporcion);}
  if(estado==="declinado")repartosDeclinados.push({de:a.de,partes:a.partes,cuando:ahora()});
  for(const x of avisos)if(x.tipo==="acuerdo"){x.leido=true;if(estado==="retirado")x.archivado=true;}
  if(estado!=="retirado")for(const p of a.partes)if(p.id!==yo)avisar(p.id,null,"acuerdo_"+estado);
  return {ok:true,estado};
 }
 function cambiarTarea(yo:string,pedido:unknown){
  const d=esquemaPedidoCambio.safeParse(pedido),t=d.success&&tareas.find(t=>t.id===d.data.tareaId);
  if(!d.success||!t)return {ok:false,motivo:"datos"};
  const {cambio,revision}=d.data;
  if(t.revision!==revision)return {ok:false,motivo:"conflicto"};
  if(motivoInvalido(t,cambio))return {ok:false,motivo:"cerrada"};
  Object.assign(t,aplicarCambio(t,cambio),{revision:t.revision+1});
  if(cambio.accion==="hecha")Object.assign(t,{cerrada_por:yo,cerrada_en:ahora()});
  if(cambio.accion==="restaurar")Object.assign(t,{cerrada_por:null,cerrada_en:null});
  return {ok:true,tarea:{...t}};
 }
 function activar(yo:string,entrada:unknown){
  const d=esquemaActivarPlantilla.safeParse(entrada);
  if(!d.success)return {estado:"error",codigo:"DATOS_INVALIDOS"};
  const {personaId,plantillaId,responsabilidadId,modo,paraId}=d.data,p=personas.find(p=>p.id===personaId);
  if(!p)return {estado:"error",codigo:"PERSONA_INVALIDA"};
  const ya=responsabilidades.find(r=>r.id===responsabilidadId||(r.plantilla===plantillaId&&r.persona_a_cargo_id===personaId));
  if(ya)return {estado:"duplicada",responsabilidad_id:ya.id,titular_id:ya.titular_id,propuesta_id:null};
  try{
   const v=prepararActivacion(plantillaId,{tipo:p.tipo,va_al_colegio:p.va_al_colegio,archivada:false},{integrantesActivos:PERSONAS.map(x=>x.id),autorId:yo,modo,paraId});
   responsabilidades.push({...resp(responsabilidadId,v.titulo,personaId,v.ambito,v.titularId,plantillaId,v.minutos_estimados),estado:v.propuestaPara?"pausada":"activa"});
   const propuesta=v.propuestaPara?crearPropuesta(nuevoId(),yo,v.propuestaPara,"nueva_responsabilidad",responsabilidadId):null;
   return {estado:"activada",responsabilidad_id:responsabilidadId,titular_id:v.titularId,propuesta_id:propuesta?.id??null};
  }catch(e){return {estado:"error",codigo:e instanceof ErrorPlantilla?e.codigo:"NO_GUARDADA"};}
 }
 function editar(yo:string,pedido:unknown){
  const p=pedido as {tipo?:string;id?:string;revision?:number;datos?:{titular_id?:string|null}},r=responsabilidades.find(r=>r.id===p.id);
  // En esta prueba solo se edita el titular propio, que es lo que pide Equilibrio.
  if(p.tipo!=="responsabilidad"||!r||p.datos?.titular_id!==yo)return {ok:false,motivo:"DATOS_INVALIDOS"};
  if(r.revision!==p.revision)return {ok:false,motivo:"CONFLICTO_REVISION"};
  r.titular_id=yo;r.revision++;return {ok:true,valor:{id:r.id,revision:r.revision}};
 }
 function marcar(yo:string,pedido:unknown){
  const d=esquemaAccionAvisos.safeParse(pedido);
  if(!d.success)return {ok:false,motivo:"datos"};
  const ids=d.data.ids,mios=avisos.filter(a=>a.para===yo&&(ids===null||ids.includes(a.id)));
  for(const a of mios){if(d.data.accion==="leer")a.leido=true;else{a.archivado=d.data.accion==="archivar";if(a.archivado)a.leido=true;}}
  return {ok:true,valor:mios.length};
 }
 return {
  sinLeer:(quien:Quien)=>bandeja(deQuien(quien).id).sinLeer,
  pagina,
  /** `args` llega como en la acción real: familia, cuenta y pedido (la plantilla envía solo el pedido). */
  pedir(quien:Quien,que:string,args:unknown[]):unknown{
   const yo=deQuien(quien).id,pedido=args[2];
   switch(que){
    case "leerAvisosAccion":return {ok:true,valor:bandeja(yo)};
    case "marcarAvisosAccion":return marcar(yo,pedido);
    case "responderPropuestaAccion":return responder(yo,pedido);
    case "proponerObjetoAccion":return proponer(yo,pedido);
    case "editarFamiliaAccion":return editar(yo,pedido);
    case "proponerAcuerdoAccion":return proponerAcuerdo(yo,pedido);
    case "responderAcuerdoAccion":return responderAcuerdo(yo,pedido);
    case "cambiarTareaAccion":return cambiarTarea(yo,pedido);
    case "activarPlantillaAccion":return activar(yo,args[0]);
    case "referentesTareaAccion":{const t=tareas.find(t=>t.id===args[2]),r=responsabilidades.find(r=>r.id===t?.responsabilidad_id);
     return {ok:true,ids:[...new Set([t?.ejecutor_id,r?.titular_id])].filter(id=>id&&id!==yo),telefono:null};}
    case "pedirTelefonoAccion":return {ok:true,valor:{estado:"enviado"}};
    default:return {ok:false,motivo:"conexion"};
   }
  },
 };
}
export type Servidor=ReturnType<typeof crearServidor>;
export type Pagina=ReturnType<Servidor["pagina"]>;
