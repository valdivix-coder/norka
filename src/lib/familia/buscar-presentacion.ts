import type {EntradaIndice} from "../../core/usecases/buscar";
import type {DatosBuscables} from "../../data/buscar-supabase";
import type {PersonaACargo} from "../../core/domain/familia";
import {colorPersona} from "../../core/usecases/personas-reales";
import {formatearMonto,type FichaPago} from "../../core/usecases/pagos";
import {buscarFamilia as m,interfaz,recordatorios as mr} from "../../mensajes/es-CL";

type PersonaVisible=Pick<PersonaACargo,"id"|"nombre"|"tipo"|"color"|"cumple_dia"|"cumple_mes">;
type IntegranteVisible={id:string;nombre:string;cumple_dia:number|null;cumple_mes:number|null};
/** 3.8: de una ficha solo se busca y muestra el nombre, el destinatario y el monto habitual; nunca cuenta, RUT ni correo. */
export type FichaBuscable=Pick<FichaPago,"id"|"nombre"|"destinatario"|"monto_habitual">;
export type EntradaBuscar=EntradaIndice&{
 /** Detalle que se despliega al tocar el resultado (cuando no tiene pantalla propia). */
 lineas:string[];
 /** Pantalla de detalle propia (ficha de persona a cargo). */
 enlace?:string;
 avatar?:{nombre:string;tipo:PersonaACargo["tipo"];color:string};
};

const dia=new Intl.DateTimeFormat("es-CL",{timeZone:"UTC",weekday:"long",day:"numeric",month:"long",year:"numeric"});
const diaMes=new Intl.DateTimeFormat("es-CL",{timeZone:"UTC",day:"numeric",month:"long"});
function plazo(f:string|null,h:string|null){
 if(!f)return m.sinPlazo;
 const [a,mes,d]=f.split("-").map(Number);
 const t=dia.format(new Date(Date.UTC(a,mes-1,d)));
 return m.plazo(h?mr.plazoConHora(t,h.slice(0,5)):t);
}
// Año bisiesto fijo para que el 29 de febrero exista.
const cumple=(d:number,mes:number)=>diaMes.format(new Date(Date.UTC(2000,mes-1,d)));
const cumpleValido=(d:number|null,mes:number|null):[number,number]|null=>
 d&&mes&&mes>=1&&mes<=12&&d>=1&&d<=new Date(Date.UTC(2000,mes,0)).getUTCDate()?[d,mes]:null;

/** Índice de Buscar armado en el servidor con datos de UNA familia. `datos` null = no se pudieron leer tareas ni responsabilidades. */
export function indiceBuscar(base:string,personas:readonly PersonaVisible[],integrantes:readonly IntegranteVisible[],datos:DatosBuscables|null,fichas:readonly FichaBuscable[]=[],fechas:readonly {id:string;titulo:string;fecha:string|null}[]=[]):EntradaBuscar[]{
 const persona=new Map(personas.map(p=>[p.id,p.nombre]));
 const integrante=new Map(integrantes.map(i=>[i.id,i.nombre]));
 const ambito=new Map((datos?.ambitos??[]).map(a=>[a.id,a.nombre]));
 const nombres=(...v:(string|undefined)[])=>v.filter((x):x is string=>!!x);
 const ficha=(id:string)=>base+"/persona?id="+id;
 const salida:EntradaBuscar[]=[];
 for(const t of datos?.tareas??[]){
  const p=t.persona_a_cargo_id?persona.get(t.persona_a_cargo_id):undefined,a=t.ambito_id?ambito.get(t.ambito_id):undefined;
  const e=t.ejecutor_id?integrante.get(t.ejecutor_id):undefined;
  salida.push({grupo:"tareas",id:t.id,titulo:t.titulo,extras:nombres(p,a),
   lineas:nombres(t.por_revisar?m.porRevisar:m.estado[t.estado],plazo(t.plazo_fecha,t.plazo_hora),p,a,e&&m.hace(e))});
 }
 for(const r of datos?.responsabilidades??[]){
  const p=persona.get(r.persona_a_cargo_id),a=ambito.get(r.ambito_id),ti=r.titular_id?integrante.get(r.titular_id):undefined;
  salida.push({grupo:"responsabilidades",id:r.id,titulo:r.titulo,extras:nombres(p,a),
   lineas:nombres(p,a,ti?m.titular(ti):m.sinTitular,r.estado==="pausada"?m.estado.pausada:undefined)});
 }
 for(const p of personas){
  salida.push({grupo:"personas",id:p.id,titulo:p.nombre,extras:[interfaz.tipos[p.tipo]],lineas:[],enlace:ficha(p.id),
   avatar:{nombre:p.nombre,tipo:p.tipo,color:colorPersona(p.color,p.tipo)}});
  const c=cumpleValido(p.cumple_dia,p.cumple_mes);
  if(c)salida.push({grupo:"fechas",id:"cumple-"+p.id,titulo:m.cumpleanos(p.nombre),extras:[p.nombre,m.palabraCumpleanos],lineas:[cumple(...c)],enlace:ficha(p.id)});
 }
 for(const i of integrantes){
  salida.push({grupo:"integrantes",id:i.id,titulo:i.nombre,lineas:[m.integrante]});
  const c=cumpleValido(i.cumple_dia,i.cumple_mes);
  if(c)salida.push({grupo:"fechas",id:"cumple-"+i.id,titulo:m.cumpleanos(i.nombre),extras:[i.nombre,m.palabraCumpleanos],lineas:[cumple(...c)]});
 }
 for(const f of fechas)
  salida.push({grupo:"fechas",id:f.id,titulo:f.titulo,lineas:f.fecha?[dia.format(new Date(f.fecha+"T12:00:00Z"))]:[],enlace:`${base}/fechas#fecha-${f.id}`});
 for(const f of fichas)
  salida.push({grupo:"pagos",id:f.id,titulo:f.nombre,extras:nombres(f.destinatario??undefined),
   lineas:nombres(f.destinatario??undefined,f.monto_habitual?m.montoHabitual(formatearMonto(f.monto_habitual)):undefined)});
 return salida;
}
