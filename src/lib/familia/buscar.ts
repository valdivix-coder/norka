import {cuentaActual,familiaDeCuenta} from "@/lib/familia/cuenta";
import {configuracion} from "@/lib/entrada/servidor";
import {listarParaBuscar,type DatosBuscables} from "@/data/buscar-supabase";
import {leerPagos,type PagosDeFamilia} from "@/data/pagos-supabase";
import {SesionInvalida} from "@/core/domain/cuenta";
import type {PersonaACargo} from "@/core/domain/familia";
import {fechasDeFamilia} from "./fechas";
import {indiceBuscar,type EntradaBuscar} from "./buscar-presentacion";
export type {EntradaBuscar};
type PersonaVisible=Pick<PersonaACargo,"id"|"nombre"|"tipo"|"color"|"cumple_dia"|"cumple_mes">;
/** Índice de Buscar de la familia de la sesión. Si tareas o responsabilidades fallan, se busca igual
 *  entre personas a cargo, integrantes y cumpleaños, y la pantalla lo avisa (`completo:false`). */
export async function indiceDeFamilia(familiaId:string,personas:Promise<readonly PersonaVisible[]>)
 :Promise<{entradas:EntradaBuscar[];disponible:boolean;incompleto:boolean}>{
 const cuenta=await cuentaActual();
 if(!cuenta)throw new SesionInvalida();
 const [{integrantes},lista,datos,pagos,fechas]=await Promise.all([familiaDeCuenta(cuenta,familiaId),personas,
  listarParaBuscar({...configuracion(),familiaId}).catch(():DatosBuscables|null=>null),
  // 3.8: sin fichas legibles, Buscar sigue con lo demás.
  leerPagos({...configuracion(),familiaId}).catch(():PagosDeFamilia|null=>null),
  // 5.5: sin fechas legibles, Buscar sigue con los cumpleaños.
  fechasDeFamilia(familiaId,cuenta).catch(()=>null)]);
 const entradas=indiceBuscar("/familia/"+familiaId,lista,
  integrantes.map(i=>({id:i.id,nombre:i.nombre,cumple_dia:i.cumple_dia,cumple_mes:i.cumple_mes})),datos,
  (pagos?.fichas??[]).map(({id,nombre,destinatario,monto_habitual})=>({id,nombre,destinatario,monto_habitual})),
  (fechas?.filas??[]).flatMap(f=>f.grupo!=="cumpleanos"&&f.activa?[{id:f.id,titulo:f.titulo,fecha:f.fecha}]:[]));
 return {entradas,disponible:datos!==null,incompleto:!!datos?.incompleto};
}
