"use server";
// Laboratorio de Remo · L-3. Interpreta una frase con la IA. No crea tareas ni guarda la frase.
import { esUuid } from "@/core/usecases/personas-reales";
import { interpretarEnLaboratorio, type FamiliaLaboratorio } from "@/core/usecases/laboratorio-remo";
import { fechaHoyChile, filasDeLaboratorio, validarTextoLaboratorio } from "@/core/usecases/laboratorio-filas";
import { crearClienteLaboratorio, esFalloTransitorio } from "@/data/laboratorio-gemini";
import { accesoLaboratorio } from "@/lib/familia/laboratorio";
import { almacenFamilias } from "@/lib/familia/cuenta";
import { almacenFamiliaActual } from "@/lib/familia/servidor";

export type Catalogo = { personas: string[]; integrantes: string[]; ambitos: string[]; autor: string };
export type RespuestaLaboratorio =
  | { ok: true; filas: NonNullable<ReturnType<typeof filasDeLaboratorio>>; protegidos: number; modelo: string | null; catalogo: Catalogo }
  | { ok: false; motivo: "sin_clave" | "saturado" | "no_entendido" | "texto" | "sesion" | "fallo" };

export async function interpretarLaboratorioAccion(familiaId: string, texto: unknown): Promise<RespuestaLaboratorio> {
  try {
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
    return filas ? { ok: true, filas, protegidos: nombresProtegidos, modelo: cliente?.modeloUsado() ?? null, catalogo } : { ok: false, motivo: "no_entendido" };
  } catch (e) {
    // Solo una categoría técnica: nunca la frase, los nombres ni la respuesta.
    console.warn("laboratorio_interpretar", e instanceof Error ? e.message.slice(0, 60) : "desconocido");
    return { ok: false, motivo: esFalloTransitorio(e) ? "saturado" : "fallo" };
  }
}
