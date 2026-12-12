// Versión de la app para la propietaria: compara la compilación que corre en el teléfono con la publicada.
// No expone secretos: es el identificador de commit que Vercel fija al compilar (REMO_COMPILACION).
export type EstadoVersion = "comprobando" | "al_dia" | "nueva" | "sin_comprobar";

export function versionCorta(compilacion: string | null | undefined): string {
  if (!compilacion) return "—";
  if (compilacion.startsWith("local")) return "local";
  return /^[0-9a-f]{7,40}$/i.test(compilacion) ? compilacion.slice(0, 7) : "—";
}

export function estadoVersion(propia: string, publicada: string | null | undefined): EstadoVersion {
  if (!publicada) return "sin_comprobar";
  return publicada === propia ? "al_dia" : "nueva";
}

// Pregunta a /version cuál es la compilación publicada. Sin red o con error responde null (nunca lanza).
export async function leerVersionPublicada(buscar: typeof fetch = fetch): Promise<string | null> {
  try {
    const r = await buscar("/version", { cache: "no-store" });
    if (!r.ok) return null;
    const { compilacion } = (await r.json()) as { compilacion?: unknown };
    return typeof compilacion === "string" && compilacion.length > 0 && compilacion.length <= 80 ? compilacion : null;
  } catch {
    return null;
  }
}
