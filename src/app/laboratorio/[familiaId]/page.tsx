import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { accesoLaboratorio } from "@/lib/familia/laboratorio";
import { CapturaLaboratorio } from "@/components/laboratorio/CapturaLaboratorio";
import { MarcaDelTema } from "@/components/interfaz/MarcaDelTema";
import { laboratorio as t, mensajes } from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
import l from "@/components/laboratorio/laboratorio.module.css";
import { PanelAprendizaje } from "@/components/laboratorio/PanelAprendizaje";
import { resumirAprendizaje } from "@/core/usecases/laboratorio-aprendizaje";
import { evaluacionesParaAprendizaje } from "@/data/laboratorio-evaluaciones-supabase";
import { configuracion } from "@/lib/entrada/servidor";

// Las acciones de esta página pueden reintentar con otros modelos de Gemini: se les da hasta 60 s.
export const maxDuration = 60;

export const metadata = { title: `${t.titulo} · ${mensajes.marca}`, robots: { index: false, follow: false } };

// Comprueba invitación y pertenencia a la familia. Lo que se confirma aquí es simulado: no crea tareas reales.
export default async function LaboratorioFamilia({params}:{params:Promise<{familiaId:string}>}){
  const {familiaId}=await params;
  const acceso=await accesoLaboratorio();
  if(acceso.estado==="sesion")redirect("/entrar");
  if(acceso.estado==="no")notFound();
  const familia=acceso.familias.find(f=>f.id===familiaId);
  if(!familia)notFound();
  let grupos:ReturnType<typeof resumirAprendizaje>|null=null;
  try { grupos=resumirAprendizaje(await evaluacionesParaAprendizaje(configuracion(),acceso.cuentaId,familiaId)); } catch { /* El panel no bloquea la captura. */ }
  return <main className={`${s.entrada} ${l.pagina}`}>
    <header className={l.cabecera}>
      <div className={l.logoLaboratorio}><MarcaDelTema pieza="logotipo"/></div>
      <Link className={l.insignia} href="/laboratorio" aria-label={t.elegirFamilia}><span className={l.punto}/>{familia.nombre}</Link>
    </header>
    <div className={l.bloque}>
      <p className={s.contexto}>{t.titulo}</p>
      <p className={l.bajada}>{t.simulado}</p>
    </div>
    <CapturaLaboratorio familiaId={familiaId}/>
    <PanelAprendizaje grupos={grupos}/>
  </main>;
}
