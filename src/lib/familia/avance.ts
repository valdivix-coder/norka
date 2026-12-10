import {cuentaActual,almacenFamilias} from "@/lib/familia/cuenta";
import {configuracion,reloj} from "@/lib/entrada/servidor";
import {verFamilia} from "@/core/usecases/familias";
import {listarTareasDelPeriodo} from "@/data/avance-supabase";
import {periodoSemana} from "@/core/usecases/avance";
import {fechaFamilia} from "@/core/usecases/recurrencia";
import {SesionInvalida} from "@/core/domain/cuenta";
import type {PersonaACargo} from "@/core/domain/familia";
import {presentarAvance,type AvanceEnPantalla} from "./avance-presentacion";
export type {AvanceEnPantalla};
/** Avance de la semana en curso (lunes a domingo, hora de Chile) para la pantalla Hoy. */
export async function avanceDeFamilia(familiaId:string,personas:readonly Pick<PersonaACargo,"id"|"nombre"|"tipo"|"color">[]):Promise<AvanceEnPantalla>{
 const cuenta=await cuentaActual();
 if(!cuenta)throw new SesionInvalida();
 await verFamilia(cuenta,familiaId,almacenFamilias());
 const hoy=fechaFamilia(reloj.ahoraMs());
 const tareas=await listarTareasDelPeriodo({...configuracion(),familiaId,periodo:periodoSemana(hoy)});
 return presentarAvance(tareas,hoy,personas);
}
