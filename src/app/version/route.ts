// Identificador de la compilación desplegada. El cliente lo compara con el suyo (REMO_COMPILACION, fijado al
// compilar) para saber si «tirar para actualizar» debe recargar con una versión nueva. No expone secretos.
export const dynamic = "force-dynamic";
export function GET() {
  return Response.json({ compilacion: process.env.REMO_COMPILACION ?? "local", region: process.env.VERCEL_REGION ?? "local" }, { headers: { "Cache-Control": "no-store" } });
}
