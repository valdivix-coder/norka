import {cuentaActual,familiaDeCuenta} from "@/lib/familia/cuenta";
import {configuracion} from "@/lib/entrada/servidor";
import {listarParaBuscar,type DatosBuscables} from "@/data/buscar-supabase";
import {SesionInvalida} from "@/core/domain/cuenta";
import type {PersonaACargo} from "@/core/domain/familia";
import {indiceBuscar,type EntradaBuscar} from "./buscar-presentacion";
export type {EntradaBuscar};
type PersonaVisible=Pick<PersonaACargo,"id"|"nombre"|"tipo"|"color"|"cumple_dia"|"cumple_mes">;
/** Índice de Buscar de la familia de la sesión. Si tareas o responsabilidades fallan, se busca igual
 *  entre personas a cargo, integrantes y cumpleaños, y la pantalla lo avisa (`completo:false`). */
export async function indiceDeFamilia(familiaId:string,personas:Promise<readonly PersonaVisible[]>)
 :Promise<{entradas:EntradaBuscar[];disponible:boolean;incompleto:boolean}>{
 const cuenta=await cuentaActual();
 if(!cuenta)throw new SesionInvalida();
 const [{integrantes},lista,datos]=await Promise.all([familiaDeCuenta(cuenta,familiaId),personas,
  listarParaBuscar({...configuracion(),familiaId}).catch(():DatosBuscables|null=>null)]);
 const entradas=indiceBuscar("/familia/"+familiaId,lista,
  integrantes.map(i=>({id:i.id,nombre:i.nombre,cumple_dia:i.cumple_dia,cumple_mes:i.cumple_mes})),datos);
 return {entradas,disponible:datos!==null,incompleto:!!datos?.incompleto};
}
