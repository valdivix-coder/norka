import type { AlmacenFamilias } from "../../core/ports/familias";
import type { Reloj } from "../../core/ports/reloj";
import type { PermitirNuevaCuenta } from "../../core/usecases/entrar";
import { verInvitacion } from "../../core/usecases/familias";
import { esInvitado } from "../../core/usecases/laboratorio-remo";
import { rutaSiguiente } from "./cookies";
import { hashToken } from "./pkce";

const ORIGEN_PILOTO = "https://norka-git-fase-2-neuralia1.vercel.app";

// El retorno ya validó su origen canónico y el desafío PKCE. El enlace familiar
// viene de la cookie de retorno: nunca basta su forma; se comprueba en el almacén.
export function controlAltasPiloto(d: {
  origen: string;
  invitados: string | undefined;
  siguiente: string | undefined | null;
  almacenFamilias: () => AlmacenFamilias;
  reloj: Reloj;
}): PermitirNuevaCuenta | undefined {
  if (d.origen !== ORIGEN_PILOTO) return undefined;

  return async (perfil) => {
    if (!perfil.correoVerificado) return false;
    if (esInvitado(perfil.correo, d.invitados)) return true;
    const ruta = rutaSiguiente(d.siguiente);
    if (!ruta) return false;
    const codigo = ruta.slice("/invitacion/".length);
    const invitacion = await verInvitacion(await hashToken(codigo), d.almacenFamilias(), d.reloj);
    return invitacion?.vigente === true;
  };
}
