import {describe,it,expect} from "vitest";
import {comprobarCustodiaL6} from "../../src/core/usecases/laboratorio-custodia-l6";
const c={id:"L6-00000001",entradaSha256:"a".repeat(64),referenciaSha256:"b".repeat(64)};
describe("L6 preflight de custodia",()=>{
 it("acepta compromisos distintos sin acceder a contenido",()=>expect(comprobarCustodiaL6([c,{...c,id:"L6-00000002",entradaSha256:"c".repeat(64)}],["d".repeat(64)])).toEqual({casos:2,huellasDesarrollo:1}));
 it("rechaza huellas de desarrollo repetidas en el contraste",()=>expect(()=>comprobarCustodiaL6([c],[c.entradaSha256])).toThrow("SOLAPAMIENTO_DESARROLLO"));
 it("rechaza duplicados por ID o huella",()=>{
  expect(()=>comprobarCustodiaL6([c,{...c,entradaSha256:"c".repeat(64)}],[])).toThrow("CASO_DUPLICADO");
  expect(()=>comprobarCustodiaL6([c,{...c,id:"L6-00000002"}],[])).toThrow("CASO_DUPLICADO");
 });
 it("rechaza identificadores o compromisos mal formados",()=>expect(()=>comprobarCustodiaL6([{...c,referenciaSha256:"pendiente"}],[])).toThrow("COMPROMISO_INVALIDO"));
});
