// Única fuente de la versión visible. Para publicar otra versión, cambia solo estos dos valores.
export const VERSION_REMO = { numero: "1.13", fecha: "2026-12-09" } as const;

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"] as const;

/** «2026-12-05» → «5 dic 2026». Sin barras y sin depender de la configuración regional del servidor. */
export function fechaCorta(iso: string): string {
  const [anio, mes, dia] = iso.split("-").map(Number);
  return `${dia} ${MESES[mes - 1]} ${anio}`;
}

// Retirar los controles de medición del piloto al cerrar las pruebas.
export const MOSTRAR_PRUEBAS_CAPTURA = true;
