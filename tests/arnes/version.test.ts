import { describe, expect, it } from "vitest";
import { VERSION_REMO, fechaCorta } from "../../src/lib/version";

describe("versión visible", () => {
  it("escribe la fecha sin barras y con el mes abreviado", () => {
    expect(fechaCorta("2026-12-05")).toBe("5 dic 2026");
    expect(fechaCorta("2027-01-31")).toBe("31 ene 2027");
  });
  it("la fecha de la versión es una fecha ISO válida", () => {
    expect(VERSION_REMO.fecha).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(fechaCorta(VERSION_REMO.fecha)).not.toContain("/");
  });
});
