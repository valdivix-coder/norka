"use server";
// Laboratorio de Remo · L-3. Interpreta una frase con la IA. No crea tareas ni guarda la frase.
import { esUuid } from "@/core/usecases/personas-reales";
import { interpretarEnLaboratorio, type FamiliaLaboratorio } from "@/core/usecases/laboratorio-remo";
import { fechaHoyChile, filasDeLaboratorio, validarTextoLaboratorio } from "@/core/usecases/laboratorio-filas";
import { crearClienteLaboratorio, esFalloTransitorio } from "@/data/laboratorio-gemini";
import { accesoLaboratorio } from "@/lib/familia/laboratorio";
import { almacenFamilias } from "@/lib/familia/cuenta";
import { almacenFamiliaActual } from "@/lib/familia/servidor";
import { configuracion } from "@/lib/entrada/servidor";
import { evaluacionLaboratorio, indicadores, resumirEvaluacion } from "@/core/usecases/laboratorio-evaluacion";
import { evaluacionesRecientes, guardarEvaluacionLaboratorio, registrarLatenciaRecibo } from "@/data/laboratorio-evaluaciones-supabase";
import { VERSION_LABORATORIO } from "@/data/laboratorio-gemini";

export type Catalogo = { personas: string[]; integrantes: string[]; ambitos: string[]; autor: string };
export type RespuestaLaboratorio =
  | { ok: true; filas: NonNullable<ReturnType<typeof filasDeLaboratorio>>; protegidos: number; modelo: string | null; catalogo: Catalogo; version: string; interpretacionMs: number; ensayoId: string }
  | { ok: false; motivo: "sin_clave" | "saturado" | "no_entendido" | "texto" | "sesion" | "fallo" };

export async function interpretarLaboratorioAccion(familiaId: string, texto: unknown): Promise<RespuestaLaboratorio> {
  try {
    const inicio = performance.now();
    const limpio = validarTextoLaboratorio(texto);
    if (!limpio) return { ok: false, motivo: "texto" };
    if (!esUuid(familiaId)) return { ok: false, motivo: "sesion" };
    const acceso = await accesoLaboratorio();
    if (acceso.estado !== "ok" || !acceso.familias.some((f) => f.id === familiaId)) return { ok: false, motivo: "sesion" };
    const almacen = await almacenFamiliaActual(familiaId);
    const [personas, ambitos, integrantes] = await Promise.all([
      almacen.listar("personas_a_cargo"), almacen.listar("ambitos"), almacenFamilias().listarIntegrantes(familiaId),
    ]);
    const yo = integrantes.find((i) => i.cuenta_id === acceso.cuentaId);
    const familia: FamiliaLaboratorio = {
      fecha: fechaHoyChile(), zona_horaria: "America/Santiago",
      personas_a_cargo: personas.filter((p) => !p.archivada_en).map((p) => p.nombre),
      integrantes: integrantes.map((i) => i.nombre), autor: yo?.nombre ?? "", ambitos: ambitos.map((a) => a.nombre),
    };
    let crearCliente;
    try { crearCliente = crearClienteLaboratorio(); }
    catch (e) { if (e instanceof Error && e.message === "LABORATORIO_SIN_CLAVE") return { ok: false, motivo: "sin_clave" }; throw e; }
    let cliente: { modeloUsado(): string | null } | undefined;
    const { resultado, nombresProtegidos } = await interpretarEnLaboratorio({
      texto: limpio, familia, correo: acceso.correo, invitados: process.env.LABORATORIO_INVITADOS,
      crearCliente: (corpus) => { const c = crearCliente(corpus); cliente = c; return c; },
    });
    const filas = filasDeLaboratorio(resultado, limpio);
    const catalogo: Catalogo = { personas: familia.personas_a_cargo, integrantes: familia.integrantes, ambitos: familia.ambitos, autor: familia.autor };
    return filas ? { ok: true, filas, protegidos: nombresProtegidos, modelo: cliente?.modeloUsado() ?? null, catalogo, version: VERSION_LABORATORIO, ensayoId: crypto.randomUUID(), interpretacionMs: Math.round(performance.now()-inicio) } : { ok: false, motivo: "no_entendido" };
  } catch (e) {
    // Solo una categoría técnica: nunca la frase, los nombres ni la respuesta.
    console.warn("laboratorio_interpretar", e instanceof Error ? e.message.slice(0, 60) : "desconocido");
    return { ok: false, motivo: esFalloTransitorio(e) ? "saturado" : "fallo" };
  }
}

export type RespuestaGuardar = { ok: true; indicador: ReturnType<typeof indicadores> | null; guardadoMs: number; reciboVerificado: boolean } | { ok: false };

// L-4: guarda lo que entendió Remo, lo que quedó tras corregir y la calificación. No crea tareas reales.
export async function guardarEvaluacionAccion(datos: unknown): Promise<RespuestaGuardar> {
  try {
    const e = evaluacionLaboratorio.parse(datos);
    if (e.final.some((f) => !e.estados[f.id])) return { ok: false };
    const acceso = await accesoLaboratorio();
    if (acceso.estado !== "ok" || !acceso.familias.some((f) => f.id === e.familiaId)) return { ok: false };
    const r = resumirEvaluacion(e.propuesta, e.final, e.estados);
    const { url, claveServicio } = configuracion();
    const recibo = await guardarEvaluacionLaboratorio({ url, claveServicio }, {
      id: e.ensayoId, familia_id: e.familiaId, cuenta_id: acceso.cuentaId, version_prompt: e.medicion?.version ?? VERSION_LABORATORIO, modelo: e.modelo,
      texto: e.texto, propuesta: e.propuesta, final: r.final.map((f,i)=>i===0&&e.medicion?{...f,medicion:e.medicion}:f), veredicto: e.veredicto, falto: e.falto.trim() || null,
      tareas: r.tareas, tareas_corregidas: r.tareas_corregidas, campos_corregidos: r.campos_corregidos, descartadas: r.descartadas,
    });
    // La telemetría posterior al recibo es auxiliar; no convierte un guardado válido en error.
    if(e.ensayoId&&recibo.reciboVerificado){
      try { await registrarLatenciaRecibo({url,claveServicio},{id:e.ensayoId,cuenta_id:acceso.cuentaId,familia_id:e.familiaId},recibo.guardadoMs); }
      catch { /* la evaluación ya está guardada */ }
    }
    // Una lectura fallida no invalida un guardado confirmado.
    try { return { ok: true, ...recibo, indicador: indicadores(await evaluacionesRecientes({ url, claveServicio }, acceso.cuentaId,e.familiaId)) }; }
    catch { return { ok: true, ...recibo, indicador: null }; }
  } catch (error) {
    console.warn("laboratorio_guardar", error instanceof Error ? error.message.slice(0, 60) : "desconocido");
    return { ok: false };
  }
}
