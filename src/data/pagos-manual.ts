import type { PuertoPagos, ResultadoPago } from "../core/ports/pagos";
import type { PedidoPago } from "../core/contracts/pagos";
import { portalSeguro } from "../core/usecases/pagos";

// 3.8 · Único adaptador de pagos en v1 (§9.3): copiar datos, abrir el portal y marcar pagado.
// No ejecuta pagos ni prellena transferencias: los bancos chilenos no ofrecen, hasta donde se sabe,
// enlaces públicos de transferencia prellenada (NO VERIFICADO, §6.5).
export function pagosManual(registrar: (pedido: PedidoPago) => Promise<ResultadoPago>): PuertoPagos {
  return {
    metodo: "manual",
    async copiar(texto) {
      try {
        if (!texto || typeof navigator === "undefined" || !navigator.clipboard) return false;
        await navigator.clipboard.writeText(texto);
        return true;
      } catch {
        return false;
      }
    },
    abrir(enlace) {
      const seguro = portalSeguro(enlace);
      if (!seguro || typeof window === "undefined") return false;
      // Sin referencia de vuelta a remo (noopener) ni datos de la familia en la dirección.
      window.open(seguro, "_blank", "noopener,noreferrer");
      return true;
    },
    registrar,
  };
}
