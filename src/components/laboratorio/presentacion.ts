// Formatos de lectura del laboratorio. No alteran el valor que se guarda ni se edita.
const fechaChile = new Intl.DateTimeFormat("es-CL", {
  timeZone: "UTC", day: "numeric", month: "long", year: "numeric",
});
const pesosChile = new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP" });

export function mostrarFecha(valor: string): string {
  const partes = /^(\d{4}-\d{2}-\d{2})(?: ([01]\d|2[0-3]):([0-5]\d))?$/.exec(valor);
  if (!partes) return valor;
  const fecha = new Date(partes[1] + "T00:00:00Z");
  if (!Number.isFinite(fecha.valueOf()) || fecha.toISOString().slice(0, 10) !== partes[1] || partes[1].startsWith("0000-")) return valor;
  return fechaChile.format(fecha) + (partes[2] ? ` · ${partes[2]}:${partes[3]}` : "");
}

export function mostrarMonto(valor: string): string {
  // Solo aplicar formato a enteros o miles chilenos inequívocos. Una unidad
  // explícita distinta o una puntuación ambigua se muestra como fue escrita.
  const partes = /^(?:\$\s*)?(\d+|[1-9]\d{0,2}(?:\.\d{3})+)(?:\s+pesos?)?$/i.exec(valor.trim());
  if (!partes) return valor;
  const monto = Number(partes[1].replaceAll(".", ""));
  return Number.isSafeInteger(monto) ? pesosChile.format(monto) : valor;
}
