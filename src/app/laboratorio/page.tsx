import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { EntradaLaboratorio } from "@/components/laboratorio/EntradaLaboratorio";
import { accesoLaboratorio } from "@/lib/familia/laboratorio";
import { laboratorio as t, mensajes } from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";

export const metadata = { title: `${t.titulo} · ${mensajes.marca}`, robots: { index: false, follow: false } };

// Solo cuentas invitadas. A las demás, la ruta responde como si no existiera.
export default async function Laboratorio(){
  const acceso=await accesoLaboratorio();
  if(acceso.estado==="sesion")redirect("/entrar");
  if(acceso.estado==="no")notFound();
  return <main className={s.entrada}>
    <div className={s.entradaSuperior}>
      <h1 className={s.entradaFrase}>{t.titulo}</h1>
      <p className={s.suave}>{t.invitacion}</p>
    </div>
    <div className={s.entradaInferior}>
      <EntradaLaboratorio familias={acceso.familias}/>
      <Link className={`${s.boton} ${s.texto}`} href="/cuenta">{t.volver}</Link>
    </div>
  </main>;
}
