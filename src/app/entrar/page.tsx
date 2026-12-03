import Image from "next/image";
import { entrada as m } from "@/mensajes/es-CL";
import { Marca } from "@/components/marca/Marca";
import s from "@/components/interfaz/interfaz.module.css";
import bienvenida from "@/components/interfaz/bienvenida.module.css";
import { proveedoresConfigurados } from "@/lib/entrada/proveedores";
import { rutaSiguiente } from "@/lib/entrada/cookies";

export const metadata = { title: m.titulo };

type Props = { searchParams: Promise<{ error?: string; siguiente?: string }> };

export default async function Entrar({ searchParams }: Props) {
  const { error, siguiente } = await searchParams;
  const destino = rutaSiguiente(siguiente);
  const mensajeError =
    error && error in m.errores
      ? m.errores[error as keyof typeof m.errores]
      : null;
  // Solo Google tiene su recurso oficial en el proyecto; Apple y Facebook se suman con el suyo.
  const google = proveedoresConfigurados().includes("google");
  return (
    <main className={`${s.entrada} ${s.entradaAcceso} ${bienvenida.login}`}>
      <div className={s.entradaSuperior}>
        <h1 className={bienvenida.saludo}>{m.titulo}</h1>
        <div className={`${s.entradaMarca} ${bienvenida.firma}`}>
          <Marca pieza="firma-vertical" fondo="noche" />
        </div>
        <p className={s.entradaFrase}>{m.fraseAncla}<br /><span>{m.fraseAnclaCierre}</span></p>
      </div>
      <div className={`${s.entradaInferior} ${bienvenida.acciones}`}>
        {mensajeError && <p role="alert">{mensajeError}</p>}
        {google ? (
          <form action="/api/entrar/google" method="get">
            {destino && <input type="hidden" name="siguiente" value={destino} />}
            <button className={`${s.boton} ${s.entradaProveedor} ${s.ancho}`} type="submit">
              <Image src="/proveedores/google.svg" width={24} height={24} alt="" />
              {m.continuarCon("Google")}
            </button>
          </form>
        ) : (
          <p className={s.suave}>{m.ningunProveedor}</p>
        )}
        {google && <p className={bienvenida.pista}>{m.pistaLaboratorio}</p>}
        <p className={s.entradaLegal}>{m.bajada}</p>
      </div>
      <div className={s.entradaAgua} aria-hidden="true" />
    </main>
  );
}
