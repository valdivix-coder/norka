"use server";
import {cookies} from "next/headers";
import {cuentaActual,almacenFamilias} from "../../lib/familia/cuenta";
import {COOKIE_ULTIMA_FAMILIA} from "../../lib/familia/destino-inicial";
import {opcionesCookie} from "../../lib/entrada/cookies";
import {esUuid} from "../../core/usecases/personas-reales";

export async function recordarFamiliaAccion(familiaId:string,cuentaEsperada:string){
 if(!esUuid(familiaId))return;
 const cuenta=await cuentaActual();
 if(!cuenta||cuenta!==cuentaEsperada)return;
 const familias=await almacenFamilias().familiasDeCuenta(cuenta);
 if(!familias.some(f=>f.familia_id===familiaId))return;
 const jar=await cookies();
 if(jar.get(COOKIE_ULTIMA_FAMILIA)?.value===familiaId)return;
 jar.set(COOKIE_ULTIMA_FAMILIA,familiaId,
   opcionesCookie(process.env.NODE_ENV==="production","/",180*24*60*60));
}
