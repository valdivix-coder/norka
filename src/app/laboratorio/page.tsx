import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { EntradaLaboratorio } from "@/components/laboratorio/EntradaLaboratorio";
import { MarcaDelTema } from "@/components/interfaz/MarcaDelTema";
import { accesoLaboratorio } from "@/lib/familia/laboratorio";
import { laboratorio as t, mensajes } from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
import l from "@/components/laboratorio/laboratorio.module.css";

export const metadata = { title: `${t.titulo} · ${mensajes.marca}`, robots: { index: false, follow: false } };

// Solo cuentas invitadas. A las demás, la ruta responde como si no existiera.
export default async function Laboratorio(){
  const acceso=await accesoLaboratorio();
  if(acceso.estado==="sesion")redirect("/entrar");
  if(acceso.estado==="no")notFound();
  return <main className={`${s.entrada} ${l.pagina}`}>
    <header className={l.cabecera}>
      <div className={l.logoLaboratorio}><MarcaDelTema pieza="logotipo"/></div>
      <Link className={l.insignia} href="/cuenta">{t.volver}</Link>
    </header>
    <div className={l.bloque}>
      <p className={s.contexto}>{t.titulo}</p>
      <h1 className={l.titulo}>{t.invitacion}</h1>
    </div>
    <EntradaLaboratorio familias={acceso.familias}/>
  </main>;
}
