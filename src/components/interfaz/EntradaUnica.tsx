import {cookies} from "next/headers";
import {destinoInicial,COOKIE_ULTIMA_FAMILIA} from "@/lib/familia/destino-inicial";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { entrada, interfaz as m } from "@/mensajes/es-CL";
import { MarDeBienvenida } from "@/components/interfaz/MarDeBienvenida";
import { MarcaDelTema } from "@/components/interfaz/MarcaDelTema";
import { EtiquetaVersion } from "@/components/interfaz/EtiquetaVersion";
import s from "@/components/interfaz/interfaz.module.css";
import bienvenida from "@/components/interfaz/bienvenida.module.css";
import { proveedoresConfigurados } from "@/lib/entrada/proveedores";
import { rutaSiguiente } from "@/lib/entrada/cookies";
import { cuentaActual,almacenFamilias } from "@/lib/familia/cuenta";
type Props = { searchParams: Promise<{ code?: string; error?: string; siguiente?: string; medir?: string }>; portada?: boolean };

export async function EntradaUnica({ searchParams, portada = false }: Props) {
  const { code, error, siguiente, medir } = await searchParams;
  // Un código OAuth solo se canjea en el callback; nunca se reenvía.
  if (code || (portada && error)) redirect("/entrar?error=incompleto");
  const destino = rutaSiguiente(siguiente);
  const mensajeError = error && Object.hasOwn(entrada.errores, error)
    ? entrada.errores[error as keyof typeof entrada.errores]
    : error ? entrada.errores.incompleto : null;
  // Una sesión válida no necesita pasar de nuevo por Google.
  const cuenta = !mensajeError ? await cuentaActual() : null;
  if (cuenta) {
    const medicion=medir==="1"||medir==="0"?"?medir="+medir:"";
    if (destino) redirect(destino+medicion);
    const familias=await almacenFamilias().familiasDeCuenta(cuenta);
    const ultima=(await cookies()).get(COOKIE_ULTIMA_FAMILIA)?.value;
    redirect(destinoInicial(familias,ultima)+medicion);
  }
  const google = proveedoresConfigurados().includes("google");
  return (
    <main className={`${s.entrada} ${bienvenida.portada}`}>
      <div className={bienvenida.resplandor} aria-hidden="true" />
      <div className={bienvenida.hero}>
        <h1 className={bienvenida.saludo}>{m.bienvenida}</h1>
        <MarDeBienvenida>
          <MarcaDelTema pieza="firma-vertical" />
        </MarDeBienvenida>
        <p className={bienvenida.ancla}>{m.bienvenidaFrase}<br /><span>{m.bienvenidaCierre}</span></p>
        <p className={bienvenida.ayuda}>{m.bienvenidaAyuda}</p>
      </div>
      <div className={bienvenida.acciones}>
        {mensajeError && <p role="alert">{mensajeError}</p>}
        {google ? (
          <form action="/api/entrar/google" method="get">
            {destino && <input type="hidden" name="siguiente" value={destino} />}
            <button className={`${s.boton} ${s.entradaProveedor} ${s.ancho} ${bienvenida.acceso}`} type="submit">
              <Image src="/proveedores/google.svg" width={24} height={24} alt="" />
              {entrada.continuarCon("Google")}
            </button>
          </form>
        ) : <p className={s.suave}>{entrada.ningunProveedor}</p>}
        {google && <p className={bienvenida.pista}>{entrada.pistaLaboratorio}</p>}
        <p className={bienvenida.pista}>{entrada.bajada}</p>
        <div className={bienvenida.secundarios}>
          <Link className={`${s.boton} ${s.texto}`} href="/muestra/pantallas/hoy">{m.entrarMuestra}</Link>
          <Link className={`${s.boton} ${s.texto}`} href="/muestra">{m.verComponentes}</Link>
        </div>
      </div>
      <footer><EtiquetaVersion /></footer>
    </main>
  );
}
