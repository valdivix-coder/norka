"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Boton } from "@/components/interfaz/Elementos";
import { guardarFichaAccion, vincularFichaAccion } from "@/app/familia/pagos-acciones";
import { formatearMonto, formatearRut, prepararDatosFicha, TIPOS_CUENTA, type FichaPago } from "@/core/usecases/pagos";
import type { PagosDeFamilia } from "@/data/pagos-supabase";
import type { MotivoPago } from "@/core/ports/pagos";
import { pagos as m } from "@/mensajes/es-CL";
import s from "@/components/interfaz/interfaz.module.css";
import p from "./PagoTarea.module.css";

// 3.8 · Ficha de pago de una responsabilidad (prompt maestro §6.5). Se crea y se une en un solo paso,
// se edita campo por campo y se puede quitar sin borrarla. Nunca se registran los datos escritos.
const CAMPOS = ["nombre", "destinatario", "rut", "banco", "tipo_cuenta", "numero_cuenta", "correo", "monto_habitual", "enlace_portal"] as const;
type Campo = (typeof CAMPOS)[number];
type Formulario = Record<Campo, string>;
const VACIO: Formulario = { nombre: "", destinatario: "", rut: "", banco: "", tipo_cuenta: "", numero_cuenta: "", correo: "", monto_habitual: "", enlace_portal: "" };
function desdeFicha(f: FichaPago): Formulario {
  return { nombre: f.nombre, destinatario: f.destinatario ?? "", rut: f.rut ? formatearRut(f.rut) : "", banco: f.banco ?? "", tipo_cuenta: f.tipo_cuenta ?? "",
    numero_cuenta: f.numero_cuenta ?? "", correo: f.correo ?? "", monto_habitual: f.monto_habitual ? formatearMonto(f.monto_habitual).slice(2) : "", enlace_portal: f.enlace_portal ?? "" };
}
const ENTRADA: Partial<Record<Campo, { inputMode?: "numeric" | "email" | "url"; type?: string; autoComplete?: string }>> = {
  monto_habitual: { inputMode: "numeric" }, correo: { type: "email", inputMode: "email" }, enlace_portal: { type: "url", inputMode: "url" }, numero_cuenta: { inputMode: "numeric" },
};

export function FichaPagoGestion({ familiaId, cuentaId, responsabilidad, pagos, avisar }: {
  familiaId: string; cuentaId: string; responsabilidad: { id: string; revision: number }; pagos?: PagosDeFamilia;
  /** Usa el aviso de la hoja que la contiene: una hoja tiene un solo estado anunciado. */
  avisar: (texto: string) => void;
}) {
  const router = useRouter();
  const fichaId = pagos?.fichaDeResponsabilidad[responsabilidad.id];
  const ficha = fichaId ? pagos?.fichas.find(f => f.id === fichaId) : undefined;
  const [abierto, abrir] = useState(false);
  const [eligiendo, elegir] = useState(false);
  const [form, ponerForm] = useState<Formulario>(() => ficha ? desdeFicha(ficha) : VACIO);
  const [invalido, ponerInvalido] = useState<string | null>(null);
  const [ocupado, ocupar] = useState(false);
  // Un identificador por ficha nueva: reintentar no crea dos.
  const [nuevaId] = useState(() => crypto.randomUUID());
  if (!pagos) return null;

  const motivo = (x: MotivoPago) => x === "conflicto" ? m.conflicto : x === "datos" ? m.invalido.datos : m.error;
  async function guardar() {
    if (ocupado) return;
    // Solo lo que cambió; una ficha nueva lleva todo lo escrito.
    const base = ficha ? desdeFicha(ficha) : VACIO;
    const datos: Record<string, unknown> = {};
    for (const c of CAMPOS) if (form[c] !== base[c]) datos[c] = form[c].trim() === "" ? null : form[c];
    if (!Object.keys(datos).length) { abrir(false); return; }
    const prep = prepararDatosFicha(datos);
    if (!prep.ok) { ponerInvalido(prep.campo); avisar(m.invalido[prep.campo] ?? m.invalido.datos); return; }
    ponerInvalido(null); ocupar(true); avisar(m.guardando);
    try {
      // Se envía lo escrito (normalizado): la base vuelve a validar.
      const r = await guardarFichaAccion(familiaId, cuentaId, ficha
        ? { fichaId: ficha.id, revision: ficha.revision, datos: prep.datos }
        : { fichaId: nuevaId, revision: -1, datos: prep.datos, responsabilidad });
      if (!r.ok) { avisar(motivo(r.motivo)); return; }
      avisar(m.vinculada); abrir(false); router.refresh();
    } catch { avisar(m.error); } finally { ocupar(false); }
  }
  async function vincular(id: string | null) {
    if (ocupado) return;
    ocupar(true); avisar(m.guardando);
    try {
      const r = await vincularFichaAccion(familiaId, cuentaId, { responsabilidadId: responsabilidad.id, revision: responsabilidad.revision, fichaId: id });
      if (!r.ok) { avisar(motivo(r.motivo)); return; }
      avisar(id ? m.vinculada : m.quitada); elegir(false); router.refresh();
    } catch { avisar(m.error); } finally { ocupar(false); }
  }
  const otras = pagos.fichas.filter(f => f.id !== fichaId);

  return <fieldset className={p.ficha} data-ficha-pago={ficha ? ficha.id : ""}>
    <legend>{m.ficha}</legend>
    {ficha && !abierto && <p>{ficha.nombre}{ficha.monto_habitual ? ` · ${formatearMonto(ficha.monto_habitual)}` : ""}</p>}
    {!abierto && <div className={s.opciones}>
      <Boton disabled={ocupado} aria-expanded={abierto} onClick={() => { ponerForm(ficha ? desdeFicha(ficha) : VACIO); ponerInvalido(null); avisar(""); abrir(true); }}>{ficha ? m.editarFicha : m.crear}</Boton>
      {otras.length > 0 && <Boton disabled={ocupado} aria-expanded={eligiendo} onClick={() => elegir(!eligiendo)}>{m.usarFicha}</Boton>}
      {ficha && <Boton texto disabled={ocupado} onClick={() => void vincular(null)}>{m.quitar}</Boton>}
    </div>}
    {eligiendo && !abierto && <div className={s.opciones} role="group" aria-label={m.usarFicha}>
      {otras.map(f => <Boton key={f.id} className={s.opcion} disabled={ocupado} onClick={() => void vincular(f.id)}>{f.nombre}</Boton>)}
    </div>}
    {abierto && <form className={s.pila} onSubmit={e => { e.preventDefault(); void guardar(); }}>
      {CAMPOS.map(c => <label key={c} className={s.campo}><span>{m.campos[c]}</span>
        {c === "tipo_cuenta"
          ? <select className={s.entradaCampo} value={form[c]} aria-invalid={invalido === c} onChange={e => ponerForm({ ...form, [c]: e.target.value })}>
              <option value="">{m.sinTipo}</option>
              {TIPOS_CUENTA.map(t => <option key={t} value={t}>{m.tipos[t]}</option>)}
            </select>
          : <input className={s.entradaCampo} value={form[c]} required={c === "nombre"} aria-invalid={invalido === c} autoComplete="off"
              maxLength={c === "nombre" ? 80 : c === "correo" ? 254 : c === "enlace_portal" ? 500 : 100} {...ENTRADA[c]}
              onChange={e => ponerForm({ ...form, [c]: e.target.value })} />}
      </label>)}
      <p className={s.suave}>{m.aviso}</p>
      <div className={s.opciones}>
        <Boton principal type="submit" disabled={ocupado || !form.nombre.trim()}>{ocupado ? m.guardando : m.guardarFicha}</Boton>
        <Boton texto disabled={ocupado} onClick={() => abrir(false)}>{m.cancelar}</Boton>
      </div>
    </form>}
  </fieldset>;
}
