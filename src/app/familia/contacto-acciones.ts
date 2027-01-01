'use server';
import {avisarAhora} from '../../lib/familia/avisar-ahora';
import {cuentaActual,familiaDeCuenta} from '../../lib/familia/cuenta';
import {configuracion} from '../../lib/entrada/servidor';
import {esUuid} from '../../core/usecases/personas-reales';
import {pedidoTelefono,resultadoPedidoTelefono} from '../../core/contracts/contacto';
export async function pedirTelefonoAccion(familiaId:string,cuentaEsperada:string,entrada:unknown){
 const cuenta=await cuentaActual();if(!cuenta||cuenta!==cuentaEsperada)return {ok:false as const};
 const d=pedidoTelefono.safeParse(entrada);if(!esUuid(familiaId)||!d.success)return {ok:false as const};
 try{await familiaDeCuenta(cuenta,familiaId);const c=configuracion();if(new URL(c.url).protocol!=='https:')return {ok:false as const};const r=await fetch(new URL('/rest/v1/rpc/pedir_telefono',c.url),{method:'POST',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000),headers:{apikey:c.claveServicio,'Content-Type':'application/json'},body:JSON.stringify({p_familia:familiaId,p_cuenta:cuenta,p_id:d.data.id,p_para:d.data.paraId})});if(!r.ok)return {ok:false as const};const valor=resultadoPedidoTelefono.parse(await r.json());avisarAhora(familiaId);return {ok:true as const,valor};}catch{return {ok:false as const};}
}

export async function referentesTareaAccion(familiaId:string,cuentaEsperada:string,tareaId:string){
 const cuenta=await cuentaActual();if(!cuenta||cuenta!==cuentaEsperada||!esUuid(familiaId)||!esUuid(tareaId))return {ok:false as const};
 try{const f=await familiaDeCuenta(cuenta,familiaId);const c=configuracion();if(new URL(c.url).protocol!=='https:')return {ok:false as const};
 const leer=async(tabla:string,id:string,select:string)=>{const u=new URL('/rest/v1/'+tabla,c.url);u.search=new URLSearchParams({familia_id:'eq.'+familiaId,id:'eq.'+id,select,limit:'2'}).toString();const r=await fetch(u,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000),headers:{apikey:c.claveServicio}});if(!r.ok)throw new Error('CONTACTO_NO_DISPONIBLE');const a=await r.json();if(!Array.isArray(a)||a.length!==1||a[0].familia_id!==familiaId||a[0].id!==id)throw new Error('FUERA_DE_FAMILIA');return a[0] as Record<string,unknown>;};
 const t=await leer('tareas',tareaId,'id,familia_id,ejecutor_id,responsabilidad_id');const ids:string[]=[];if(typeof t.ejecutor_id==='string'&&t.ejecutor_id!==f.yo.id)ids.push(t.ejecutor_id);let telefono:string|null=null;
 if(typeof t.responsabilidad_id==='string'&&esUuid(t.responsabilidad_id)){const r=await leer('responsabilidades',t.responsabilidad_id,'id,familia_id,titular_id,telefono');if(typeof r.titular_id==='string'&&r.titular_id!==f.yo.id)ids.push(r.titular_id);telefono=typeof r.telefono==='string'?r.telefono:null;}
 return {ok:true as const,ids:[...new Set(ids)].filter(id=>f.integrantes.some(i=>i.id===id)),telefono};
 }catch{return {ok:false as const};}
}
