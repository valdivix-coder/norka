// Acceso destacado al examen de comprensión: título, avance de la familia y una barra fina. Sin datos sensibles.
import Link from "@/components/interfaz/Enlace";
import { examen as t } from "@/mensajes/es-CL";
import e from "./examen.module.css";

export function AccesoExamen({ href, total, titulo = t.entrada, ayuda = t.entradaAyuda }: { href: string; total: number | null; titulo?: string; ayuda?: string }) {
  return <Link className={e.acceso} href={href} prefetch={false} aria-label={total === null ? titulo : t.entradaEtiqueta(total)}>
    <p className={e.accesoTitulo}>{titulo}</p>
    <span className={e.accesoFlecha} aria-hidden="true">→</span>
    <p className={e.accesoTexto}>{total === null ? ayuda : `${ayuda} ${t.entradaBajada(total)}.`}</p>
    {total !== null && <span className={e.barra} aria-hidden="true"><span style={{ width: `${Math.min(total, 50) * 2}%` }} /></span>}
  </Link>;
}
