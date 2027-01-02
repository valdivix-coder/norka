import type {PagosDeFamilia} from "../../data/pagos-supabase";
import type {Ambito,PersonaACargo} from "../../core/domain/familia";
import {colorPersona} from "../../core/usecases/personas-reales";
import type {PastillaHoy} from "../../core/usecases/casas";
import type {TareaHoy} from "../../core/usecases/cambiar-tarea";

// 3.5 · Lo que la pantalla Hoy recibe del servidor. El navegador arma las listas con el núcleo (core/usecases/hoy.ts).
export type IconoAmbito="salud"|"colegio"|"pagos"|"crianza"|"puerta"|"mascota"|"tramites"|"compras";
export type AmbitoEnHoy={id:string;nombre:string;color:string;icono:IconoAmbito|null;exigePlazo:boolean};
export type PersonaEnHoy={id:string;nombre:string;color:string};
export type HoyEnPantalla={
 hoy:string;cuentaId:string;yo:string;
 tareas:TareaHoy[];personas:PersonaEnHoy[];ambitos:AmbitoEnHoy[];
 /** Solo id y nombre: el teléfono nunca viaja a Hoy. */
 integrantes:{id:string;nombre:string}[];
 /** Hay más vencidas antiguas que las que se muestran. */
 vencidasIncompletas:boolean;
 /** 3.8: fichas de pago y pagos recientes. Ausente si no se pudieron leer: Hoy sigue con «Hecho». */
 pagos?:PagosDeFamilia;
 /** 5.6: tareas que al cerrarse preguntan por la próxima, con sus meses guardados. */
 seguimiento?:Record<string,number|null>;
 /** 5.9: dónde duerme hoy cada persona a cargo. Ausente con una sola casa. */
 casas?:PastillaHoy[];
};
const ICONOS:Record<string,IconoAmbito>={cruz:"salud",birrete:"colegio",tarjeta:"pagos",corazon:"crianza",puerta:"puerta",huella:"mascota",documento:"tramites",bolsa:"compras"};
const COLORES=new Set(["ambito-salud","ambito-colegio","ambito-pagos","ambito-crianza","ambito-hogar","ambito-mascotas","ambito-tramites","ambito-compras"]);

export function ambitoEnHoy(a:Pick<Ambito,"id"|"nombre"|"color"|"icono"|"exige_plazo">):AmbitoEnHoy{
 return {id:a.id,nombre:a.nombre,color:COLORES.has(a.color)?`var(--${a.color})`:"var(--tinta-suave)",
  icono:Object.hasOwn(ICONOS,a.icono)?ICONOS[a.icono]:null,exigePlazo:a.exige_plazo};
}
export function personaEnHoy(p:Pick<PersonaACargo,"id"|"nombre"|"tipo"|"color">):PersonaEnHoy{
 return {id:p.id,nombre:p.nombre,color:colorPersona(p.color,p.tipo)};
}
/** Une la semana y mis vencidas sin repetir (una vencida de esta semana llega por las dos lecturas). */
export function unirTareas(...listas:readonly (readonly TareaHoy[])[]):TareaHoy[]{
 const porId=new Map<string,TareaHoy>();
 for(const l of listas)for(const t of l){const previa=porId.get(t.id);if(!previa||previa.revision<t.revision)porId.set(t.id,t);}
 return [...porId.values()];
}
