import {leerContextoComprension} from "@/data/comprension-supabase";
import {configuracion} from "@/lib/entrada/servidor";
import {ApodosIntegrante} from "@/components/familia/PersonasReales";
import {AjustesAvisosTelefono} from "@/components/familia/AvisosTelefono";
import {ajustesAvisos} from "@/lib/familia/avisos-telefono";
import {VersionApp} from "@/components/familia/VersionApp";
import {ContactoIntegrante} from "@/components/familia/ContactoFamilia";
import { ControlMedicionCaptura } from "@/lib/medicion-captura-web";
import { accesoLaboratorio } from "@/lib/familia/laboratorio";
import { laboratorio } from "@/mensajes/es-CL";
import { AccesoExamen } from "@/components/examen/AccesoExamen";
import { totalExamen } from "@/core/usecases/examen";
import { leerExamen } from "@/data/examen-supabase";
import Link from "@/components/interfaz/Enlace";
import { AjustesRecorrido, EncabezadoReal } from "@/components/familia/PantallaReal";
import { notFound, redirect } from "next/navigation";
import { CampoColor } from "@/components/interfaz/SelectorColor";
import { CampoTelefono } from "@/components/familia/CampoTelefono";
import s from "@/components/interfaz/interfaz.module.css";
import { NoEsIntegrante } from "@/core/domain/integrante";
import { verFamilia } from "@/core/usecases/familias";
import { almacenFamilias, cuentaActual } from "@/lib/familia/cuenta";
import { familia as m, interfaz as mi } from "@/mensajes/es-CL";
import { guardarPerfilAccion, type ClaveError } from "../../acciones";
import estilos from "../../familia.module.css";

export const metadata = { title: m.perfil.titulo };
const roles = ["madre", "padre", "cuidador", "abuelo", "tio", "otro"] as const;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function Perfil({
  params,
  searchParams,
}: {
  params: Promise<{ familiaId: string }>;
  searchParams: Promise<{ guardado?: string; error?: string }>;
}) {
  const { familiaId } = await params;
  const { guardado, error } = await searchParams;
  const cuenta = await cuentaActual();
  if (!cuenta) redirect("/entrar");
  if (!uuid.test(familiaId)) notFound();
  let yo, integrantes;
  let variasFamilias = false;
  try {
    ({ yo, integrantes } = await verFamilia(cuenta, familiaId, almacenFamilias()));
    variasFamilias = (await almacenFamilias().familiasDeCuenta(cuenta)).length > 1;
  } catch (e) {
    if (e instanceof NoEsIntegrante) notFound();
    throw e;
  }
  let apodos:string[]|null=null;
  let avanceExamen:number|null=null;
  const alTelefono=ajustesAvisos(familiaId,cuenta);
  const c={...configuracion(),familiaId,cuentaId:cuenta};
  await Promise.all([
    leerContextoComprension(c).then(ctx=>{apodos=ctx.integrantes.find(i=>i.id===yo.id)?.apodos??[];}).catch(()=>{/* El perfil sigue disponible. */}),
    leerExamen(c).then(e=>{avanceExamen=totalExamen(e.conteo);}).catch(()=>{/* El acceso se muestra sin avance. */}),
  ]);
  const telefono=await alTelefono;
  const mensajeError =
    error === "conflicto"
      ? m.perfil.conflicto
      : error && error in m.errores
        ? m.errores[error as ClaveError]
        : null;
  const laboratorioDisponible = (await accesoLaboratorio()).estado === "ok";
  const chile = yo.telefono?.startsWith("+569") && yo.telefono.length === 12;
  return (
    <section className={s.pila}>
      <EncabezadoReal pantalla="perfil" titulo={m.perfil.titulo} contexto={yo.nombre}/>
      {/* V8-8: acceso destacado al examen de comprensión (sin IA y sin crear tareas), con el avance de la familia. */}
      <AccesoExamen href={`/familia/${familiaId}/examen`} total={avanceExamen}/>
      {laboratorioDisponible && <Link className={s.boton} href="/laboratorio" prefetch={false}>{laboratorio.titulo}</Link>}
      {apodos!==null&&<ApodosIntegrante familiaId={familiaId} cuentaId={cuenta} integranteId={yo.id} iniciales={apodos}/>}
      <ContactoIntegrante id={yo.id}/>
      <ControlMedicionCaptura />
      <form action={guardarPerfilAccion} className={s.formulario}>
        <input type="hidden" name="familiaId" value={familiaId} />
        <input type="hidden" name="revision" value={yo.revision} />
        <CampoColor inicial={yo.color} ayuda={mi.colorAyuda} usados={integrantes.filter((i) => i.id !== yo.id).map((i) => ({ color: i.color, nombre: i.nombre }))} />
        <label className={s.campo}>
          <span>{mi.rol}</span>
          <select className={s.entradaCampo} name="rol" defaultValue={yo.rol_familiar}>
            {roles.map((r, i) => (
              <option key={r} value={r}>
                {mi.roles[i]}
              </option>
            ))}
          </select>
        </label>
        <label className={s.campo}>
          <span>{mi.etiquetaRol}</span>
          <input className={s.entradaCampo} name="etiqueta" maxLength={20} defaultValue={yo.rol_etiqueta ?? ""} autoComplete="off" />
        </label>
        <fieldset className={s.campo}>
          <legend className={s.leyendaCampo}>{m.crear.cumple}</legend>
          <div className={estilos.dosColumnas}>
            <input className={s.entradaCampo} name="cumple_dia" inputMode="numeric" maxLength={2} placeholder={m.crear.dia} aria-label={m.crear.dia} defaultValue={yo.cumple_dia ?? ""} />
            <select className={s.entradaCampo} name="cumple_mes" defaultValue={yo.cumple_mes ?? ""} aria-label={m.crear.mes}>
              <option value="">{m.crear.mes}</option>
              {m.meses.map((nombre, i) => (
                <option key={nombre} value={i + 1}>
                  {nombre}
                </option>
              ))}
            </select>
          </div>
        </fieldset>
        <CampoTelefono
          modoInicial={!yo.telefono || chile ? "chile" : "otro"}
          valorInicial={!yo.telefono ? "" : chile ? yo.telefono.slice(4) : yo.telefono}
        />
        {guardado && <p role="status">{m.perfil.guardado}</p>}
        {mensajeError && <p role="alert">{mensajeError}</p>}
        <button className={`${s.boton} ${s.principal} ${s.ancho}`} type="submit">
          {m.perfil.guardar}
        </button>
      </form>
      {variasFamilias && (
        <Link className={`${s.boton} ${s.ancho}`} href="/cuenta">
          {m.cuenta.cambiar}
        </Link>
      )}
      {telefono&&<AjustesAvisosTelefono familiaId={familiaId} cuentaId={cuenta} publica={telefono.publica} inicial={telefono.ajustes}/>}
      <VersionApp/>
      <AjustesRecorrido familiaId={familiaId} cuentaId={cuenta}/>
      <Link className={`${s.boton} ${s.texto}`} href={`/familia/${familiaId}`}>
        {m.perfil.volver}
      </Link>
    </section>
  );
}
