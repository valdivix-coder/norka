import {esquemaTareaResolver,esquemaContactoResolver} from '../core/contracts/resolver';
import {esUuid} from '../core/usecases/personas-reales';
/** Solo servidor. Cola personal completa hasta 1000: si se excede, falla sin mostrar un total falso. */
export async function leerResolver(c:{url:string;claveServicio:string;familiaId:string;integranteId:string;solicitar?:typeof fetch}){
 if(typeof window!=='undefined'||new URL(c.url).protocol!=='https:'||!c.claveServicio||![c.familiaId,c.integranteId].every(esUuid))throw new Error('CONFIGURACION_INVALIDA');
 const consultar=async(tabla:string,campos:string,filtros:Record<string,string>)=>{
  const u=new URL('/rest/v1/'+tabla,c.url);u.search=new URLSearchParams({familia_id:'eq.'+c.familiaId,select:campos,limit:'1001',...filtros}).toString();
  const r=await(c.solicitar??fetch)(u,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000),headers:{apikey:c.claveServicio}});
  if(!r.ok)throw new Error('RESOLVER_NO_DISPONIBLE');const filas:unknown=await r.json();if(!Array.isArray(filas)||filas.length>1000)throw new Error('RESOLVER_INCOMPLETO');return filas;
 };
 const filas=await consultar('tareas','id,familia_id,titulo,estado,plazo_fecha,plazo_hora,por_revisar,persona_a_cargo_id,ambito_id,ejecutor_id,revision,responsabilidad_id',{ejecutor_id:'eq.'+c.integranteId,estado:'in.(pendiente,pospuesta)',por_revisar:'is.false',order:'plazo_fecha.asc.nullslast,plazo_hora.asc.nullslast,id.asc'});
 const tareas=filas.map(f=>{const t=esquemaTareaResolver.parse(f);if(t.familia_id!==c.familiaId||t.ejecutor_id!==c.integranteId)throw new Error('FUERA_DE_FAMILIA');return t;});
 const ids=[...new Set(tareas.flatMap(t=>t.responsabilidad_id?[t.responsabilidad_id]:[]))];
 // Solo contactos de responsabilidades referidas por la cola, en bloques para no exceder la longitud de URL.
 const contactos=[];
 for(let n=0;n<ids.length;n+=50){const grupo=ids.slice(n,n+50);const filas=await consultar('responsabilidades','id,familia_id,telefono,enlace,titular_id',{id:'in.('+grupo.join(',')+')'});for(const f of filas){const v=esquemaContactoResolver.parse(f);if(v.familia_id!==c.familiaId||!grupo.includes(v.id))throw new Error('FUERA_DE_FAMILIA');contactos.push(v);}}
 return {tareas,responsabilidades:contactos};
}
