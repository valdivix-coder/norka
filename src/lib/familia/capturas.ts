import { cuentaActual, familiaDeCuenta } from "@/lib/familia/cuenta";
import { configuracion } from "@/lib/entrada/servidor";
import { listarCapturasPendientes } from "@/data/capturas-supabase";
import { SesionInvalida } from "@/core/domain/cuenta";
export async function capturasDeFamilia(familiaId:string){
  const cuenta=await cuentaActual();
  if(!cuenta) throw new SesionInvalida();
  const {yo}=await familiaDeCuenta(cuenta,familiaId);
  return listarCapturasPendientes({...configuracion(),familiaId,integranteId:yo.id});
}
