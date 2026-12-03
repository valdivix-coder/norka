import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { accesoLaboratorio } from "@/lib/familia/laboratorio";
import { laboratorio as t, mensajes } from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";

export const metadata = { title: `${t.titulo} · ${mensajes.marca}`, robots: { index: false, follow: false } };

// L-2: comprueba invitación y pertenencia a la familia. La captura del laboratorio llega en L-3.
export default async function LaboratorioFamilia({params}:{params:Promise<{familiaId:string}>}){
  const {familiaId}=await params;
  const acceso=await accesoLaboratorio();
  if(acceso.estado==="sesion")redirect("/entrar");
  if(acceso.estado==="no")notFound();
  const familia=acceso.familias.find(f=>f.id===familiaId);
  if(!familia)notFound();
  return <main className={s.entrada}>
    <div className={s.entradaSuperior}>
      <p className={s.contexto}>{t.titulo}</p>
      <h1 className={s.entradaFrase}>{familia.nombre}</h1>
      <p className={s.suave}>{t.capturaPronto}</p>
      <p className={s.suave}>{t.simulado}</p>
    </div>
    <div className={s.entradaInferior}>
      <Link className={`${s.boton} ${s.texto}`} href="/laboratorio">{t.volver}</Link>
    </div>
  </main>;
}
