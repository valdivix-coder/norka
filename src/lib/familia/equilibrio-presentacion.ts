import type {Acuerdo} from "../../core/usecases/acuerdo";
import type {Ambito,PersonaACargo} from "../../core/domain/familia";
import type {Integrante} from "../../core/domain/integrante";
import type {Equilibrio,Traspaso} from "../../core/usecases/equilibrio";
import type {PropuestaEquilibrio,ResponsabilidadEquilibrio} from "../../data/equilibrio-supabase";
import {ambitoEnHoy,type AmbitoEnHoy} from "./hoy-presentacion";

// 4.5 · Lo que Equilibrio recibe del servidor: nombres y colores, nunca teléfonos ni montos.
export type IntegranteEnEquilibrio={id:string;nombre:string;color:string};
export type SinTitular={id:string;titulo:string;revision:number;persona:string;
 /** Propuesta en espera que me involucra: la que envié (a quién) o la que me llegó. */
 espera:{para:string}|"mia"|null};
/**
 * 4.6: solo la persona titular puede proponer el traspaso (la base no permite quitarle algo a una tercera persona).
 * Las demás ven la frase y un acceso a la ficha donde vive la responsabilidad.
 */
export type Sugerencia={id:string;titulo:string;revision:number;paraId:string;personaId:string;desde:string;modo:"proponer"|"espera"|"mia"|"ver"};
export type EquilibrioEnPantalla={
 /** El cambio en espera. Ausente si no participo del acuerdo o si no se pudo leer: entonces no se ofrece cambiarlo. */
 acuerdo?:Acuerdo|null;sugerencia:Sugerencia|null;cuentaId:string;yo:string;reparto:Equilibrio;integrantes:IntegranteEnEquilibrio[];
 personas:{id:string;nombre:string}[];ambitos:Pick<AmbitoEnHoy,"id"|"nombre"|"color"|"icono">[];sinTitular:SinTitular[]};

/** En claro, barras y puntos usan la columna «Trazo en claro» de la guía 4.4. */
export const trazoPersona=(color:string)=>`var(--${/^persona-[1-8]$/.test(color)?color:"persona-1"}-trazo)`;

export function armarEquilibrio({cuentaId,yo,reparto,integrantes,personas,ambitos,responsabilidades,propuestas,traspaso=null,desde=""}:{
 traspaso?:Traspaso|null;desde?:string;
 cuentaId:string;yo:string;reparto:Equilibrio;integrantes:readonly Pick<Integrante,"id"|"nombre"|"color">[];
 personas:readonly Pick<PersonaACargo,"id"|"nombre"|"archivada_en">[];ambitos:readonly Ambito[];
 responsabilidades:readonly ResponsabilidadEquilibrio[];propuestas:readonly PropuestaEquilibrio[];
}):EquilibrioEnPantalla{
 const activas=new Map(personas.filter(p=>!p.archivada_en).map(p=>[p.id,p.nombre]));
 const r=traspaso&&responsabilidades.find(x=>x.id===traspaso.responsabilidadId);
 const espera=r&&propuestas.find(p=>p.responsabilidad_id===r.id&&p.para_id===traspaso.paraId&&p.estado==="enviada");
 const sugerencia:Sugerencia|null=r?{id:r.id,titulo:r.titulo,revision:r.revision,paraId:traspaso.paraId,personaId:r.persona_a_cargo_id,desde,
  modo:espera?.para_id===yo?"mia":espera?.de_id===yo?"espera":r.titular_id===yo?"proponer":"ver"}:null;
 return {sugerencia,cuentaId,yo,reparto,integrantes:integrantes.map(i=>({id:i.id,nombre:i.nombre,color:trazoPersona(i.color)})),
  personas:personas.map(p=>({id:p.id,nombre:p.nombre})),ambitos:ambitos.map(ambitoEnHoy).map(({id,nombre,color,icono})=>({id,nombre,color,icono})),
  sinTitular:responsabilidades.filter(r=>r.estado==="activa"&&r.titular_id===null&&activas.has(r.persona_a_cargo_id)).map(r=>{
   const enEspera=propuestas.filter(p=>p.responsabilidad_id===r.id&&p.estado==="enviada");
   const enviada=enEspera.find(p=>p.de_id===yo);
   return {id:r.id,titulo:r.titulo,revision:r.revision,persona:activas.get(r.persona_a_cargo_id)!,
    espera:enEspera.some(p=>p.para_id===yo)?"mia":enviada?{para:enviada.para_id}:null};
  })};
}
