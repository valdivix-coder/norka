import {randomUUID} from "node:crypto";
import {generateRequestDetails} from "web-push";
import {esServicioDeAvisos,filaAjustes,filaPersonaTelefono,type CambiosAvisos,type FilaAjustes,type FilaPersonaTelefono,type SuscripcionTelefono} from "../core/contracts/avisos-telefono";
import {planificarEnvios,type EnvioTelefono,type TextosAvisos} from "../core/usecases/avisos-telefono";

// Solo servidor. 4.3: 0027 y Web Push. Nunca registra títulos, nombres ni direcciones de teléfonos.
type Conexion={url:string;claveServicio:string;solicitar?:typeof fetch};
async function llamar(c:Conexion,funcion:string,cuerpo:Record<string,unknown>):Promise<unknown>{
 if(typeof window!=="undefined")throw new Error("SOLO_SERVIDOR");
 if(new URL(c.url).protocol!=="https:"||!c.claveServicio)throw new Error("CONFIGURACION_INVALIDA");
 const r=await (c.solicitar??fetch)(new URL("/rest/v1/rpc/"+funcion,c.url),{method:"POST",cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000),
  headers:{apikey:c.claveServicio,"Content-Type":"application/json"},body:JSON.stringify(cuerpo)});
 if(!r.ok)throw new Error("AVISOS_TELEFONO_"+funcion.toUpperCase());
 return r.status===204?null:r.json();
}
type DeCuenta=Conexion&{familiaId:string;cuentaId:string};
export async function leerAjustesAvisos(c:DeCuenta):Promise<FilaAjustes>{return filaAjustes.parse(await llamar(c,"leer_ajustes_avisos",{p_familia:c.familiaId,p_cuenta:c.cuentaId}));}
export async function guardarAjustesAvisos(c:DeCuenta,cambios:CambiosAvisos):Promise<FilaAjustes>{
 return filaAjustes.parse(await llamar(c,"guardar_ajustes_avisos",{p_familia:c.familiaId,p_cuenta:c.cuentaId,p_cambios:cambios}));
}
export async function guardarSuscripcion(c:DeCuenta,hashToken:string,s:SuscripcionTelefono):Promise<void>{
 await llamar(c,"guardar_suscripcion",{p_familia:c.familiaId,p_cuenta:c.cuentaId,p_hash_token:hashToken,p_endpoint:s.endpoint,p_p256dh:s.p256dh,p_auth:s.auth});
}
export async function quitarSuscripcion(c:DeCuenta,endpoint:string):Promise<void>{await llamar(c,"quitar_suscripcion",{p_cuenta:c.cuentaId,p_endpoint:endpoint});}

export type ClavesAvisos={publica:string;privada:string;contacto:string};
type Telefono=FilaPersonaTelefono["telefonos"][number];
export type Resultado="enviado"|"caducado"|"fallido";
/** Cifra y firma con el estándar Web Push. 404 y 410 significan que ese teléfono ya no existe. */
export async function enviarAlTelefono(t:Telefono,e:EnvioTelefono,claves:ClavesAvisos,solicitar:typeof fetch=fetch):Promise<Resultado>{
 if(!esServicioDeAvisos(t.endpoint))return "caducado";
 try{
  const d=generateRequestDetails({endpoint:t.endpoint,keys:{p256dh:t.p256dh,auth:t.auth}},
   JSON.stringify({titulo:e.titulo.slice(0,120),cuerpo:e.cuerpo.slice(0,300),ruta:e.ruta,etiqueta:e.claves[0],botones:e.botones}),
   {TTL:e.duraSegundos,urgency:"high",vapidDetails:{subject:claves.contacto,publicKey:claves.publica,privateKey:claves.privada}});
  const cabeceras=Object.fromEntries(Object.entries(d.headers).filter(([k])=>k.toLowerCase()!=="content-length").map(([k,v])=>[k,String(v)]));
  const r=await solicitar(d.endpoint,{method:"POST",redirect:"error",cache:"no-store",signal:AbortSignal.timeout(8000),headers:cabeceras,body:new Uint8Array(d.body!)});
  return r.ok?"enviado":r.status===404||r.status===410?"caducado":"fallido";
 }catch{return "fallido";}
}
const persona=(f:FilaPersonaTelefono)=>({familiaId:f.familia_id,integranteId:f.integrante_id,desde:f.desde,enviadosHoy:f.enviados_hoy,programadosHechos:f.programados_hechos,
 ajustes:{propuestas:f.propuestas,recordatorios:f.recordatorios,sugerencias:f.sugerencias,tuDia:f.tu_dia,tuSemana:f.tu_semana,horaTuDia:f.hora_tu_dia,horaTuSemana:f.hora_tu_semana,
  silencioDesde:f.silencio_desde,silencioHasta:f.silencio_hasta,maximo:f.maximo},dia:f.dia,semana:f.semana,
 pendientes:f.pendientes.map(p=>({clave:p.clave,tipo:p.tipo,desde:p.desde,nombre:p.nombre,titulo:p.titulo,estado:p.estado,plazoFecha:p.plazo_fecha,plazoHora:p.plazo_hora,tareaId:p.tarea_id,objetoId:p.objeto_id}))});

/** Una pasada: de todas las familias (cada minuto) o de una sola (al instante). Se reserva antes de enviar: un corte a mitad no repite el aviso. */
export async function procesarAvisosTelefono(c:Conexion,ahoraMs:number,claves:ClavesAvisos,textos:TextosAvisos,enviar=enviarAlTelefono,soloFamilia?:string):Promise<{enviados:number;fallidos:number}>{
 const filas=filaPersonaTelefono.array().parse(await llamar(c,"leer_pendientes_telefono",{p_ahora:new Date(ahoraMs).toISOString()}));
 let enviados=0,fallidos=0;
 for(const f of filas)if(!soloFamilia||f.familia_id===soloFamilia)for(const e of planificarEnvios(persona(f),ahoraMs,textos)){
  try{
   const grupo=randomUUID();
   if(await llamar(c,"reservar_envio",{p_familia:f.familia_id,p_para:f.integrante_id,p_grupo:grupo,p_claves:e.claves,p_cuenta_maximo:e.cuentaMaximo})!==true)continue;
   const r=await Promise.all(f.telefonos.map(async t=>({id:t.id,r:await enviar(t,e,claves)})));
   const ok=r.some(x=>x.r==="enviado");
   if(ok)enviados++;else fallidos++;
   await llamar(c,"cerrar_envio",{p_para:f.integrante_id,p_grupo:grupo,p_enviado:ok,p_caducadas:r.filter(x=>x.r==="caducado").map(x=>x.id)});
  }catch{fallidos++;/* una persona no detiene a las demás */}
 }
 return {enviados,fallidos};
}
