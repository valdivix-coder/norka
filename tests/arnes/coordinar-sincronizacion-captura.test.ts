import { describe, expect, it, vi } from "vitest";
import { coordinarSincronizacionCaptura } from "../../src/lib/familia/coordinar-sincronizacion-captura";

describe("sincronización de capturas manuales", () => {
  it("envía una captura nueva, agregada durante la primera pasada, sin esperar al reloj", async () => {
    let liberar!: () => void;
    const primera = new Promise<void>(resolver => { liberar = resolver; });
    const cola = ["primera"];
    const enviadas: string[] = [];
    let paralelas = 0;
    const pasada = vi.fn(async () => {
      paralelas++;
      expect(paralelas).toBe(1);
      const lote = cola.splice(0);
      if (lote[0] === "primera") await primera;
      enviadas.push(...lote);
      paralelas--;
    });
    const sincronizar = coordinarSincronizacionCaptura(pasada);
    const inicial = sincronizar();
    await Promise.resolve();
    cola.push("segunda");
    expect(sincronizar()).toBe(inicial);
    expect(sincronizar()).toBe(inicial);
    expect(enviadas).toEqual([]);
    liberar();
    await inicial;
    expect(enviadas).toEqual(["primera", "segunda"]);
    expect(pasada).toHaveBeenCalledTimes(2);
  });

  it("no hace reintentos en bucle y queda disponible tras un error recuperable", async () => {
    const pasada = vi.fn().mockRejectedValueOnce(new Error("sin red")).mockResolvedValue(undefined);
    const sincronizar = coordinarSincronizacionCaptura(pasada);
    await expect(sincronizar()).rejects.toThrow("sin red");
    expect(pasada).toHaveBeenCalledTimes(1);
    await sincronizar();
    expect(pasada).toHaveBeenCalledTimes(2);
  });
});
