import {describe,it,expect} from "vitest";
import {readFileSync} from "node:fs";
import {cierraSola,fichaCompleta,ESPERA_CIERRE_VOZ_MS} from "../../src/core/usecases/cierre-entendi";

const P="11111111-1111-4111-8111-111111111111",A="22222222-2222-4222-8222-222222222222";
const completa={dudas:[] as never[],persona_a_cargo_id:P,ambito_id:A};

describe("cierre de la tarjeta Entendí (prueba física 13-dic)",()=>{
  it("por voz con todo completo se cierra sola a los 5 s",()=>{
    expect(cierraSola([completa],"voz")).toBe(true);
    expect(ESPERA_CIERRE_VOZ_MS).toBe(5000);
  });
  it("por voz NO se cierra si falta la persona (el caso real: «¿A quién beneficia?»)",()=>{
    expect(cierraSola([{...completa,persona_a_cargo_id:null,dudas:["persona"]}],"voz")).toBe(false);
    expect(cierraSola([{...completa,persona_a_cargo_id:null}],"voz")).toBe(false);
  });
  it("por voz NO se cierra si falta el ámbito o queda una duda de fecha u hora",()=>{
    expect(cierraSola([{...completa,ambito_id:null}],"voz")).toBe(false);
    expect(cierraSola([{...completa,dudas:["fecha"]}],"voz")).toBe(false);
    expect(cierraSola([{...completa,dudas:["hora"]}],"voz")).toBe(false);
  });
  it("con varias fichas basta una incompleta para que se quede abierta",()=>{
    expect(cierraSola([completa,{...completa,persona_a_cargo_id:null}],"voz")).toBe(false);
    expect(cierraSola([completa,completa],"voz")).toBe(true);
  });
  it("por texto nunca se cierra sola, y sin fichas tampoco",()=>{
    expect(cierraSola([completa],"texto")).toBe(false);
    expect(cierraSola([],"voz")).toBe(false);
    expect(fichaCompleta(completa)).toBe(true);
  });
  it("MarcoReal usa esta regla y no el cierre incondicional por voz",()=>{
    const src=readFileSync("src/components/familia/MarcoReal.tsx","utf8");
    expect(src).toContain("cierraSola(entendidas,origenEntendida)");
    expect(src).not.toMatch(/origenEntendida!=="voz"\)return;const reloj=setTimeout/);
  });
});
