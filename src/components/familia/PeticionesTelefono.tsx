import Link from '@/components/interfaz/Enlace';
import {cuentaActual,familiaDeCuenta} from '@/lib/familia/cuenta';
import {configuracion} from '@/lib/entrada/servidor';
import {contactoFamilia as m} from '@/mensajes/es-CL';
import s from '@/components/interfaz/interfaz.module.css';
export async function PeticionesTelefono({familiaId}:{familiaId:string}){
 const cuenta=await cuentaActual();if(!cuenta)return null;const {yo}=await familiaDeCuenta(cuenta,familiaId);const c=configuracion();const u=new URL('/rest/v1/avisos',c.url);u.search=new URLSearchParams({familia_id:'eq.'+familiaId,para_id:'eq.'+yo.id,tipo:'eq.pedir_telefono',leido_en:'is.null',select:'id,familia_id,para_id',limit:'1'}).toString();
 const r=await fetch(u,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000),headers:{apikey:c.claveServicio}});if(!r.ok)throw new Error('AVISOS_NO_DISPONIBLES');const a:unknown=await r.json();if(!Array.isArray(a)||a.some(v=>v.familia_id!==familiaId||v.para_id!==yo.id))throw new Error('FUERA_DE_FAMILIA');if(!a.length||yo.telefono)return null;
 return <section className={s.tarjeta}><p>{m.avisoTelefono}</p><Link className={s.boton} href={`/familia/${familiaId}/perfil`}>{m.agregarTelefono}</Link></section>;
}
