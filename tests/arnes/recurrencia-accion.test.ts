import {beforeEach,describe,expect,it,vi} from "vitest";
const dobles=vi.hoisted(()=>({cuenta:vi.fn(),almacen:vi.fn(),familias:vi.fn(),redirect:vi.fn(),obtener:vi.fn(),fetch:vi.fn<typeof fetch>(),ahora:vi.fn<()=>number>()}));
vi.mock("../../src/lib/familia/cuenta",()=>({cuentaActual:dobles.cuenta,almacenFamilias:()=>({listarIntegrantes:dobles.familias,obtenerNombre:async()=>"QA"})}));
vi.mock("../../src/lib/familia/servidor",()=>({almacenFamiliaActual:dobles.almacen}));
vi.mock("../../src/lib/entrada/servidor",()=>({configuracion:()=>({url:"https://qa.example.invalid",claveServicio:"qa-solo-servidor"}),reloj:{ahoraMs:dobles.ahora}}));
vi.mock("next/navigation",()=>({redirect:dobles.redirect}));
import {activarPlantillaAccion} from "../../src/app/familia/plantillas-acciones";
import {generarTareasRecurrentes} from "../../src/data/recurrencia-supabase";
const id=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`;
const familiaId=id(1),cuentaId=id(2),personaId=id(3),autorId=id(5),responsabilidadId=id(10);
const persona={id:personaId,familia_id:familiaId,tipo:"hogar",va_al_colegio:false,archivada_en:null};
const yo={id:autorId,familia_id:familiaId,cuenta_id:cuentaId,nombre:"QA A"};
const salida={estado:"activada",responsabilidad_id:responsabilidadId,titular_id:autorId,propuesta_id:null};
const respuesta=(datos:unknown,estado=200)=>new Response(JSON.stringify(datos),{status:estado});
const rutas=()=>dobles.fetch.mock.calls.map(c=>new URL(String(c[0])).pathname);
beforeEach(()=>{
 vi.resetAllMocks();vi.stubGlobal("fetch",dobles.fetch);
 dobles.cuenta.mockResolvedValue(cuentaId);dobles.almacen.mockResolvedValue({obtener:dobles.obtener});
 dobles.familias.mockResolvedValue([yo]);dobles.obtener.mockResolvedValue(persona);
 // 10-dic-2026 01:30 UTC = 9-dic 22:30 en Santiago (UTC−3): el «hoy» de la familia es el 9.
 dobles.ahora.mockReturnValue(Date.UTC(2026,11,10,1,30));
 dobles.fetch.mockImplementation(async(u)=>String(u).endsWith("generar_tareas_recurrentes")?respuesta({hoy:"2026-12-09",hasta:"2026-12-22",creadas:14})
  :String(u).endsWith("programar_recordatorios")?respuesta({hoy:"2026-12-09",hasta:"2026-12-23",creados:14,cancelados:0}):respuesta(salida));
 dobles.redirect.mockImplementation(()=>{throw new Error("REDIRECT_ENTRAR");});
});
describe("3.2 · generación al activar una plantilla",()=>{
 it("recurrencia completa: activa y genera 14 días para ESA familia con la fecha de Santiago",async()=>{
  expect(await activarPlantillaAccion({familiaId,personaId,plantillaId:"hogar.cocinar",responsabilidadId})).toEqual(salida);
  // 3.3: después de generar las tareas se programan sus recordatorios por defecto.
  expect(rutas()).toEqual(["/rest/v1/rpc/activar_plantilla","/rest/v1/rpc/generar_tareas_recurrentes","/rest/v1/rpc/programar_recordatorios"]);
  expect(JSON.parse(String(dobles.fetch.mock.calls[2][1]?.body))).toEqual({p_ahora:"2026-12-10T01:30:00.000Z",p_familia:familiaId});
  expect(JSON.parse(String(dobles.fetch.mock.calls[1][1]?.body))).toEqual({p_hoy:"2026-12-09",p_familia:familiaId});
  expect(dobles.fetch.mock.calls[1][1]).toMatchObject({method:"POST",cache:"no-store",redirect:"error",headers:{apikey:"qa-solo-servidor"}});
 });
 it("si la generación falla, la activación guardada se informa igual (el proceso diario repone)",async()=>{
  dobles.fetch.mockImplementation(async(u)=>String(u).endsWith("generar_tareas_recurrentes")?respuesta({message:"x"},500):respuesta(salida));
  expect(await activarPlantillaAccion({familiaId,personaId,plantillaId:"hogar.cocinar",responsabilidadId})).toEqual(salida);
  dobles.fetch.mockImplementation(async(u)=>{if(String(u).endsWith("generar_tareas_recurrentes"))throw new Error("red");return respuesta(salida);});
  expect(await activarPlantillaAccion({familiaId,personaId,plantillaId:"hogar.cocinar",responsabilidadId})).toEqual(salida);
 });
 it("recurrencia incompleta (semanal sin días) no genera",async()=>{
  expect(await activarPlantillaAccion({familiaId,personaId,plantillaId:"hogar.basura",responsabilidadId})).toEqual(salida);
  expect(rutas()).toEqual(["/rest/v1/rpc/activar_plantilla"]);
 });
 it("duplicada o con error no genera",async()=>{
  dobles.fetch.mockImplementation(async()=>respuesta({...salida,estado:"duplicada",responsabilidad_id:id(11)}));
  expect((await activarPlantillaAccion({familiaId,personaId,plantillaId:"hogar.cocinar",responsabilidadId})).estado).toBe("duplicada");
  dobles.fetch.mockImplementation(async()=>respuesta({message:"PERSONA_INVALIDA"},400));
  expect((await activarPlantillaAccion({familiaId,personaId,plantillaId:"hogar.cocinar",responsabilidadId})).estado).toBe("error");
  expect(rutas().every(r=>r.endsWith("activar_plantilla"))).toBe(true);
 });
});
describe("3.2 · adaptador del generador",()=>{
 const base={url:"https://qa.example.invalid",claveServicio:"k",familiaId,hoy:"2026-12-10"};
 it("devuelve el número de tareas creadas",async()=>{
  expect(await generarTareasRecurrentes({...base,solicitar:async()=>respuesta({creadas:3})})).toBe(3);
 });
 it.each([[{creadas:-1}],[{creadas:1.5}],[{}],[null]])("rechaza respuesta %j",async(v)=>{
  await expect(generarTareasRecurrentes({...base,solicitar:async()=>respuesta(v)})).rejects.toThrow();
 });
 it("rechaza configuración insegura o fecha mal formada sin llamar",async()=>{
  const solicitar=vi.fn<typeof fetch>();
  for(const c of [{url:"http://qa.example.invalid"},{claveServicio:""},{familiaId:"x"},{hoy:"10-12-2026"}])
   await expect(generarTareasRecurrentes({...base,...c,solicitar})).rejects.toThrow("CONFIGURACION_INVALIDA");
  expect(solicitar).not.toHaveBeenCalled();
 });
});
