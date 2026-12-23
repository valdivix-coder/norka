import type {Ambito,PersonaACargo} from "../../core/domain/familia";
import type {Integrante} from "../../core/domain/integrante";
import type {Equilibrio} from "../../core/usecases/equilibrio";
import type {PropuestaEquilibrio,ResponsabilidadEquilibrio} from "../../data/equilibrio-supabase";
import {ambitoEnHoy,type AmbitoEnHoy} from "./hoy-presentacion";

// 4.5 · Lo que Equilibrio recibe del servidor: nombres y colores, nunca teléfonos ni montos.
export type IntegranteEnEquilibrio={id:string;nombre:string;color:string};
export type SinTitular={id:string;titulo:string;revision:number;persona:string;
 /** Propuesta en espera que me involucra: la que envié (a quién) o la que me llegó. */
 espera:{para:string}|"mia"|null};
export type EquilibrioEnPantalla={cuentaId:string;yo:string;reparto:Equilibrio;integrantes:IntegranteEnEquilibrio[];
 personas:{id:string;nombre:string}[];ambitos:Pick<AmbitoEnHoy,"id"|"nombre"|"color"|"icono">[];sinTitular:SinTitular[]};

/** En claro, barras y puntos usan la columna «Trazo en claro» de la guía 4.4. */
export const trazoPersona=(color:string)=>`var(--${/^persona-[1-8]$/.test(color)?color:"persona-1"}-trazo)`;

export function armarEquilibrio({cuentaId,yo,reparto,integrantes,personas,ambitos,responsabilidades,propuestas}:{
 cuentaId:string;yo:string;reparto:Equilibrio;integrantes:readonly Pick<Integrante,"id"|"nombre"|"color">[];
 personas:readonly Pick<PersonaACargo,"id"|"nombre"|"archivada_en">[];ambitos:readonly Ambito[];
 responsabilidades:readonly ResponsabilidadEquilibrio[];propuestas:readonly PropuestaEquilibrio[];
}):EquilibrioEnPantalla{
 const activas=new Map(personas.filter(p=>!p.archivada_en).map(p=>[p.id,p.nombre]));
 return {cuentaId,yo,reparto,integrantes:integrantes.map(i=>({id:i.id,nombre:i.nombre,color:trazoPersona(i.color)})),
  personas:personas.map(p=>({id:p.id,nombre:p.nombre})),ambitos:ambitos.map(ambitoEnHoy).map(({id,nombre,color,icono})=>({id,nombre,color,icono})),
  sinTitular:responsabilidades.filter(r=>r.estado==="activa"&&r.titular_id===null&&activas.has(r.persona_a_cargo_id)).map(r=>{
   const enEspera=propuestas.filter(p=>p.responsabilidad_id===r.id&&p.estado==="enviada");
   const enviada=enEspera.find(p=>p.de_id===yo);
   return {id:r.id,titulo:r.titulo,revision:r.revision,persona:activas.get(r.persona_a_cargo_id)!,
    espera:enEspera.some(p=>p.para_id===yo)?"mia":enviada?{para:enviada.para_id}:null};
  })};
}
