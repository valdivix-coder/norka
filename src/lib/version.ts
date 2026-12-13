// Única fuente de la versión visible. Para publicar otra versión, cambia solo estos dos valores.
export const VERSION_REMO = { numero: "1.15", fecha: "2026-12-13" } as const;

/** Compilación real (siete caracteres del commit que publicó Vercel; «local» en desarrollo). Cambia sola en cada publicación. */
export function compilacionCorta(c: string | undefined = process.env.REMO_COMPILACION): string {
  if (!c || c.startsWith("local")) return "local";
  return /^[0-9a-f]{7,40}$/i.test(c) ? c.slice(0, 7) : "local";
}

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"] as const;

/** «2026-12-05» → «5 dic 2026». Sin barras y sin depender de la configuración regional del servidor. */
export function fechaCorta(iso: string): string {
  const [anio, mes, dia] = iso.split("-").map(Number);
  return `${dia} ${MESES[mes - 1]} ${anio}`;
}

// Retirar los controles de medición del piloto al cerrar las pruebas.
export const MOSTRAR_PRUEBAS_CAPTURA = true;
