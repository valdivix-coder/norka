import Link from "next/link";
import { redirect } from "next/navigation";
import { entrada, interfaz as m } from "@/mensajes/es-CL";
import { MarDeBienvenida } from "@/components/interfaz/MarDeBienvenida";
import { MarcaDelTema } from "@/components/interfaz/MarcaDelTema";
import s from "@/components/interfaz/interfaz.module.css";
import bienvenida from "@/components/interfaz/bienvenida.module.css";
import { metadatosDePortada } from "@/lib/marca-compartir";
export const metadata = metadatosDePortada();
export default async function Entrada({searchParams}: {searchParams: Promise<{code?:string;error?:string}>}) {
  const retorno = await searchParams;
  // Si Auth cae en la raíz en vez de su callback, no se canjea ni reenvía el código.
  if (retorno.code || retorno.error) redirect("/entrar?error=incompleto");
  return (
    <main className={`${s.entrada} ${bienvenida.portada}`}>
      <div className={bienvenida.resplandor} aria-hidden="true" />
      <div className={bienvenida.hero}>
        <h1 className={bienvenida.saludo}>{m.bienvenida}</h1>
        <div className={bienvenida.firma}>
          <MarcaDelTema pieza="firma-vertical" />
          <MarDeBienvenida />
        </div>
        <p className={bienvenida.ancla}>{m.bienvenidaFrase}<br /><span>{m.bienvenidaCierre}</span></p>
        <p className={bienvenida.ayuda}>{m.bienvenidaAyuda}</p>
      </div>
      <div className={bienvenida.acciones}>
        <Link className={`${s.boton} ${s.principal} ${bienvenida.acceso}`} href="/cuenta">
          {m.entrarConCuenta}
        </Link>
        <p className={bienvenida.pista}>{entrada.pistaLaboratorio}</p>
        <div className={bienvenida.secundarios}>
          <Link className={`${s.boton} ${s.texto}`} href="/muestra/pantallas/hoy">{m.entrarMuestra}</Link>
          <Link className={`${s.boton} ${s.texto}`} href="/muestra">{m.verComponentes}</Link>
        </div>
      </div>
    </main>
  );
}
