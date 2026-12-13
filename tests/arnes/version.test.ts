import { describe, expect, it } from "vitest";
import { VERSION_REMO, compilacionCorta, fechaCorta } from "../../src/lib/version";

describe("versión visible", () => {
  it("escribe la fecha sin barras y con el mes abreviado", () => {
    expect(fechaCorta("2026-12-05")).toBe("5 dic 2026");
    expect(fechaCorta("2027-01-31")).toBe("31 ene 2027");
  });
  it("la fecha de la versión es una fecha ISO válida", () => {
    expect(VERSION_REMO.fecha).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(fechaCorta(VERSION_REMO.fecha)).not.toContain("/");
  });
  it("la compilación muestra siete caracteres del commit y «local» sin dato", () => {
    expect(compilacionCorta("8ccf59e9ee246237d1b1d6c344768d9206a53e6e")).toBe("8ccf59e");
    expect(compilacionCorta("local-1797118976699")).toBe("local");
    expect(compilacionCorta(undefined)).toBe("local");
    expect(compilacionCorta("<b>x</b>")).toBe("local");
  });
});
