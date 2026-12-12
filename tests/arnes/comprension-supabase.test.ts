import {beforeEach,afterEach,describe,it,expect,vi} from "vitest";
const sesion=vi.hoisted(()=>({cuenta:vi.fn()}));
vi.mock("../../src/lib/familia/cuenta",()=>({cuentaActual:sesion.cuenta}));
vi.mock("../../src/lib/entrada/servidor",()=>({configuracion:()=>({url:"https://qa.example.invalid",claveServicio:"qa-solo-servidor"})}));
import {leerContextoComprension,leerCapturaComprension,aplicarComprensionLocal,ajustarResultado,guardarApodos,olvidarPistas,ErrorComprension} from "../../src/data/comprension-supabase";
import {entenderCapturaAccion,ajustarResultadoAccion,olvidarPistasAccion} from "../../src/app/familia/entender-acciones";
import {sinClasificar} from "../../src/core/usecases/interpretacion";
const id=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`;
const familiaId=id(1),cuentaId=id(2),autor=id(3),persona=id(4),ambito=id(5),captura=id(6),tarea=id(7),otro=id(8);
const c={url:"https://qa.example.invalid",claveServicio:"qa-solo-servidor",familiaId,cuentaId};
const ajuste={tipo:"tarea" as const,id:tarea,revision:0,datos:{ambito_id:ambito},palabras:["basura"]};
const entrada={capturaId:captura,titulosVistos:[],ajustes:[]};
const resultado={id:tarea,tipo:"tarea",revision:1,persona_a_cargo_id:persona,ambito_id:ambito,plazo_fecha:null,plazo_hora:null,por_revisar:false,faltan:[]};
const objetos=[{tarea_id:tarea,responsabilidad_id:null,propuesta_id:null}];
function tablas():Record<string,unknown[]>{return {
 integrantes:[{id:autor,familia_id:familiaId,cuenta_id:cuentaId,color:"persona-2",icono:"persona",cuentas:{nombre:"Ciro QA"}},
 {id:otro,familia_id:familiaId,cuenta_id:id(20),color:"no-valido",icono:"persona",cuentas:{nombre:"Lina QA"}}],
 personas_a_cargo:[{id:persona,familia_id:familiaId,nombre:"El hogar",tipo:"hogar",color:"persona-4",icono:"puerta"}],
 ambitos:[{id:ambito,familia_id:familiaId,nombre:"Hogar",nombre_base:"Hogar",exige_plazo:false,color:"ambito-hogar",icono:"puerta"}],
 pistas_ambito:[{familia_id:familiaId,palabra:"basura",ambito_id:ambito,veces:2}],
 apodos:[{familia_id:familiaId,persona_a_cargo_id:null,integrante_id:autor,texto:"Ciro"},{familia_id:familiaId,persona_a_cargo_id:persona,integrante_id:null,texto:"Casa QA"}],
 capturas:[{id:captura,familia_id:familiaId,autor_id:autor,texto_original:"Sacar la basura mañana",estado:"pendiente"}]
};}
let db:ReturnType<typeof tablas>,solicitar:ReturnType<typeof vi.fn<typeof fetch>>;
function transporte(){return vi.fn<typeof fetch>(async(u,init)=>{
 const tabla=new URL(String(u)).pathname.split("/").at(-1)!;
 if(tabla==="aplicar_comprension_local")return Response.json({estado:"aplicada",objetos});
 if(tabla==="ajustar_resultado")return Response.json(resultado);
 if(tabla==="olvidar_pistas")return Response.json(2);
 if(tabla==="guardar_apodos")return Response.json(JSON.parse(String(init?.body)).p_apodos);
 return Response.json(db[tabla]??[]);
});}
beforeEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs();vi.useRealTimers();vi.clearAllMocks();db=tablas();solicitar=transporte();vi.stubGlobal("fetch",solicitar);sesion.cuenta.mockResolvedValue(cuentaId);});
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs();vi.useRealTimers();vi.restoreAllMocks();});
describe("V8: adaptador cerrado por familia",()=>{
 it("solo servidor, https y configuración válida; no inicia solicitudes inseguras",async()=>{
  for(const config of [{...c,url:"http://qa.example.invalid"},{...c,url:"no-url"},{...c,claveServicio:""},{...c,familiaId:"ajena"}])await expect(leerContextoComprension({...config,solicitar})).rejects.toBeInstanceOf(ErrorComprension);
  vi.stubGlobal("window",{});await expect(olvidarPistas({...c,solicitar})).rejects.toBeInstanceOf(ErrorComprension);expect(solicitar).not.toHaveBeenCalled();
 });
 it("lecturas exactas, sin caché ni redirecciones; apodos por destino y fecha chilena",async()=>{
  vi.useFakeTimers();vi.setSystemTime(new Date("2026-12-13T01:00:00Z"));const ctx=await leerContextoComprension({...c,solicitar});
  expect(ctx).toMatchObject({cuentaId,autorId:autor,hoy:"2026-12-12",personas:[{id:persona,color:"var(--persona-hogar)",apodos:["Casa QA"]}],
   integrantes:[{id:autor,nombre:"Ciro QA",color:"var(--persona-2)",yo:true,apodos:["Ciro"]},{id:otro,color:"var(--persona-1)",yo:false,apodos:[]}],ambitos:[{icono:"puerta",color:"var(--ambito-hogar)"}]});
  const esperado:Record<string,Record<string,string>>={
   integrantes:{select:"id,familia_id,cuenta_id,color,icono,cuentas(nombre)",estado:"eq.activo",order:"creado_en.asc"},
   personas_a_cargo:{select:"id,familia_id,nombre,tipo,color,icono",archivada_en:"is.null",order:"creado_en.asc"},
   ambitos:{select:"id,familia_id,nombre,nombre_base,exige_plazo,color,icono",archivada:"eq.false",order:"orden.asc"},
   pistas_ambito:{select:"familia_id,palabra,ambito_id,veces",order:"veces.desc",limit:"500"},
   apodos:{select:"familia_id,persona_a_cargo_id,integrante_id,texto",limit:"200"}};
  expect(solicitar).toHaveBeenCalledTimes(5);
  for(const [u,init] of solicitar.mock.calls){const url=new URL(String(u)),tabla=url.pathname.split("/").at(-1)!;
   expect(Object.fromEntries(url.searchParams)).toEqual({...esperado[tabla],familia_id:"eq."+familiaId});
   expect(init).toMatchObject({method:"GET",cache:"no-store",redirect:"error",headers:{apikey:c.claveServicio}});expect(init?.signal).toBeInstanceOf(AbortSignal);
  }
  expect(ctx.pistas).toEqual([{palabra:"basura",ambito_id:ambito,veces:2}]);expect(JSON.stringify(ctx)).not.toContain(c.claveServicio);
 });
 it.each(["integrantes","personas_a_cargo","ambitos","pistas_ambito","apodos"])("rechaza fila de otra familia en %s",async tabla=>{
  db[tabla]=[{...db[tabla][0] as object,familia_id:id(99)}];await expect(leerContextoComprension({...c,solicitar})).rejects.toBeInstanceOf(ErrorComprension);
 });
 it("sin autor activo no entrega contexto ni consulta las otras tablas",async()=>{
  db.integrantes=[];await expect(leerContextoComprension({...c,solicitar})).rejects.toMatchObject({motivo:"no_disponible"});expect(solicitar).toHaveBeenCalledTimes(1);
 });
 it("captura se filtra por familia, id y autor; rechaza una fila que no cumple",async()=>{
  expect(await leerCapturaComprension({...c,solicitar},captura,autor)).toMatchObject({id:captura,autor_id:autor});
  const url=new URL(String(solicitar.mock.calls[0][0]));expect(Object.fromEntries(url.searchParams)).toEqual({select:"id,familia_id,autor_id,texto_original,estado",familia_id:"eq."+familiaId,id:"eq."+captura,autor_id:"eq."+autor});
  db.capturas=[{...db.capturas[0] as object,autor_id:otro}];await expect(leerCapturaComprension({...c,solicitar},captura,autor)).rejects.toBeInstanceOf(ErrorComprension);
  db.capturas=[];expect(await leerCapturaComprension({...c,solicitar},captura,autor)).toBeNull();
 });
 it("cuerpos RPC exactos: sin campos de presentación del plan y sin cuenta del navegador",async()=>{
  const plan=[{...sinClasificar("QA"),dudas:["persona"],monto:123,apodo_candidato:"QA"}];
  expect(await aplicarComprensionLocal({...c,solicitar},captura,plan)).toEqual({estado:"aplicada",objetos});
  expect(await ajustarResultado({...c,solicitar},ajuste)).toEqual(resultado);
  expect(await olvidarPistas({...c,solicitar})).toBe(2);
  expect(await guardarApodos({...c,solicitar},{personaId:persona,integranteId:null,apodos:["Casa QA"]})).toEqual(["Casa QA"]);
  const cuerpos=solicitar.mock.calls.map(([,i])=>JSON.parse(String(i?.body))),base={p_familia:familiaId,p_cuenta:cuentaId};
  expect(cuerpos).toEqual([{...base,p_captura:captura,p_plan:[sinClasificar("QA")]},{...base,p_tipo:"tarea",p_id:tarea,p_revision:0,p_datos:ajuste.datos,p_palabras:["basura"]},base,{...base,p_persona:persona,p_integrante:null,p_apodos:["Casa QA"]}]);
  expect(solicitar.mock.calls.map(([u])=>new URL(String(u)).pathname)).toEqual(["aplicar_comprension_local","ajustar_resultado","olvidar_pistas","guardar_apodos"].map(n=>"/rest/v1/rpc/"+n));
  for(const [,i] of solicitar.mock.calls)expect(i).toMatchObject({method:"POST",cache:"no-store",redirect:"error"});
 });
 const errores=[...["CONFLICTO_REVISION"].map(m=>[m,"conflicto"]),...["REGISTRO_AUSENTE","SOLO_AUTOR","OBJETO_CERRADO","CAPTURA_NO_DISPONIBLE","CAPTURA_MODIFICADA","CAPTURA_EN_PROCESO","CAPTURA_CONFLICTO","CAPTURA_INVALIDA","FUERA_DE_FAMILIA"].map(m=>[m,"no_disponible"]),
  ...["DATOS_INVALIDOS","PLAN_INVALIDO","PERSONA_INVALIDA","AMBITO_INVALIDO","DESTINATARIO_INVALIDO","RESPONSABILIDAD_INVALIDA","SOLO_PROPIOS"].map(m=>[m,"datos"]),...["APODO_ES_NOMBRE","APODO_EN_USO","APODO_INVALIDO","APODO_REPETIDO"].map(m=>[m,m.toLowerCase()]),["texto privado","conexion"]];
 it.each(errores)("traduce %s a %s sin propagar cuerpo",async(message,motivo)=>{
  solicitar.mockResolvedValueOnce(Response.json({message,details:"dato privado"},{status:400}));
  await expect(aplicarComprensionLocal({...c,solicitar},captura,[sinClasificar("QA")])).rejects.toMatchObject({motivo,message:"COMPRENSION_"+motivo});
 });
 it("respuestas inválidas y desconexión no se convierten en éxito",async()=>{
  for(const r of [null,{estado:"otro"},{estado:"aplicada",objetos:[]},{estado:"aplicada",objetos:[{tarea_id:"ajena",responsabilidad_id:null,propuesta_id:null}]}]){
   solicitar.mockResolvedValueOnce(Response.json(r));await expect(aplicarComprensionLocal({...c,solicitar},captura,[sinClasificar("QA")])).rejects.toBeInstanceOf(ErrorComprension);
  }
  solicitar.mockRejectedValueOnce(new Error("detalle privado"));await expect(olvidarPistas({...c,solicitar})).rejects.toMatchObject({motivo:"conexion",message:"COMPRENSION_conexion"});
  solicitar.mockResolvedValueOnce(Response.json(-1));await expect(olvidarPistas({...c,solicitar})).rejects.toBeInstanceOf(ErrorComprension);
  solicitar.mockResolvedValueOnce(Response.json({apodo:"no es lista"}));await expect(guardarApodos({...c,solicitar},{personaId:persona,integranteId:null,apodos:[]})).rejects.toBeInstanceOf(ErrorComprension);
  solicitar.mockResolvedValueOnce(Response.json({...resultado,revision:-1}));await expect(ajustarResultado({...c,solicitar},ajuste)).rejects.toBeInstanceOf(ErrorComprension);
 });
});
describe("V8: acciones con sesión real y transporte sintético",()=>{
 it.each([null,id(99)])("sesión %s rechazada sin leer ni mutar",async cuenta=>{
  sesion.cuenta.mockResolvedValue(cuenta);
  expect(await entenderCapturaAccion(familiaId,cuentaId,entrada)).toEqual({ok:false,motivo:"sesion"});
  expect(await ajustarResultadoAccion(familiaId,cuentaId,ajuste)).toEqual({ok:false,motivo:"sesion"});
  expect(await olvidarPistasAccion(familiaId,cuentaId)).toEqual({ok:false,motivo:"sesion"});expect(solicitar).not.toHaveBeenCalled();
 });
 it("rechaza entradas fuera de límites y ajustes con campos extra antes de leer",async()=>{
  const invalidos=[null,{...entrada,capturaId:"otra"},{...entrada,titulosVistos:Array(11).fill("QA")},{...entrada,titulosVistos:["x".repeat(201)]},{...entrada,ajustes:Array(21).fill({indice:0,campo:"ambito_id",valor:ambito})},
   {...entrada,ajustes:[{indice:10,campo:"ambito_id",valor:ambito}]},{...entrada,ajustes:[{indice:0,campo:"ambito_id",valor:"x".repeat(41)}]},{...entrada,ajustes:[{indice:0,campo:"ambito_id",valor:ambito,cuentaId}]}];
  for(const dato of invalidos)expect(await entenderCapturaAccion(familiaId,cuentaId,dato as typeof entrada)).toEqual({ok:false,motivo:"no_disponible"});
  expect(await entenderCapturaAccion("otra",cuentaId,entrada)).toEqual({ok:false,motivo:"no_disponible"});expect(solicitar).not.toHaveBeenCalled();
 });
 it("COMPRENSION_LOCAL=0 no consulta la base tras validar sesión y entrada",async()=>{
  vi.stubEnv("COMPRENSION_LOCAL","0");expect(await entenderCapturaAccion(familiaId,cuentaId,entrada)).toEqual({ok:true,estado:"sin_cambios"});expect(solicitar).not.toHaveBeenCalled();
 });
 it("lee texto guardado, aplica una vez y devuelve fichas reales; captura ausente/procesada no aplica",async()=>{
  const r=await entenderCapturaAccion(familiaId,cuentaId,entrada);expect(r).toMatchObject({ok:true,estado:"aplicada",fichas:[{captura_id:captura,id:tarea,revision:0}]});
  const rpc=solicitar.mock.calls.filter(([u])=>String(u).includes("/rpc/"));expect(rpc).toHaveLength(1);expect(JSON.parse(String(rpc[0][1]?.body))).toMatchObject({p_cuenta:cuentaId,p_captura:captura,p_plan:[{persona_a_cargo_id:persona,ambito_id:ambito,ejecutor_id:null}]});
  solicitar.mockClear();db.capturas=[];expect(await entenderCapturaAccion(familiaId,cuentaId,entrada)).toEqual({ok:false,motivo:"no_disponible"});
  db.capturas=[{id:captura,familia_id:familiaId,autor_id:autor,texto_original:"QA",estado:"interpretada"}];expect(await entenderCapturaAccion(familiaId,cuentaId,entrada)).toEqual({ok:true,estado:"sin_cambios"});
  expect(solicitar.mock.calls.some(([u])=>String(u).includes("/rpc/"))).toBe(false);
 });
 it("familia ajena no llega al RPC y nunca expone datos en el aviso técnico",async()=>{
  const aviso=vi.spyOn(console,"warn").mockImplementation(()=>{});db.integrantes=[];
  expect(await entenderCapturaAccion(familiaId,cuentaId,entrada)).toEqual({ok:false,motivo:"no_disponible"});expect(solicitar).toHaveBeenCalledTimes(1);
  expect(aviso).toHaveBeenCalledWith("comprension_entender","no_disponible");
 });
 it.each(["CAPTURA_MODIFICADA","CAPTURA_EN_PROCESO"])("%s deja la captura guardada y sin cambios",async message=>{
  const normal=transporte();solicitar.mockImplementation(async(u,i)=>String(u).includes("/rpc/")?Response.json({message},{status:409}):normal(u,i));
  expect(await entenderCapturaAccion(familiaId,cuentaId,entrada)).toEqual({ok:true,estado:"sin_cambios"});
 });
 it("reintento ya aplicado y fallo de red no pierden la captura ni llaman a guardar otra",async()=>{
  const normal=transporte(),aviso=vi.spyOn(console,"warn").mockImplementation(()=>{});
  solicitar.mockImplementation(async(u,i)=>String(u).includes("/rpc/")?Response.json({estado:"ya_aplicada"}):normal(u,i));
  expect(await entenderCapturaAccion(familiaId,cuentaId,entrada)).toEqual({ok:true,estado:"sin_cambios"});
  solicitar.mockRejectedValueOnce(new Error("texto sensible que no debe salir"));expect(await entenderCapturaAccion(familiaId,cuentaId,entrada)).toEqual({ok:false,motivo:"conexion"});
  expect(aviso.mock.calls).toEqual([["comprension_entender","conexion"]]);expect(solicitar.mock.calls.some(([u])=>String(u).includes("guardar_captura"))).toBe(false);
 });
 it("ajuste valida tipo, campos, palabras y revisión sin llamar al RPC",async()=>{
  for(const dato of [{...ajuste,revision:-1},{...ajuste,id:"no-id"},{...ajuste,datos:{}},{...ajuste,datos:{titulo:"No"}},{...ajuste,tipo:"responsabilidad",datos:{plazo_fecha:"2026-12-12"}},
   {...ajuste,palabras:["con tildes"]},{...ajuste,palabras:Array(7).fill("basura")}])expect(await ajustarResultadoAccion(familiaId,cuentaId,dato as typeof ajuste)).toEqual({ok:false,motivo:"datos"});
  expect(solicitar).not.toHaveBeenCalled();
 });
 it("ajuste válido usa cuenta de sesión, comunica aprendizaje y olvida pistas con el mismo cerrojo",async()=>{
  expect(await ajustarResultadoAccion(familiaId,cuentaId,ajuste)).toEqual({ok:true,resultado,aprendido:true});
  expect(await ajustarResultadoAccion(familiaId,cuentaId,{...ajuste,palabras:[]})).toEqual({ok:true,resultado,aprendido:false});
  expect(await olvidarPistasAccion(familiaId,cuentaId)).toEqual({ok:true,borradas:2});
 });
 it.each([["CONFLICTO_REVISION","conflicto"],["SOLO_AUTOR","no_disponible"],["DATOS_INVALIDOS","datos"],["APODO_INVALIDO","datos"],["detalle privado","conexion"]])("ajuste traduce %s a %s sin registrar texto",async(message,motivo)=>{
  const aviso=vi.spyOn(console,"warn").mockImplementation(()=>{});solicitar.mockResolvedValueOnce(Response.json({message},{status:400}));
  expect(await ajustarResultadoAccion(familiaId,cuentaId,ajuste)).toEqual({ok:false,motivo});expect(aviso.mock.calls).toEqual([["comprension_ajuste",motivo]]);
 });
});
