import { describe, expect, it } from "vitest";
import { mostrarFecha, mostrarMonto } from "../../src/components/laboratorio/presentacion";

describe("Lectura del resultado del laboratorio", () => {
  it("muestra fechas chilenas sin cambiar de día ni perder la hora", () => {
    expect(mostrarFecha("2026-12-07")).toBe("7 de diciembre de 2026");
    expect(mostrarFecha("2026-12-07 08:30")).toBe("7 de diciembre de 2026 · 08:30");
    expect(mostrarFecha("2026-02-30")).toBe("2026-02-30");
    expect(mostrarFecha("2026-12-07 25:00")).toBe("2026-12-07 25:00");
  });

  it("da formato en pesos solo a cantidades inequívocas", () => {
    expect(mostrarMonto("50000")).toBe("$50.000");
    expect(mostrarMonto("$25.990")).toBe("$25.990");
    expect(mostrarMonto("50.000 pesos")).toBe("$50.000");
    expect(mostrarMonto("30 lucas")).toBe("30 lucas");
    expect(mostrarMonto("50,000 pesos")).toBe("50,000 pesos");
    expect(mostrarMonto("USD 50")).toBe("USD 50");
    expect(mostrarMonto("9007199254740992")).toBe("9007199254740992");
  });
});
