import { cookies } from "next/headers";
import { validarSesion } from "../../core/usecases/sesion";
import { entradaLaboratorio } from "../../core/usecases/laboratorio-remo";
import { COOKIE_SESION } from "../entrada/cookies";
import { hashToken } from "../entrada/pkce";
import { almacenes, reloj } from "../entrada/servidor";
import { almacenFamilias } from "./cuenta";

// L-2: la cuenta y su correo salen de la cookie de sesión; la lista de invitados, de LABORATORIO_INVITADOS.
// Devuelve null sin sesión ("sesion") o si la cuenta no está invitada ("no").
export async function accesoLaboratorio(){
  const token=(await cookies()).get(COOKIE_SESION)?.value;
  if(!token||!/^[A-Za-z0-9_-]{43}$/.test(token))return {estado:"sesion" as const};
  try{
    const almacen=almacenes();
    const {cuenta_id}=await validarSesion(await hashToken(token),almacen,reloj);
    const cuenta=await almacen.buscarCuenta(cuenta_id);
    if(!cuenta)return {estado:"sesion" as const};
    const entrada=entradaLaboratorio(cuenta.correo,process.env.LABORATORIO_INVITADOS,await almacenFamilias().familiasDeCuenta(cuenta_id));
    return entrada?{estado:"ok" as const,cuentaId:cuenta_id,correo:cuenta.correo,...entrada}:{estado:"no" as const};
  }catch{return {estado:"sesion" as const};}
}
