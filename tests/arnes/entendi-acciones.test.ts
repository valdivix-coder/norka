import {beforeEach,afterEach,it,expect,vi} from "vitest";
const mocks=vi.hoisted(()=>({cuenta:vi.fn(),solicitar:vi.fn<typeof fetch>()}));
vi.mock("../../src/lib/familia/cuenta",()=>({cuentaActual:mocks.cuenta}));
vi.mock("../../src/lib/entrada/servidor",()=>({configuracion:()=>({url:"https://qa.example.invalid",claveServicio:"qa-local"})}));
import {deshacerEntendidasAccion,editarEntendidaAccion} from "../../src/app/familia/entender-acciones";
const id=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`;
const familia=id(1),cuenta=id(2),captura=id(3),cambio={id:id(4),tipo:"tarea" as const,revision:3,revision_propuesta:null,titulo:null};
beforeEach(()=>{vi.clearAllMocks();vi.stubGlobal("fetch",mocks.solicitar);mocks.cuenta.mockResolvedValue(cuenta);mocks.solicitar.mockImplementation(async()=>Response.json([{id:cambio.id,tipo:cambio.tipo,revision:4}]));});
afterEach(()=>vi.unstubAllGlobals());
it.each([null,id(99)])("no permite a sesión %s deshacer ni editar",async sesion=>{
 mocks.cuenta.mockResolvedValue(sesion);expect(await deshacerEntendidasAccion(familia,cuenta,{capturaId:captura,cambios:[cambio]})).toEqual({ok:false,motivo:"sesion"});
 expect(await editarEntendidaAccion(familia,cuenta,{capturaId:captura,cambio:{...cambio,titulo:"Texto sintético"}})).toEqual({ok:false,motivo:"sesion"});expect(mocks.solicitar).not.toHaveBeenCalled();
});
it("deshacer conserva las cinco claves del contrato y la cuenta de sesión",async()=>{
 expect(await deshacerEntendidasAccion(familia,cuenta,{capturaId:captura,cambios:[cambio]})).toMatchObject({ok:true,resultado:[{id:cambio.id,revision:4}]});
 expect(JSON.parse(String(mocks.solicitar.mock.calls[0][1]?.body))).toEqual({p_familia:familia,p_cuenta:cuenta,p_captura:captura,p_cambios:[cambio],p_deshacer:true});
});
it("editar envía un solo cambio con título y revisiones, sin modificar frecuencias",async()=>{
 const editado={...cambio,titulo:"Texto sintético",revision_propuesta:0};expect(await editarEntendidaAccion(familia,cuenta,{capturaId:captura,cambio:editado})).toMatchObject({ok:true});
 expect(JSON.parse(String(mocks.solicitar.mock.calls[0][1]?.body))).toEqual({p_familia:familia,p_cuenta:cuenta,p_captura:captura,p_cambios:[editado],p_deshacer:false});
});
it("rechaza ids inválidos y cambios fuera del contrato sin RPC",async()=>{
 for(const dato of [{capturaId:"otra",cambios:[cambio]},{capturaId:captura,cambios:[]},{capturaId:captura,cambios:[{...cambio,cuenta_id:cuenta}]}])expect(await deshacerEntendidasAccion(familia,cuenta,dato)).toEqual({ok:false,motivo:"datos"});
 expect(await editarEntendidaAccion(familia,cuenta,{capturaId:captura,cambio:{...cambio,titulo:""}})).toEqual({ok:false,motivo:"datos"});expect(mocks.solicitar).not.toHaveBeenCalled();
});
it.each([["CONFLICTO_REVISION","conflicto"],["detalle privado","conexion"]])("mapea %s sin exponer el error",async(message,motivo)=>{
 mocks.solicitar.mockResolvedValueOnce(Response.json({message},{status:409}));expect(await deshacerEntendidasAccion(familia,cuenta,{capturaId:captura,cambios:[cambio]})).toEqual({ok:false,motivo});
});
it("no confirma una respuesta con id o revisión distintos",async()=>{
 mocks.solicitar.mockResolvedValueOnce(Response.json([{id:id(99),tipo:"tarea",revision:4}]));expect(await editarEntendidaAccion(familia,cuenta,{capturaId:captura,cambio:{...cambio,titulo:"Texto sintético"}})).toEqual({ok:false,motivo:"conexion"});
});
