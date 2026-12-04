import {describe,it,expect} from "vitest";
import {responsablePropio} from "../../src/core/usecases/laboratorio-ciclo-01";
import casos from "../../evals/l6-ciclo-01-fixtures.json";
describe("L6 C01 microensayo controlado (no Gemini)",()=>{it("mide cobertura y falsos positivos sin adoptar",()=>{const r=casos.map(c=>responsablePropio(c.texto,c.titulo,"A",c.quien,c.tipo,c.total));expect(r.filter((v,i)=>v===casos[i].esperado)).toHaveLength(19);expect(r.filter((v,i)=>v!==null&&v!==casos[i].esperado)).toHaveLength(0);});});
