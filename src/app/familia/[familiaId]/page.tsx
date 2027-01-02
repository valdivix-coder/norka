import {rellenoPersona} from "@/core/usecases/color-persona";
import {leerContextoComprension} from "@/data/comprension-supabase";
import {configuracion} from "@/lib/entrada/servidor";
import {AvatarContacto} from "@/components/familia/ContactoFamilia";
import {calcularAvance,periodoSemana} from "@/core/usecases/avance";
import {gestionDeFamilia} from "@/lib/familia/gestion";
import Link from "@/components/interfaz/Enlace";
import { EncabezadoReal } from "@/components/familia/PantallaReal";
import { PersonasReales } from "@/components/familia/PersonasReales";
import { notFound, redirect } from "next/navigation";
import { FormularioInvitacion } from "@/components/familia/FormularioInvitacion";
import {Icono} from "@/components/Icono";
import s from "@/components/interfaz/interfaz.module.css";
import { NoEsIntegrante } from "@/core/domain/integrante";
import { familiaDeCuenta, cuentaActual } from "@/lib/familia/cuenta";
import { familia as m, interfaz as mi, plantillas as mp,gestionFamilia as mg,fechasClave as mf,casas as mk } from "@/mensajes/es-CL";
import estilos from "../familia.module.css";

export const metadata = { title: mi.familia };
const roles = ["madre", "padre", "cuidador", "abuelo", "tio", "otro"] as const;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function Familia({
  params,
}: {
  params: Promise<{ familiaId: string }>;
}) {
  const { familiaId } = await params;
  const cuenta = await cuentaActual();
  if (!cuenta) redirect("/entrar");
  if (!uuid.test(familiaId)) notFound();
  let datos;
  try {
    datos = await familiaDeCuenta(cuenta,familiaId);
  } catch (error) {
    if (error instanceof NoEsIntegrante) notFound();
    throw error;
  }
  const { familia, yo, integrantes } = datos;
  const gestion=await gestionDeFamilia(familiaId);
  const personas=[...gestion.personas,...gestion.personasArchivadas],ambitos=gestion.ambitos;
  const avance=calcularAvance(gestion.tareas,periodoSemana(gestion.hoy),gestion.hoy);
  const avances=Object.fromEntries(personas.map(p=>[p.id,avance.porPersona.get(p.id)??{alDia:0,proximas:0,vencidas:0}]));
  let apodos:Record<string,string[]>|undefined;
  try{const ctx=await leerContextoComprension({...configuracion(),familiaId,cuentaId:cuenta});apodos=Object.fromEntries([...ctx.personas,...ctx.integrantes].map(p=>[p.id,p.apodos]));}catch{/* La familia funciona sin el campo opcional. */}
  const rol = (r: string) => mi.roles[roles.indexOf(r as (typeof roles)[number])] ?? r;
  return (
    <section className={s.pila}>
      <EncabezadoReal pantalla="familia" contexto={familia.nombre}/>
      <PersonasReales apodos={apodos} cuentaId={cuenta} key={familiaId} familiaId={familiaId} iniciales={personas} ambitosIniciales={ambitos} avances={avances} />
      <Link className={s.boton} href={`/familia/${familiaId}/plantillas`}>{mp.agregar}</Link>

      <h2 className={s.seccionTitulo}>{m.ver.integrantes}</h2>
      <ul className={estilos.lista}>
        {integrantes.map((i) => (
          <li key={i.id} className={estilos.fila}>
            <AvatarContacto id={i.id}><span
              className={estilos.avatar}
              style={{ background: rellenoPersona(i.color) }}
              aria-hidden="true"
            >
              {i.nombre.charAt(0).toUpperCase()}
            </span></AvatarContacto>
            <div className={estilos.datos}>
              <strong>{i.nombre}</strong>
              <span className={s.suave}>
                {i.rol_etiqueta ?? rol(i.rol_familiar)} ·{" "}
                {i.participacion === "corresponsable" ? mi.corresponsable : mi.apoyo}
                {i.permiso === "administrador" ? ` · ${m.ver.administrador}` : ""}
              </span>
              <span className={s.suave}>
                {i.cuota_objetivo === null ? m.ver.sinCuota : m.ver.cuota(i.cuota_objetivo)}
              </span>
              <span className={estilos.fecha}>{i.telefono ?? m.ver.telefonoVacio}</span>
              {i.cumple_dia !== null && i.cumple_mes !== null && (
                <span className={s.suave}>
                  {i.cumple_dia} de {m.meses[i.cumple_mes - 1]}
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
      {/* Guía 10.8: Fechas clave, casas y Ajustes, como filas de lista. */}
      <div className={s.lista}>
        {([["fechas",mf.titulo],["casas",mk.titulo],["ajustes",mg.ajustes]] as const).map(([ruta,nombre])=><Link key={ruta} className={`${s.filaLista} ${s.enlaceFila}`} href={`/familia/${familiaId}/${ruta}`}>
          <span>{nombre}</span><Icono tipo="siguiente"/></Link>)}
      </div>
      <Link className={`${s.boton} ${s.ancho}`} href={`/familia/${familiaId}/perfil`}>
        {m.ver.tuPerfil}
      </Link>
      {yo.permiso === "administrador" ? (
        <FormularioInvitacion familiaId={familiaId} />
      ) : (
        <p className={s.suave}>{m.invitar.soloAdministrador}</p>
      )}
      <Link className={`${s.boton} ${s.texto}`} href="/cuenta">
        {mi.volver}
      </Link>
    </section>
  );
}
