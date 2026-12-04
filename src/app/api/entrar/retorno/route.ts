import { NextResponse, type NextRequest } from "next/server";
import { esProveedor } from "@/lib/entrada/proveedores";
import { origenEntrada } from "@/lib/entrada/origen";
import { procesarRetorno } from "@/lib/entrada/retorno";
import { dependencias } from "@/lib/entrada/servidor";
import { controlAltasPiloto } from "@/lib/entrada/altas-piloto";
import { almacenFamilias } from "@/lib/familia/cuenta";
import {
  COOKIE_ENTRADA,
  COOKIE_SESION,
  COOKIE_SIGUIENTE,
  opcionesCookie,
  rutaSiguiente,
} from "@/lib/entrada/cookies";

// Vuelta desde Supabase Auth. Abre la sesión propia y descarta todo lo del proveedor.
export async function GET(request: NextRequest) {
  const seguro = request.nextUrl.protocol === "https:";
  const [proveedor, modo, verificador] =
    request.cookies.get(COOKIE_ENTRADA)?.value.split(".") ?? [];
  const ir = (ruta: string) => {
    const r = NextResponse.redirect(new URL(ruta, request.nextUrl.origin));
    r.headers.set("Cache-Control", "no-store");
    r.headers.set("Referrer-Policy", "no-referrer");
    r.cookies.set(COOKIE_ENTRADA, "", opcionesCookie(seguro, "/api/entrar", 0));
    r.cookies.set(COOKIE_SIGUIENTE, "", opcionesCookie(seguro, "/api/entrar", 0));
    return r;
  };
  try {
    if (origenEntrada(request.nextUrl.origin) !== request.nextUrl.origin)
      return ir("/entrar?error=incompleto");
    if (!proveedor || !esProveedor(proveedor) || !verificador)
      return ir("/entrar?error=incompleto");

    const deps = dependencias();
    const siguiente = rutaSiguiente(request.cookies.get(COOKIE_SIGUIENTE)?.value);
    const resultado = await procesarRetorno(
      {
        proveedor,
        modo: modo === "unir" ? "unir" : "entrar",
        parametros: request.nextUrl.searchParams,
        verificador,
        tokenSesionActual: request.cookies.get(COOKIE_SESION)?.value,
      },
      {
        ...deps,
        permitirNuevaCuenta: controlAltasPiloto({
          origen: request.nextUrl.origin,
          invitados: process.env.LABORATORIO_INVITADOS,
          siguiente,
          almacenFamilias,
          reloj: deps.reloj,
        }),
      },
    );

    if (resultado.tipo === "error") return ir(`/entrar?error=${resultado.codigo}`);
    if (resultado.tipo === "unida") return ir("/cuenta?unida=1");
    const respuesta = ir(siguiente ?? "/cuenta");
    respuesta.cookies.set(
      COOKIE_SESION,
      resultado.tokenSesion,
      opcionesCookie(
        seguro,
        "/",
        Math.floor((resultado.caduca_en_ms - Date.now()) / 1000),
      ),
    );
    return respuesta;
  } catch {
    return ir("/entrar?error=fallo");
  }
}
