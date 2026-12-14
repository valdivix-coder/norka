import {describe,it,expect,vi,beforeEach,afterEach} from "vitest";
const sesion=vi.hoisted(()=>({cuenta:vi.fn()}));
vi.mock("../../src/lib/familia/cuenta",()=>({cuentaActual:sesion.cuenta}));
vi.mock("../../src/lib/entrada/servidor",()=>({configuracion:()=>({url:"https://qa.example.invalid",claveServicio:"qa-local"})}));
import {guardarApodosAccion} from "../../src/app/familia/entender-acciones";
const id=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`;
const dato={personaId:id(3),integranteId:null,apodos:["Sofi"]};
let solicitar:ReturnType<typeof vi.fn<typeof fetch>>;
beforeEach(()=>{vi.clearAllMocks();sesion.cuenta.mockResolvedValue(id(2));solicitar=vi.fn<typeof fetch>(async(_u,i)=>Response.json(JSON.parse(String(i?.body)).p_apodos));vi.stubGlobal("fetch",solicitar);});
afterEach(()=>vi.unstubAllGlobals());
describe("V8-6 apodos explícitos",()=>{
 it("rechaza seis apodos sin consultar sesión ni red",async()=>{expect(await guardarApodosAccion(id(1),id(2),{...dato,apodos:["AA","BB","CC","DD","EE","FF"]})).toEqual({ok:false,motivo:"apodo_invalido"});expect(solicitar).not.toHaveBeenCalled();expect(sesion.cuenta).not.toHaveBeenCalled();});
 it("recorta, elimina vacíos y envía la lista completa con familia y cuenta de sesión",async()=>{
  expect(await guardarApodosAccion(id(1),id(2),{...dato,apodos:[" Sofi "," ","Sofita"]})).toEqual({ok:true,apodos:["Sofi","Sofita"]});
  expect(solicitar).toHaveBeenCalledTimes(1);const [u,i]=solicitar.mock.calls[0];expect(String(u)).toContain("/rpc/guardar_apodos");
  expect(JSON.parse(String(i?.body))).toEqual({p_familia:id(1),p_cuenta:id(2),p_persona:id(3),p_integrante:null,p_apodos:["Sofi","Sofita"]});
 });
 it("admite vaciar la lista explícitamente",async()=>expect(await guardarApodosAccion(id(1),id(2),{...dato,apodos:[" "]})).toEqual({ok:true,apodos:[]}));
 it("admite mis apodos con destino integrante",async()=>{expect(await guardarApodosAccion(id(1),id(2),{personaId:null,integranteId:id(4),apodos:["Ani"]})).toEqual({ok:true,apodos:["Ani"]});expect(JSON.parse(String(solicitar.mock.calls[0][1]?.body)).p_integrante).toBe(id(4));});
 it.each([{...dato,personaId:null},{...dato,integranteId:id(4)},{...dato,personaId:"invalido"}])("rechaza destino ambiguo o inválido",async d=>{expect(await guardarApodosAccion(id(1),id(2),d)).toEqual({ok:false,motivo:"datos"});expect(solicitar).not.toHaveBeenCalled();});
 it("rechaza una sesión distinta sin red",async()=>{sesion.cuenta.mockResolvedValue(id(99));expect(await guardarApodosAccion(id(1),id(2),dato)).toEqual({ok:false,motivo:"sesion"});expect(solicitar).not.toHaveBeenCalled();});
 it.each([["APODO_ES_NOMBRE","apodo_es_nombre"],["APODO_EN_USO","apodo_en_uso"],["APODO_INVALIDO","apodo_invalido"],["APODO_REPETIDO","apodo_repetido"],["FUERA_DE_FAMILIA","datos"],["DATOS_INVALIDOS","datos"],["OTRO_ERROR","conexion"]])("traduce %s sin filtrar el cuerpo",async(message,motivo)=>{solicitar.mockResolvedValue(Response.json({message},{status:400}));expect(await guardarApodosAccion(id(1),id(2),dato)).toEqual({ok:false,motivo});});
 it("normaliza fallos de transporte",async()=>{solicitar.mockRejectedValue(new Error("detalle privado"));expect(await guardarApodosAccion(id(1),id(2),dato)).toEqual({ok:false,motivo:"conexion"});});
});
