import {sumarDias,ZONA_FAMILIA} from "./recurrencia";

// 4.3 · Qué se avisa al teléfono y cuándo (§6.15). Núcleo puro: recibe la hora, no la consulta.
export type Canal="telefono"|"solo_app"|"apagado";
export type AjustesAvisos={propuestas:Canal;recordatorios:Canal;sugerencias?:Canal;tuDia:Canal;tuSemana:Canal;horaTuDia:string;horaTuSemana:string;
 silencioDesde:string;silencioHasta:string;maximo:number};
type TipoAcuerdo="acuerdo"|"acuerdo_vigente"|"acuerdo_declinado";
export type PendienteTelefono={clave:string;tipo:"propuesta"|"respuesta"|"pedir_telefono"|"recordatorio"|"sugerencia"|TipoAcuerdo;desde:string;nombre:string|null;titulo:string|null;
 estado:"enviada"|"aceptada"|"ajustada"|"declinada"|null;plazoFecha:string|null;plazoHora:string|null;tareaId:string|null;objetoId?:string|null};
export type PersonaTelefono={familiaId:string;integranteId:string;desde:string;ajustes:AjustesAvisos;enviadosHoy:number;programadosHechos:readonly string[];
 dia:{total:number;primera:string|null};semana:{mias:number;familia:number};pendientes:readonly PendienteTelefono[]};
export type EnvioTelefono={claves:string[];cuentaMaximo:boolean;titulo:string;cuerpo:string;ruta:string;duraSegundos:number;botones?:{action:"aceptar"|"declinar";title:string}[]};

type Respondida="aceptada"|"ajustada"|"declinada";
/** Los textos llegan desde src/mensajes: el núcleo no los conoce. */
export type TextosAvisos={hoy:string;manana:string;plazo:(iso:string)=>string;conHora:(cuando:string,hora:string)=>string;recordatorio:string;propuesta:string;respuesta:string;
 aceptar:string;declinar:string;pidioNumero:(nombre:string)=>string;abrirPerfil:string;varios:(n:number)=>string;miraAvisos:string;variosRecordatorios:(n:number)=>string;
 seViene:string;tuDia:string;textoTuDia:(n:number,primera:string)=>string;tuSemana:string;textoTuSemana:(mias:number,familia:number)=>string;
 acuerdo:Record<TipoAcuerdo,(nombre:string)=>{titulo:string;cuerpo:string}>;
 alguien:string;propone:(nombre:string,titulo:string)=>string;respondio:Record<Respondida,(nombre:string,titulo:string)=>string>};

/** Tolerancia de un programado si el proceso estuvo detenido. Pasado ese rato ya no sirve y no se envía. */
export const TOLERANCIA_PROGRAMADO_MIN=120;
const MANANA_SIN_SILENCIO="07:30",HORA_S=3600;
const formato=new Intl.DateTimeFormat("en-CA",{timeZone:ZONA_FAMILIA,hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"});
/** «2026-12-24T07:30» en la hora de la familia: ordenable como texto. */
export function horaLocal(ms:number):string{
 const p=Object.fromEntries(formato.formatToParts(new Date(ms)).map(x=>[x.type,x.value]));
 return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
const minutos=(h:string)=>+h.slice(0,2)*60+ +h.slice(3,5);
/** El silencio incluye la hora de inicio y no la de término. Con ambas iguales no hay silencio. */
export function enSilencio(hora:string,desde:string,hasta:string):boolean{
 if(desde===hasta)return false;
 return desde<hasta?hora>=desde&&hora<hasta:hora>=desde||hora<hasta;
}
function textoPlazo(p:PendienteTelefono,hoy:string,m:TextosAvisos):string{
 if(!p.plazoFecha)return "";
 const cuando=p.plazoFecha===hoy?m.hoy:p.plazoFecha===sumarDias(hoy,1)?m.manana:m.plazo(p.plazoFecha);
 return p.plazoHora?m.conHora(cuando,p.plazoHora):cuando;
}
function uno(p:PendienteTelefono,hoy:string,base:string,m:TextosAvisos):Pick<EnvioTelefono,"titulo"|"cuerpo"|"ruta"|"botones">{
 if(p.tipo==="recordatorio")return {titulo:p.titulo??m.recordatorio,cuerpo:textoPlazo(p,hoy,m),ruta:`${base}/hoy#tarea-${p.tareaId}`};
 // Lleva directo al plan; el texto ya dice qué viene y cuándo.
 if(p.tipo==="sugerencia")return {titulo:m.seViene,cuerpo:p.titulo??"",ruta:`${base}/hoy#se-viene-${p.objetoId}`};
 const ruta=`${base}/avisos#${p.clave.replace(":","-")}`,nombre=p.nombre??m.alguien,titulo=p.titulo??"";
 if(p.tipo==="pedir_telefono")return {titulo:m.pidioNumero(nombre),cuerpo:m.abrirPerfil,ruta};
 // Una propuesta de acuerdo se responde en Equilibrio: se abre ahí, con sus botones a la vista.
 if(p.tipo==="acuerdo")return {...m.acuerdo.acuerdo(nombre),ruta:base+"/equilibrio#acuerdo"};
 if(p.tipo==="acuerdo_vigente"||p.tipo==="acuerdo_declinado")return {...m.acuerdo[p.tipo](nombre),ruta};
 if(p.tipo==="propuesta")return {titulo:m.propuesta,cuerpo:m.propone(nombre,titulo),ruta,
  // Solo aquí: el texto ya dice todo. Un acuerdo se responde viendo el reparto.
  botones:[{action:"aceptar",title:m.aceptar},{action:"declinar",title:m.declinar}]};
 return {titulo:m.respuesta,cuerpo:p.estado&&p.estado!=="enviada"?m.respondio[p.estado](nombre,titulo):titulo,ruta};
}
function juntar(l:readonly PendienteTelefono[],hoy:string,base:string,m:TextosAvisos):EnvioTelefono{
 const claves=l.map(p=>p.clave),comun={claves,cuentaMaximo:true,duraSegundos:12*HORA_S};
 if(l.length===1)return {...comun,...uno(l[0],hoy,base,m)};
 const soloTareas=l.every(p=>p.tipo==="recordatorio");
 return {...comun,titulo:soloTareas?m.variosRecordatorios(l.length):m.varios(l.length),cuerpo:soloTareas?l.map(p=>p.titulo).filter(Boolean).slice(0,3).join(" · "):m.miraAvisos,
  ruta:base+(soloTareas?"/hoy":"/avisos")};
}

export function planificarEnvios(p:PersonaTelefono,ahoraMs:number,m:TextosAvisos):EnvioTelefono[]{
 const ahora=horaLocal(ahoraMs),hoy=ahora.slice(0,10),hora=ahora.slice(11),a=p.ajustes,base=`/familia/${p.familiaId}`,salida:EnvioTelefono[]=[];
 // Programados: la persona eligió la hora, así que no cuentan en el máximo ni esperan al silencio.
 const toca=(elegida:string,clave:string)=>!p.programadosHechos.includes(clave)&&hora>=elegida&&minutos(hora)-minutos(elegida)<TOLERANCIA_PROGRAMADO_MIN
  &&horaLocal(Date.parse(p.desde))<=`${hoy}T${elegida}`;
 if(a.tuDia==="telefono"&&p.dia.total>0&&p.dia.primera&&toca(a.horaTuDia,"dia:"+hoy))
  salida.push({claves:["dia:"+hoy],cuentaMaximo:false,titulo:m.tuDia,cuerpo:m.textoTuDia(p.dia.total,p.dia.primera),ruta:base+"/hoy",duraSegundos:4*HORA_S});
 if(a.tuSemana==="telefono"&&new Date(hoy+"T12:00:00Z").getUTCDay()===0&&p.semana.familia>0&&toca(a.horaTuSemana,"semana:"+hoy))
  salida.push({claves:["semana:"+hoy],cuentaMaximo:false,titulo:m.tuSemana,cuerpo:m.textoTuSemana(p.semana.mias,p.semana.familia),ruta:base+"/hoy",duraSegundos:4*HORA_S});

 if(enSilencio(hora,a.silencioDesde,a.silencioHasta))return salida;
 const vivos=p.pendientes.filter(x=>(x.tipo==="recordatorio"?a.recordatorios:x.tipo==="sugerencia"?a.sugerencias:a.propuestas)==="telefono");
 // Lo anterior al último fin de silencio (quedó en la noche, o sobró del máximo) sale junto en un solo aviso.
 const fin=a.silencioDesde===a.silencioHasta?MANANA_SIN_SILENCIO:a.silencioHasta;
 const corte=`${hora>=fin?hoy:sumarDias(hoy,-1)}T${fin}`;
 const grupos=new Map<string,PendienteTelefono[]>();
 for(const x of vivos){
  const g=horaLocal(Date.parse(x.desde))<corte?"guardados":x.tipo==="recordatorio"?"recordatorios":"avisos";
  grupos.set(g,[...grupos.get(g)??[],x]);
 }
 const cupo=Math.max(0,a.maximo-p.enviadosHoy);
 for(const g of ["guardados","avisos","recordatorios"].filter(g=>grupos.has(g)).slice(0,cupo))salida.push(juntar(grupos.get(g)!,hoy,base,m));
 return salida;
}
