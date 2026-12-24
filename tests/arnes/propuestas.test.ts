import {describe,expect,it,vi} from "vitest";
import {esquemaAccionAvisos,esquemaResponderPropuesta} from "../../src/core/contracts/propuestas";
import {cambiarAvisos,puedeResponder,respuestaInvalida,textoContador,type RespuestaPropuesta} from "../../src/core/usecases/propuestas";
import {avisosFamilia} from "../../src/mensajes/es-CL";
import {leerAvisos,marcarAvisos,responderPropuesta} from "../../src/data/propuestas-supabase";
const u=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`;
const pedido=(respuesta:unknown,tipo="tarea")=>({propuestaId:u(1),tipo,revision:0,respuesta});
const con=(cuerpo:unknown,status=200)=>{const solicitar=vi.fn<typeof fetch>(async()=>new Response(JSON.stringify(cuerpo),{status}));
 return {solicitar,c:{url:"https://qa.invalid",claveServicio:"qa",familiaId:u(8),cuentaId:u(9),solicitar}};};
const enviado=(f:ReturnType<typeof con>["solicitar"])=>JSON.parse(String(f.mock.calls[0][1]?.body));

describe("4.1 · responder propuestas",()=>{
 it("solo ofrece responder a quien la recibió y mientras está enviada",()=>{
  const p={id:u(1),tipo:"tarea",revision:0,titulo:"QA",plazoFecha:null,respuestaFecha:null,respuestaNota:null,tareaId:u(2),responsabilidadId:null} as const;
  expect(puedeResponder({tipo:"propuesta",propuesta:{...p,estado:"enviada"}})).toBe(true);
  for(const estado of ["aceptada","ajustada","declinada"] as const)expect(puedeResponder({tipo:"propuesta",propuesta:{...p,estado}})).toBe(false);
  expect(puedeResponder({tipo:"respuesta",propuesta:{...p,estado:"enviada"}})).toBe(false);
  expect(puedeResponder({tipo:"pedir_telefono",propuesta:null})).toBe(false);
 });
 it.each<[string,RespuestaPropuesta,"tarea"|"cambio_titular",boolean]>([
  ["fecha",{respuesta:"ajustada",fecha:"2026-12-30",nota:null},"tarea",true],
  ["nota",{respuesta:"ajustada",fecha:null,nota:"QA"},"cambio_titular",true],
  ["nada",{respuesta:"ajustada",fecha:null,nota:"  "},"tarea",false],
  ["fecha en una responsabilidad",{respuesta:"ajustada",fecha:"2026-12-30",nota:"QA"},"cambio_titular",false],
  ["fecha imposible",{respuesta:"ajustada",fecha:"2026-02-30",nota:null},"tarea",false],
  ["nota de 501",{respuesta:"ajustada",fecha:null,nota:"a".repeat(501)},"tarea",false],
  ["aceptar",{respuesta:"aceptada"},"tarea",true],["declinar",{respuesta:"declinada"},"tarea",true],
 ])("ajustar con %s",(_,r,tipo,vale)=>{
  expect(respuestaInvalida(tipo,r)===null).toBe(vale);
  expect(esquemaResponderPropuesta.safeParse(pedido(r,tipo)).success).toBe(vale);
 });
 it("no acepta un motivo al declinar ni que el navegador diga quién responde",()=>{
  expect(esquemaResponderPropuesta.safeParse(pedido({respuesta:"declinada",nota:"motivo"})).success).toBe(false);
  expect(esquemaResponderPropuesta.safeParse({...pedido({respuesta:"aceptada"}),cuentaId:u(3)}).success).toBe(false);
 });
 it("envía la cuenta de la sesión y la nota sin espacios sobrantes",async()=>{
  const {c,solicitar}=con({id:u(1),estado:"ajustada",revision:1});
  const d=esquemaResponderPropuesta.parse(pedido({respuesta:"ajustada",fecha:null,nota:" QA "}));
  await expect(responderPropuesta(c,d)).resolves.toEqual({estado:"ajustada",revision:1});
  expect(enviado(solicitar)).toEqual({p_familia:u(8),p_cuenta:u(9),p_propuesta:u(1),p_revision:0,p_respuesta:"ajustada",p_fecha:null,p_nota:"QA"});
 });
 it.each([["YA_RESPONDIDA","ya_respondida"],["OBJETO_TOMADO","tomada"],["OBJETO_NO_DISPONIBLE","no_disponible"],["FUERA_DE_FAMILIA","no_encontrada"],["detalle interno","conexion"]])("traduce %s",async(message,motivo)=>{
  await expect(responderPropuesta(con({message},400).c,esquemaResponderPropuesta.parse(pedido({respuesta:"aceptada"})))).rejects.toMatchObject({motivo});
 });
 it("no da por buena una respuesta distinta de la pedida",async()=>{
  const d=esquemaResponderPropuesta.parse(pedido({respuesta:"aceptada"}));
  for(const v of [null,{id:u(1),estado:"declinada",revision:1},{id:u(2),estado:"aceptada",revision:1}])await expect(responderPropuesta(con(v).c,d)).rejects.toMatchObject({motivo:"respuesta"});
 });
});

describe("4.1 · avisos",()=>{
 const propuesta={id:u(1),tipo:"tarea",estado:"enviada",revision:0,titulo:"QA",plazo_fecha:"2026-12-30",respuesta_fecha:null,respuesta_nota:null,tarea_id:u(2),responsabilidad_id:null};
 const aviso={id:u(5),tipo:"propuesta",de_id:u(6),leido_en:null,creado_en:"2026-12-23T10:00:00+00:00",propuesta};
 it("lee la bandeja propia",async()=>{
  const b=await leerAvisos(con({sin_leer:1,avisos:[aviso,{...aviso,id:u(7),tipo:"pedir_telefono",leido_en:"2026-12-23T11:00:00+00:00",propuesta:null}]}).c);
  expect(b.sinLeer).toBe(1);expect(b.avisos.map(a=>a.leido)).toEqual([false,true]);expect(b.avisos[0].propuesta).toMatchObject({titulo:"QA",plazoFecha:"2026-12-30"});
 });
 it("un recordatorio trae su tarea; sin la 0032 la bandeja sigue igual",async()=>{
  const r={id:u(6),tipo:"recordatorio",de_id:null,leido_en:null,creado_en:"2026-12-23T11:00:00+00:00",propuesta:null,tarea:{id:u(2),titulo:"QA pago",plazo_fecha:"2026-12-23",plazo_hora:null}};
  const b=await leerAvisos(con({sin_leer:2,avisos:[r,aviso]}).c);
  expect(b.avisos.map(a=>a.tarea)).toEqual([{id:u(2),titulo:"QA pago",plazoFecha:"2026-12-23",plazoHora:null},null]);
  for(const mal of [{...r,tarea:null},{...r,tipo:"propuesta"},{...r,tarea:{...r.tarea,plazo_fecha:"2026-02-30"}}])await expect(leerAvisos(con({sin_leer:1,avisos:[mal]}).c)).rejects.toMatchObject({motivo:"respuesta"});
 });
 it("rechaza una bandeja mal formada",async()=>{
  for(const v of [null,{sin_leer:-1,avisos:[]},{sin_leer:0,avisos:[{...aviso,propuesta:{...propuesta,estado:"otro"}}]}])await expect(leerAvisos(con(v).c)).rejects.toMatchObject({motivo:"respuesta"});
 });
 it("solo «leer» puede abarcar todos",async()=>{
  expect(esquemaAccionAvisos.safeParse({accion:"leer",ids:null}).success).toBe(true);
  for(const d of [{accion:"archivar",ids:null},{accion:"archivar",ids:[]},{accion:"borrar",ids:[u(5)]}])expect(esquemaAccionAvisos.safeParse(d).success).toBe(false);
  const {c,solicitar}=con(1);await expect(marcarAvisos(c,{accion:"archivar",ids:[u(5)]})).resolves.toBe(1);
  expect(enviado(solicitar)).toMatchObject({p_cuenta:u(9),p_accion:"archivar",p_ids:[u(5)]});
 });
});

describe("4.2 · pantalla Avisos",()=>{
 const a=(n:number,leido:boolean)=>({id:u(n),tipo:"propuesta",deId:null,leido,creadoEn:"2026-12-23T10:00:00Z",propuesta:null});
 it("el contador cuenta también lo que no cabe en la lista",()=>{
  const b={sinLeer:12,avisos:[a(1,false),a(2,false),a(3,true)]};
  expect(cambiarAvisos(b,x=>x.id===u(1)?{...x,leido:true}:x).sinLeer).toBe(11);
  expect(cambiarAvisos(b,x=>x.id===u(2)?null:x)).toMatchObject({sinLeer:11,avisos:[{id:u(1)},{id:u(3)}]});
  expect(cambiarAvisos(b,x=>x.id===u(3)?null:x).sinLeer).toBe(12);
 });
 it.each([[1,"1"],[9,"9"],[10,"9+"],[250,"9+"]])("muestra %i como %s",(n,t)=>expect(textoContador(n)).toBe(t));
 it("declinar tiene siempre el mismo texto, sin nombrar la tarea",()=>{
  expect(avisosFamilia.respuesta.declinada("Pablo","Veterinario")).toBe("Pablo no puede tomarlo. Sigue sin titular.");
 });
});
