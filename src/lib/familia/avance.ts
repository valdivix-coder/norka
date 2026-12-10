import {cuentaActual,familiaDeCuenta} from "@/lib/familia/cuenta";
import {configuracion,reloj} from "@/lib/entrada/servidor";
import {listarTareasDelPeriodo} from "@/data/avance-supabase";
import {periodoSemana} from "@/core/usecases/avance";
import {fechaFamilia} from "@/core/usecases/recurrencia";
import {SesionInvalida} from "@/core/domain/cuenta";
import type {PersonaACargo} from "@/core/domain/familia";
import {presentarAvance,type AvanceEnPantalla} from "./avance-presentacion";
export type {AvanceEnPantalla};
/** Avance de la semana en curso (lunes a domingo, hora de Chile) para la pantalla Hoy. */
// Las tres lecturas corren en paralelo para no alargar la carga de Hoy; nada se devuelve
// si la persona no pertenece a la familia, porque se esperan todas antes de presentar.
export async function avanceDeFamilia(familiaId:string,personas:Promise<readonly Pick<PersonaACargo,"id"|"nombre"|"tipo"|"color">[]>):Promise<AvanceEnPantalla>{
 const cuenta=await cuentaActual();
 if(!cuenta)throw new SesionInvalida();
 const hoy=fechaFamilia(reloj.ahoraMs());
 const [,tareas,lista]=await Promise.all([familiaDeCuenta(cuenta,familiaId),
  listarTareasDelPeriodo({...configuracion(),familiaId,periodo:periodoSemana(hoy)}),personas]);
 return presentarAvance(tareas,hoy,lista);
}
