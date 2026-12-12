import { describe, it, expect } from "vitest";
import { estadoVersion, leerVersionPublicada, versionCorta } from "../../src/lib/version-app";

const SHA_A = "33606f1e1c56d28123fc79571862380f2495c19d";
const SHA_B = "9a214ef0000000000000000000000000000000aa";
const responder = (cuerpo: unknown, ok = true) => (async () => ({ ok, json: async () => cuerpo })) as unknown as typeof fetch;

describe("versión visible en Perfil", () => {
  it("muestra siete caracteres de un commit, «local» en desarrollo y raya si no hay dato", () => {
    expect(versionCorta(SHA_A)).toBe("33606f1");
    expect(versionCorta("local-1797118976699")).toBe("local");
    expect(versionCorta(undefined)).toBe("—");
    expect(versionCorta("")).toBe("—");
    expect(versionCorta("<script>alert(1)</script>")).toBe("—");
  });
  it("distingue al día, versión nueva y sin comprobar", () => {
    expect(estadoVersion(SHA_A, SHA_A)).toBe("al_dia");
    expect(estadoVersion(SHA_A, SHA_B)).toBe("nueva");
    expect(estadoVersion(SHA_A, null)).toBe("sin_comprobar");
    expect(estadoVersion(SHA_A, undefined)).toBe("sin_comprobar");
  });
  it("lee la versión publicada con la respuesta de /version", async () => {
    expect(await leerVersionPublicada(responder({ compilacion: SHA_B, region: "gru1" }))).toBe(SHA_B);
  });
  it("sin red, con error HTTP o con datos raros devuelve null y nunca lanza", async () => {
    expect(await leerVersionPublicada((async () => { throw new Error("sin red"); }) as unknown as typeof fetch)).toBeNull();
    expect(await leerVersionPublicada(responder({}, false))).toBeNull();
    expect(await leerVersionPublicada(responder({ compilacion: 12 }))).toBeNull();
    expect(await leerVersionPublicada(responder({ compilacion: "x".repeat(200) }))).toBeNull();
    expect(await leerVersionPublicada((async () => ({ ok: true, json: async () => { throw new Error("no es JSON"); } })) as unknown as typeof fetch)).toBeNull();
  });
  it("pide /version sin guardar copia en el teléfono", async () => {
    let pedido: { url?: string; init?: RequestInit } = {};
    await leerVersionPublicada((async (url: string, init?: RequestInit) => { pedido = { url, init }; return { ok: true, json: async () => ({ compilacion: SHA_A }) }; }) as unknown as typeof fetch);
    expect(pedido.url).toBe("/version");
    expect(pedido.init?.cache).toBe("no-store");
  });
});
