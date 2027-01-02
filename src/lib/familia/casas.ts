import {presentarCasas,type CasasEnPantalla} from "@/core/usecases/casas";
import {fechaFamilia} from "@/core/usecases/recurrencia";
import {leerCasas} from "@/data/casas-supabase";
import {configuracion,reloj} from "@/lib/entrada/servidor";
export async function casasDeFamilia(familiaId:string,cuentaId:string):Promise<CasasEnPantalla>{
 const {url,claveServicio}=configuracion();
 return presentarCasas(await leerCasas({url,claveServicio,familiaId,cuentaId}),fechaFamilia(reloj.ahoraMs()),cuentaId);
}
