import {esUuid} from "../../core/usecases/personas-reales";

export type OpcionFamilia = {familia_id:string; nombre:string; href:string; actual:boolean};

/** Familias de la cuenta para elegir en «Cuenta»: orden alfabético estable y marca la última abierta. */
export function opcionesFamilia(familias:readonly {familia_id:string;nombre:string}[],ultima:string|undefined,sinNombre:string):OpcionFamilia[]{
 return familias
  .filter(f=>esUuid(f.familia_id))
  .map(f=>({familia_id:f.familia_id,nombre:f.nombre.trim()||sinNombre,href:"/familia/"+f.familia_id+"/hoy",actual:f.familia_id===ultima}))
  .sort((a,b)=>a.nombre.localeCompare(b.nombre,"es")||a.familia_id.localeCompare(b.familia_id));
}
