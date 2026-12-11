// 3.8 · Fichas de pago y pagos manuales (prompt maestro §6.5 y §9.3; guía 4.0 §5 y §2.6).
// Núcleo puro: sin red, sin navegador. remo no mueve dinero: arma el texto para transferir y lleva la cuenta
// de lo que la familia dice que pagó. Montos en pesos chilenos enteros.

export const MONTO_MAXIMO = 999_999_999;
export const TIPOS_CUENTA = ["corriente", "vista", "ahorro", "rut"] as const;
export type TipoCuenta = (typeof TIPOS_CUENTA)[number];
export const NOMBRE_TIPO_CUENTA: Record<TipoCuenta, string> = {
  corriente: "Cuenta corriente",
  vista: "Cuenta vista",
  ahorro: "Cuenta de ahorro",
  rut: "Cuenta RUT",
};
/** Cuántos pagos se muestran en el historial de cada ficha. */
export const HISTORIAL_POR_FICHA = 12;

export type FichaPago = {
  id: string;
  nombre: string;
  destinatario: string | null;
  banco: string | null;
  tipo_cuenta: TipoCuenta | null;
  numero_cuenta: string | null;
  rut: string | null;
  correo: string | null;
  monto_habitual: number | null;
  enlace_portal: string | null;
  revision: number;
};
export type PagoRegistrado = {
  id: string;
  tarea_id: string;
  ficha_de_pago_id: string;
  monto: number;
  fecha: string;
  pagado_por: string;
  marcado_por: string;
};
export type DatosFicha = Partial<Omit<FichaPago, "id" | "revision">>;

/** Normaliza un RUT escrito como sea («12.345.678-k», «12345678 K») a «12345678-K». null si no es válido. */
export function normalizarRut(texto: string): string | null {
  const limpio = texto.replace(/[.\s]/g, "").toUpperCase();
  const m = /^(\d{1,9})-?([\dK])$/.exec(limpio);
  if (!m) return null;
  const cuerpo = m[1].replace(/^0+/, "");
  if (!cuerpo) return null;
  const rut = `${cuerpo}-${m[2]}`;
  return rutValido(rut) ? rut : null;
}
/** Dígito verificador por módulo 11, igual que public.rut_valido (0018). */
export function rutValido(rut: string): boolean {
  const m = /^([1-9]\d{0,8})-([\dK])$/.exec(rut);
  if (!m) return false;
  let suma = 0, factor = 2;
  for (let i = m[1].length - 1; i >= 0; i--) {
    suma += Number(m[1][i]) * factor;
    factor = factor === 7 ? 2 : factor + 1;
  }
  const resto = 11 - (suma % 11);
  return m[2] === (resto === 11 ? "0" : resto === 10 ? "K" : String(resto));
}
/** «12345678-5» → «12.345.678-5». */
export function formatearRut(rut: string): string {
  const [cuerpo, dv] = rut.split("-");
  return `${miles(cuerpo)}-${dv}`;
}
function miles(digitos: string): string {
  return digitos.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
/** Guía §5: signo antes, punto de miles, sin decimales: «$ 1.240.000». */
export function formatearMonto(monto: number): string {
  if (!Number.isSafeInteger(monto) || monto < 0) throw new Error("MONTO_INVALIDO");
  return `$ ${miles(String(monto))}`;
}
/** Lee un monto escrito en pesos («45.000», «$ 45000»). Sin decimales: «12,5» o «12.50» no valen. */
export function leerMonto(texto: string): number | null {
  const limpio = texto.replace(/[$\s]/g, "");
  if (!/^\d{1,3}(\.\d{3})*$|^\d+$/.test(limpio)) return null;
  const n = Number(limpio.replace(/\./g, ""));
  return Number.isSafeInteger(n) && n >= 1 && n <= MONTO_MAXIMO ? n : null;
}
/** «Copiar datos de transferencia» (§6.5): una línea por dato y en este orden, solo los que existen. */
export function textoTransferencia(f: Pick<FichaPago, "destinatario" | "rut" | "banco" | "tipo_cuenta" | "numero_cuenta" | "correo">): string {
  return [
    f.destinatario,
    f.rut ? formatearRut(f.rut) : null,
    f.banco,
    f.tipo_cuenta ? NOMBRE_TIPO_CUENTA[f.tipo_cuenta] : null,
    f.numero_cuenta,
    f.correo,
  ].filter((v): v is string => !!v && v.trim() !== "").join("\n");
}
export function tieneDatosTransferencia(f: FichaPago): boolean {
  return textoTransferencia(f) !== "";
}
/** Solo https, sin usuario ni clave en la dirección (igual que la restricción de 0018). */
export function portalSeguro(enlace: unknown): string | null {
  if (typeof enlace !== "string" || enlace.length > 500) return null;
  try {
    const u = new URL(enlace);
    return u.protocol === "https:" && !u.username && !u.password && u.hostname ? u.href : null;
  } catch {
    return null;
  }
}
/** «¿Quién lo pagó?»: la primera opción es quien marca (guía §2.6). */
export function pagadoresEnOrden<T extends { id: string }>(integrantes: readonly T[], yo: string): T[] {
  const mio = integrantes.find(i => i.id === yo);
  return mio ? [mio, ...integrantes.filter(i => i.id !== yo)] : [...integrantes];
}
/** Historial de una ficha: lo más reciente primero, hasta HISTORIAL_POR_FICHA. */
export function historialDeFicha(pagos: readonly PagoRegistrado[], fichaId: string): PagoRegistrado[] {
  return pagos
    .filter(p => p.ficha_de_pago_id === fichaId)
    .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id.localeCompare(a.id))
    .slice(0, HISTORIAL_POR_FICHA);
}
/** Valida y normaliza lo que se quiere guardar en una ficha. Devuelve el motivo o los datos limpios. */
export function prepararDatosFicha(d: Record<string, unknown>): { ok: true; datos: DatosFicha } | { ok: false; campo: string } {
  const salida: Record<string, string | number | null> = {};
  for (const [campo, valor] of Object.entries(d)) {
    if (valor === null || (typeof valor === "string" && valor.trim() === "")) {
      if (campo === "nombre") return { ok: false, campo };
      salida[campo] = null;
      continue;
    }
    switch (campo) {
      case "nombre":
      case "destinatario":
      case "banco": {
        const largo = campo === "nombre" ? 80 : campo === "destinatario" ? 100 : 60;
        if (typeof valor !== "string" || valor.trim().length > largo) return { ok: false, campo };
        salida[campo] = valor.trim();
        break;
      }
      case "tipo_cuenta":
        if (!(TIPOS_CUENTA as readonly unknown[]).includes(valor)) return { ok: false, campo };
        salida[campo] = valor as string;
        break;
      case "numero_cuenta": {
        const n = typeof valor === "string" ? valor.replace(/\s/g, "") : "";
        if (!/^\d[\d-]{0,29}$/.test(n)) return { ok: false, campo };
        salida[campo] = n;
        break;
      }
      case "rut": {
        const r = typeof valor === "string" ? normalizarRut(valor) : null;
        if (!r) return { ok: false, campo };
        salida[campo] = r;
        break;
      }
      case "correo": {
        const c = typeof valor === "string" ? valor.trim().toLowerCase() : "";
        if (c.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c)) return { ok: false, campo };
        salida[campo] = c;
        break;
      }
      case "monto_habitual": {
        const n = typeof valor === "number" ? valor : typeof valor === "string" ? leerMonto(valor) : null;
        if (n === null || !Number.isSafeInteger(n) || n < 1 || n > MONTO_MAXIMO) return { ok: false, campo };
        salida[campo] = n;
        break;
      }
      case "enlace_portal": {
        const e = portalSeguro(typeof valor === "string" ? valor.trim() : null);
        if (!e) return { ok: false, campo };
        salida[campo] = e;
        break;
      }
      default:
        return { ok: false, campo };
    }
  }
  return Object.keys(salida).length ? { ok: true, datos: salida as DatosFicha } : { ok: false, campo: "datos" };
}
