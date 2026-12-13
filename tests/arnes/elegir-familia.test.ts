import {describe,expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {opcionesFamilia} from "../../src/lib/familia/elegir-familia";

const A="00000000-0000-4000-8000-00000000000a",B="00000000-0000-4000-8000-00000000000b";

describe("elegir familia",()=>{
 it("ordena por nombre, enlaza a Hoy y marca la última abierta",()=>{
  const r=opcionesFamilia([{familia_id:B,nombre:"Valdivia"},{familia_id:A,nombre:"Casa Ríos"}],B,"Familia sin nombre");
  expect(r.map(f=>f.nombre)).toEqual(["Casa Ríos","Valdivia"]);
  expect(r[1]).toEqual({familia_id:B,nombre:"Valdivia",href:`/familia/${B}/hoy`,actual:true});
  expect(r[0].actual).toBe(false);
 });
 it("nombra las familias sin nombre, desempata igual nombre y descarta ids inválidos",()=>{
  const r=opcionesFamilia([{familia_id:B,nombre:"Mi familia"},{familia_id:"x",nombre:"Rara"},{familia_id:A,nombre:"  "}],undefined,"Familia sin nombre");
  expect(r.map(f=>f.nombre)).toEqual(["Familia sin nombre","Mi familia"]);
  expect(opcionesFamilia([{familia_id:B,nombre:"Igual"},{familia_id:A,nombre:"Igual"}],undefined,"-").map(f=>f.familia_id)).toEqual([A,B]);
  expect(r.every(f=>!f.actual)).toBe(true);
 });
 it("Cuenta lista las familias cuando hay más de una y Perfil ofrece cambiar",()=>{
  const cuenta=readFileSync("src/app/cuenta/page.tsx","utf8");
  expect(cuenta).toMatch(/familias\.length > 1/);
  expect(cuenta).toMatch(/opcionesFamilia\(/);
  const perfil=readFileSync("src/app/familia/[familiaId]/perfil/page.tsx","utf8");
  expect(perfil).toMatch(/variasFamilias &&/);
 });
});
