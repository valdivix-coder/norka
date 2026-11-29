import {test,expect} from "vitest";
import {readFileSync,writeFileSync} from "node:fs";
import {prepararConteo,prepararDiagnostico,verificarSellos} from "./preparar";
import {evaluarRoles} from "./roles";
import type {Oraculo} from "../auditoria-v784-generativa/complementario";
import type {SalidaInternaV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
const fixtures=JSON.parse(readFileSync("docs/inteligencia/auditoria-v784-generativa/FIXTURES-EVALUADOR.json","utf8")) as {actual:SalidaInternaV71;oraculo:Oraculo;pares:{actual:number;esperado:number}[]}[];
test("reproduce all delivery seals, including originals",()=>{const n=verificarSellos();expect(n).toBeGreaterThan(40);console.log("SELLOS_ENTREGA",n);});
test("52 archived V6 and compact hashes, 52 new candidate bodies",async()=>{const f=await prepararConteo();expect(f).toHaveLength(52);console.log("CONTROL_V6_COMPARABLE",f.length);});
test("50 frozen diagnostic slots; no transport",()=>{
 const plan=prepararDiagnostico();expect(plan).toHaveLength(50);expect(plan.slice(-2).map(x=>[x.id,x.brazo])).toEqual([["F14","candidata"],["F14","compacta"]]);
 expect(plan.filter(x=>x.brazo==="candidata")).toHaveLength(25);expect(plan.filter(x=>x.brazo==="compacta")).toHaveLength(25);
 writeFileSync("/tmp/diagnostico-v784-preparado.json",JSON.stringify({estado:"BLOQUEADO_SIN_AUTORIZACION_GENERATIVA",plan,solicitudes:0},null,2)+"\n");
});
test("identity alone is not evidence base",()=>{
 const f=fixtures[0],a=structuredClone(f.actual);
 a.elementos[0].persona_base="nombrada";
 const z=evaluarRoles(a,f.oraculo,f.pares);
 expect(z.beneficiarios.tp).toBe(1);expect(z.roles.identidadYBaseCorrectas).toBe(0);expect(z.roles.baseIncorrecta).toBe(1);expect(z.capturaCorrecta).toBe(false);
});
test("omitted supported identities stay in denominator",()=>{
 const f=fixtures[0],z=evaluarRoles({elementos:[],descartes:[]},f.oraculo,[]);
 expect(z.roles.totalIdentidadesRespaldadas).toBe(1);expect(z.roles.recuperacionIdentidadYBase).toBe(0);
});
