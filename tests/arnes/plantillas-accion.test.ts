import {beforeEach,describe,expect,it,vi} from "vitest";
const dobles=vi.hoisted(()=>({cuenta:vi.fn(),almacen:vi.fn(),familias:vi.fn(),redirect:vi.fn(),obtener:vi.fn(),fetch:vi.fn<typeof fetch>()}));
vi.mock("../../src/lib/familia/cuenta",()=>({cuentaActual:dobles.cuenta,almacenFamilias:()=>({listarIntegrantes:dobles.familias,obtenerNombre:async()=>"QA"})}));
vi.mock("../../src/lib/familia/servidor",()=>({almacenFamiliaActual:dobles.almacen}));
vi.mock("../../src/lib/entrada/servidor",()=>({configuracion:()=>({url:"https://qa.example.invalid",claveServicio:"qa-solo-servidor"})}));
vi.mock("next/navigation",()=>({redirect:dobles.redirect}));
import {activarPlantillaAccion} from "../../src/app/familia/plantillas-acciones";
import {catalogoPlantillas,esquemaActivarPlantilla} from "../../src/core/contracts/plantilla";
import {ofrecerPlantillas} from "../../src/core/usecases/plantillas";
import {crearAlmacenPlantillas} from "../../src/data/plantillas-supabase";
import {FueraDeFamilia,RegistroAusente} from "../../src/core/domain/familia";
import {plantillas as mensajes} from "../../src/mensajes/es-CL";
const id=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`;
const familiaId=id(1),cuentaId=id(2),personaId=id(3),autorId=id(5),otroId=id(6),responsabilidadId=id(10);
const entrada={familiaId,personaId,plantillaId:"hogar.basura",responsabilidadId};
const persona={id:personaId,familia_id:familiaId,tipo:"hogar",va_al_colegio:false,archivada_en:null};
const yo={id:autorId,familia_id:familiaId,cuenta_id:cuentaId,nombre:"QA A"};
const otro={id:otroId,familia_id:familiaId,cuenta_id:id(20),nombre:"QA B"};
const respuesta=(datos:unknown,estado=200)=>new Response(JSON.stringify(datos),{status:estado});
const salida={estado:"activada",responsabilidad_id:responsabilidadId,titular_id:autorId,propuesta_id:null};
const cuerpo=()=>JSON.parse(String(dobles.fetch.mock.calls.at(-1)?.[1]?.body));
beforeEach(()=>{
 vi.resetAllMocks();vi.stubGlobal("fetch",dobles.fetch);
 dobles.cuenta.mockResolvedValue(cuentaId);dobles.almacen.mockResolvedValue({obtener:dobles.obtener});
 dobles.familias.mockResolvedValue([yo]);dobles.obtener.mockResolvedValue(persona);
 dobles.fetch.mockImplementation(async()=>respuesta(salida));
 dobles.redirect.mockImplementation(()=>{throw new Error("REDIRECT_ENTRAR");});
});
describe("Acción autenticada de plantillas 3.1",()=>{
 it("sin sesión redirige a entrar sin leer familia ni llamar al RPC",async()=>{
  dobles.cuenta.mockResolvedValue(null);await expect(activarPlantillaAccion(entrada)).rejects.toThrow("REDIRECT_ENTRAR");
  expect(dobles.redirect).toHaveBeenCalledWith("/entrar");expect(dobles.almacen).not.toHaveBeenCalled();expect(dobles.obtener).not.toHaveBeenCalled();expect(dobles.fetch).not.toHaveBeenCalled();
 });
 it("cuenta ajena rechazada por el cerrojo antes de cualquier lectura",async()=>{
  dobles.almacen.mockRejectedValue(new FueraDeFamilia());expect(await activarPlantillaAccion(entrada)).toEqual({estado:"error",codigo:"FUERA_DE_FAMILIA"});
  expect(dobles.familias).not.toHaveBeenCalled();expect(dobles.obtener).not.toHaveBeenCalled();expect(dobles.fetch).not.toHaveBeenCalled();
 });
 it("cuenta ausente en los integrantes activos no puede activar",async()=>{
  dobles.familias.mockResolvedValue([otro]);expect(await activarPlantillaAccion(entrada)).toEqual({estado:"error",codigo:"FUERA_DE_FAMILIA"});expect(dobles.obtener).not.toHaveBeenCalled();expect(dobles.fetch).not.toHaveBeenCalled();
 });
 it.each(["ajena","archivada","ausente"])("persona %s rechazada sin RPC",async(caso)=>{
  if(caso==="ausente")dobles.obtener.mockRejectedValue(new RegistroAusente());else dobles.obtener.mockResolvedValue({...persona,...(caso==="ajena"?{familia_id:id(99)}:{archivada_en:"2026-12-10"})});
  expect(await activarPlantillaAccion(entrada)).toEqual({estado:"error",codigo:"PERSONA_INVALIDA"});expect(dobles.fetch).not.toHaveBeenCalled();
 });
 it.each(["titulo","minutos","ambito","cuentaId","recurrencia","seguimiento_meses"])("rechaza campo extra %s sin siquiera leer familia",async(campo)=>{
  expect(await activarPlantillaAccion({...entrada,[campo]:"inventado"})).toEqual({estado:"error",codigo:"DATOS_INVALIDOS"});expect(dobles.almacen).not.toHaveBeenCalled();expect(dobles.fetch).not.toHaveBeenCalled();
 });
 it("RPC recibe exactamente catálogo y cuenta de cookie; único ignora modo otro",async()=>{
  expect(await activarPlantillaAccion({...entrada,modo:"otro",paraId:id(99)})).toEqual(salida);
  const p=catalogoPlantillas.plantillas.find(x=>x.id===entrada.plantillaId)!;
  expect(cuerpo()).toEqual({p_familia:familiaId,p_cuenta:cuentaId,p_responsabilidad:responsabilidadId,p_persona:personaId,p_plantilla:p.id,p_titulo:p.titulo,p_ambito:p.ambito,p_recurrencia:p.recurrencia_sugerida,p_minutos:p.minutos_estimados,p_seguimiento:p.seguimiento_meses,p_modo:"yo",p_para:null});
  expect(String(dobles.fetch.mock.calls[0][0])).toBe("https://qa.example.invalid/rest/v1/rpc/activar_plantilla");
  expect(dobles.fetch.mock.calls[0][1]).toMatchObject({method:"POST",cache:"no-store",redirect:"error",headers:{apikey:"qa-solo-servidor"}});
  expect(dobles.fetch.mock.calls[0][1]?.signal).toBeInstanceOf(AbortSignal);
 });
 it.each(["yo","otro","sin_titular"] as const)("varios con %s",async(modo)=>{
  dobles.familias.mockResolvedValue([yo,otro]);dobles.fetch.mockImplementation(async()=>respuesta({...salida,titular_id:modo==="yo"?autorId:null,propuesta_id:modo==="otro"?id(12):null}));
  const r=await activarPlantillaAccion({...entrada,modo,paraId:otroId});expect(r.estado).toBe("activada");expect(cuerpo().p_modo).toBe(modo);expect(cuerpo().p_para).toBe(modo==="otro"?otroId:null);
 });
 it("varios sin modo o con destinatario inválido no llegan al RPC",async()=>{
  dobles.familias.mockResolvedValue([yo,otro]);expect(await activarPlantillaAccion(entrada)).toEqual({estado:"error",codigo:"MODO_REQUERIDO"});
  expect(await activarPlantillaAccion({...entrada,modo:"otro",paraId:autorId})).toEqual({estado:"error",codigo:"PARA_INVALIDO"});expect(dobles.fetch).not.toHaveBeenCalled();
 });
 it("persona y colegio salen del servidor; plantilla no admitida no llama al RPC",async()=>{
  expect(await activarPlantillaAccion({...entrada,plantillaId:"salud.dentista"})).toEqual({estado:"error",codigo:"TIPO_NO_ADMITIDO"});
  dobles.obtener.mockResolvedValue({...persona,tipo:"hija_hijo"});
  const p=catalogoPlantillas.plantillas.find(x=>x.requiere_colegio)!;
  expect(await activarPlantillaAccion({...entrada,plantillaId:p.id})).toEqual({estado:"error",codigo:"TIPO_NO_ADMITIDO"});
  expect(await activarPlantillaAccion({...entrada,plantillaId:"no.existe"})).toEqual({estado:"error",codigo:"PLANTILLA_INVALIDA"});expect(dobles.fetch).not.toHaveBeenCalled();
  expect(mensajes.errores.PERSONA_INVALIDA).toBe(mensajes.errores.TIPO_NO_ADMITIDO);
 });
 it("guarda recurrencia incompleta sin inventar días",async()=>{
  const p=catalogoPlantillas.plantillas.find(x=>x.tipos_persona.includes("hogar")&&x.recurrencia_sugerida?.tipo==="mensual"&&x.recurrencia_sugerida.dia_mes===null)!;
  expect(p).toBeDefined();await activarPlantillaAccion({...entrada,plantillaId:p.id});expect(cuerpo().p_recurrencia).toEqual(p.recurrencia_sugerida);expect(cuerpo().p_recurrencia.dia_mes).toBeNull();
 });
 it("duplicada conserva id existente y propuesta null",async()=>{
  const r={...salida,estado:"duplicada",responsabilidad_id:id(30)};dobles.fetch.mockImplementation(async()=>respuesta(r));expect(await activarPlantillaAccion(entrada)).toEqual(r);
 });
 it.each(["FUERA_DE_FAMILIA","PERSONA_INVALIDA","AMBITO_INVALIDO","ID_EN_USO","MODO_REQUERIDO","PARA_INVALIDO","DATOS_INVALIDOS"])("mapea error PostgREST %s sin cuerpo familiar",async(codigo)=>{
  dobles.fetch.mockImplementation(async()=>respuesta({message:codigo,details:"no propagar"},400));expect(await activarPlantillaAccion(entrada)).toEqual({estado:"error",codigo});
 });
 it("red, cuerpo ajeno y respuesta inválida usan solo códigos conocidos",async()=>{
  dobles.fetch.mockRejectedValueOnce(new Error("red privada"));expect(await activarPlantillaAccion(entrada)).toEqual({estado:"error",codigo:"NO_GUARDADA"});
  dobles.fetch.mockResolvedValueOnce(respuesta({message:"contenido privado"},500));expect(await activarPlantillaAccion(entrada)).toEqual({estado:"error",codigo:"NO_GUARDADA"});
  for(const r of [null,{...salida,estado:["activada"]},{...salida,estado:"otro"},{...salida,responsabilidad_id:"no uuid"},{...salida,responsabilidad_id:id(99)},{...salida,propuesta_id:"no uuid"}]){
   dobles.fetch.mockResolvedValueOnce(respuesta(r));expect(await activarPlantillaAccion(entrada)).toEqual({estado:"error",codigo:"RESPUESTA_INVALIDA"});
  }
 });
 it("un reintento conserva el responsabilidadId incluso tras perder respuesta",async()=>{
  dobles.fetch.mockRejectedValueOnce(new Error("respuesta perdida"));await activarPlantillaAccion(entrada);await activarPlantillaAccion(entrada);
  expect(dobles.fetch.mock.calls.map(x=>JSON.parse(String(x[1]?.body)).p_responsabilidad)).toEqual([responsabilidadId,responsabilidadId]);
 });
 it("esquema estricto y M1: todas las referencias del catálogo están congeladas",()=>{
  expect(esquemaActivarPlantilla.safeParse({...entrada,responsabilidadId:"invalido"}).success).toBe(false);
  const original=JSON.stringify(catalogoPlantillas);const p=catalogoPlantillas.plantillas[0];
  expect(Object.isFrozen(catalogoPlantillas)).toBe(true);expect(Object.isFrozen(catalogoPlantillas.plantillas)).toBe(true);expect(Object.isFrozen(p)).toBe(true);expect(Object.isFrozen(p.tipos_persona)).toBe(true);
  expect(()=>{p.titulo="Alterado";}).toThrow();
  const ofrecida=ofrecerPlantillas({tipo:"hogar",va_al_colegio:false,archivada:false})[0];
  expect(()=>{ofrecida.titulo="Alterada desde la oferta";}).toThrow();expect(()=>p.tipos_persona.push("hogar")).toThrow();
  const r=catalogoPlantillas.plantillas.find(x=>x.recurrencia_sugerida)!.recurrencia_sugerida!;expect(Object.isFrozen(r)).toBe(true);expect(()=>r.dias.push("lunes")).toThrow();expect(JSON.stringify(catalogoPlantillas)).toBe(original);
 });
 it("adaptador rechaza HTTP y ejecución en el navegador",()=>{
  expect(()=>crearAlmacenPlantillas({url:"http://qa.invalid",claveServicio:"qa",familiaId,cuentaId})).toThrow("CONFIGURACION_INVALIDA");
  vi.stubGlobal("window",{});try{expect(()=>crearAlmacenPlantillas({url:"https://qa.invalid",claveServicio:"qa",familiaId,cuentaId})).toThrow("SOLO_SERVIDOR");}finally{vi.unstubAllGlobals();}
 });
});
