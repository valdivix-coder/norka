import {esUuid} from "../../core/usecases/personas-reales";
export const COOKIE_ULTIMA_FAMILIA="remo-ultima-familia";
export function destinoInicial(familias:readonly {familia_id:string}[],ultima:string|undefined){
 const id=familias.length===1?familias[0].familia_id:ultima;
 return id&&esUuid(id)&&familias.some(f=>f.familia_id===id)?"/familia/"+id+"/hoy":"/cuenta";
}
