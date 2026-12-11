import {describe,it,expect,vi} from "vitest";
import {type CorpusEvaluable} from "../../evals/comparacion-v7";
import {continuarV6,pendientesV6,combinarV6,type FuenteV6} from "../../evals/continuacion-v6";
// Sin proveedor real: corpus sintético propio, nunca frases del corpus oficial.
const base={tipo:"tarea" as const,titulo:"Regar el jardín",persona_a_cargo:"El hogar",ambito:"Hogar",plazo_fecha:null,plazo_hora:null,recurrencia:null,dirigida_a:null,confianza:"alta" as const};
const corpus:CorpusEvaluable={fecha:"2026-11-26T12:00:00-03:00",zona_horaria:"America/Santiago",personas_a_cargo:["El hogar"],integrantes:["QA"],autor:"QA",ambitos:["Hogar","Compras"],casos:[1,2,3,4].map(id=>({id,texto:"Regar el jardín",esperado:{elementos:[base]}}))};
const ok=()=>Response.json({usageMetadata:{promptTokenCount:10,candidatesTokenCount:5},candidates:[{finishReason:"STOP",content:{parts:[{text:JSON.stringify({elementos:[base]})}]}}]});
const capa={principal:true,estricta:true,audit:{pares:[],extras:0,omitidas:0,discrepancias:0,requiereRevision:true},porCampo:{},accionesConDiscrepancia:0,discrepanciasGlobales:0};
const valida=(id:number)=>({id,version:"6.0" as const,estado:"valida" as const,bruta:{elementos:[base]},resultado:{elementos:[base]},ajustes:[],metricas:{bruta:capa,normalizada:capa}});
const original:FuenteV6={detalle:[valida(1),valida(2),{id:3,version:"6.0",estado:"fallida",causa:"timeout"},{id:4,version:"6.0",estado:"no_ejecutada"}],solicitudes:[]};
describe("Continuación V6 sin proveedor real",()=>{
 it("solo consulta los casos sin respuesta válida y combina 4/4",async()=>{
  const pedidos:string[]=[];
  const solicitar=vi.fn(async(_u:RequestInfo|URL,init?:RequestInit)=>{pedidos.push(String(init?.body));return ok();});
  const r=await continuarV6({clave:"qa",corpus,fuentes:[original],ids:[4,3],solicitar,esperar:async()=>{}});
  expect(solicitar).toHaveBeenCalledTimes(2);
  expect(r.parada).toBeNull();expect(r.combinado.validas).toBe(4);expect(r.combinado.total).toBe(4);expect(r.combinado.principalNormalizada).toBe(4);expect(r.combinado.noEjecutadas).toBe(0);
 });
 it("rechaza pedir un caso ya válido o dejar uno fuera",async()=>{
  const solicitar=vi.fn(async()=>ok());
  await expect(continuarV6({clave:"qa",corpus,fuentes:[original],ids:[2,3,4],solicitar,esperar:async()=>{}})).rejects.toThrow("IDS_NO_COINCIDEN_CON_PENDIENTES");
  await expect(continuarV6({clave:"qa",corpus,fuentes:[original],ids:[3],solicitar,esperar:async()=>{}})).rejects.toThrow("IDS_NO_COINCIDEN_CON_PENDIENTES");
  expect(solicitar).not.toHaveBeenCalled();
 });
 it("conserva la regla de un reintento por servicio y deja el resto pendiente",async()=>{
  const solicitar=vi.fn(async()=>new Response("",{status:503}));
  const r=await continuarV6({clave:"qa",corpus,fuentes:[original],ids:[3,4],solicitar,esperar:async()=>{}});
  expect(solicitar).toHaveBeenCalledTimes(2);expect(r.parada?.motivo).toBe("cobertura_incompleta:HTTP 503");
  expect(r.combinado.validas).toBe(2);expect(pendientesV6([original,r.nueva],[1,2,3,4])).toEqual([3,4]);
 });
 it("una segunda continuación usa la primera como fuente y nunca duplica válidos",()=>{
  const previa:FuenteV6={detalle:[valida(3),{id:4,version:"6.0",estado:"fallida",causa:"timeout"}],solicitudes:[]};
  expect(pendientesV6([original,previa],[1,2,3,4])).toEqual([4]);
  expect(()=>combinarV6([original,previa,{detalle:[valida(3)],solicitudes:[]}],[1,2,3,4])).toThrow("CASO_VALIDO_DUPLICADO");
 });
});
