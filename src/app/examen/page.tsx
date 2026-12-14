import { redirect } from "next/navigation";
import { AccesoExamen } from "@/components/examen/AccesoExamen";
import { MarcaDelTema } from "@/components/interfaz/MarcaDelTema";
import { totalExamen } from "@/core/usecases/examen";
import { leerExamen } from "@/data/examen-supabase";
import { configuracion } from "@/lib/entrada/servidor";
import { almacenFamilias, cuentaActual } from "@/lib/familia/cuenta";
import { examen as t, mensajes } from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
import e from "@/components/examen/examen.module.css";

export const metadata = { title: `${t.titulo} · ${mensajes.marca}` };

// Acceso directo «/examen»: lleva al examen de la familia correcta con un solo enlace.
// Sin sesión, a Entrar. Con una familia, directo. Con varias: la única que ya tiene frases o, si no, se elige.
export default async function AccesoDirectoExamen() {
  const cuenta = await cuentaActual();
  if (!cuenta) redirect("/entrar");
  const familias = await almacenFamilias().familiasDeCuenta(cuenta);
  if (familias.length === 0) redirect("/cuenta");
  const destino = (id: string) => `/familia/${id}/examen`;
  if (familias.length === 1) redirect(destino(familias[0].familia_id));
  const avances = await Promise.all(familias.map(async f => {
    try { return totalExamen((await leerExamen({ ...configuracion(), familiaId: f.familia_id, cuentaId: cuenta })).conteo); } catch { return null; }
  }));
  const conFrases = familias.filter((_, i) => (avances[i] ?? 0) > 0);
  if (conFrases.length === 1) redirect(destino(conFrases[0].familia_id));
  return <main className={s.entrada}>
    <div className={s.entradaSuperior}>
      <div className={s.firmaCuenta}><MarcaDelTema pieza="logotipo" /></div>
      <h1 className={s.entradaFrase}>{t.elegirFamilia}</h1>
      <p className={s.suave}>{t.elegirAyuda}</p>
    </div>
    <div className={s.entradaInferior}>
      <ul className={e.familias}>{familias.map((f, i) => <li key={f.familia_id}>
        <AccesoExamen href={destino(f.familia_id)} total={avances[i]} titulo={f.nombre || t.titulo} ayuda={t.titulo + "."} />
      </li>)}</ul>
    </div>
  </main>;
}
