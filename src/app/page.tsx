import Link from "next/link";
import { redirect } from "next/navigation";
import { interfaz as m } from "@/mensajes/es-CL";
import { MarcaDelTema } from "@/components/interfaz/MarcaDelTema";
import s from "@/components/interfaz/interfaz.module.css";
import { nombreInstalado } from "@/lib/marca-instalacion";
export const metadata = { title: nombreInstalado, description: m.descripcion };
export default async function Entrada({searchParams}: {searchParams: Promise<{code?:string;error?:string}>}) {
  const retorno = await searchParams;
  // Si Auth cae en la raíz en vez de su callback, no se canjea ni reenvía el código.
  if (retorno.code || retorno.error) redirect("/entrar?error=incompleto");
  return (
    <main className={s.entrada}>
      <div className={s.resplandor} aria-hidden="true" />
      <div className={s.entradaSuperior}>
        <p className={s.contexto}>{m.entradaRealPie}</p>
        <div className={s.entradaMarca}>
          <MarcaDelTema pieza="firma-vertical" />
        </div>
        <h1 className={s.entradaFrase}>{m.descripcion}</h1>
      </div>
      <div className={s.entradaInferior}>
        <p className={s.suave}>{m.entradaRealAyuda}</p>
        <Link className={`${s.boton} ${s.principal}`} href="/cuenta">
          {m.entrarConCuenta}
        </Link>
        <Link className={`${s.boton} ${s.texto}`} href="/muestra/pantallas/hoy">
          {m.entrarMuestra}
        </Link>
        <Link className={`${s.boton} ${s.texto}`} href="/muestra">
          {m.verComponentes}
        </Link>
      </div>
    </main>
  );
}
