import {describe,expect,it,vi} from "vitest";
import {esquemaAccionAvisos,esquemaResponderPropuesta} from "../../src/core/contracts/propuestas";
import {readFileSync} from "node:fs";
import {FRASES_AJUSTE,cambiarAvisos,puedeResponder,respuestaInvalida,textoContador,type RespuestaPropuesta} from "../../src/core/usecases/propuestas";
import {avisosFamilia,equilibrio,propuestaEnPausa} from "../../src/mensajes/es-CL";
import {PropuestaEnPausa,proponerObjeto} from "../../src/data/propuestas-objetos-supabase";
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
  ["frase fija",{respuesta:"ajustada",fecha:null,nota:FRASES_AJUSTE[0]},"cambio_titular",true],["la otra frase",{respuesta:"ajustada",fecha:null,nota:FRASES_AJUSTE[1]},"cambio_titular",true],
  ["texto libre",{respuesta:"ajustada",fecha:null,nota:"QA"},"cambio_titular",false],["frase y algo más",{respuesta:"ajustada",fecha:null,nota:FRASES_AJUSTE[0]+" ya"},"cambio_titular",false],
  ["texto libre en una tarea",{respuesta:"ajustada",fecha:"2026-12-30",nota:"QA"},"tarea",false],["frase sola en una tarea",{respuesta:"ajustada",fecha:null,nota:FRASES_AJUSTE[0]},"tarea",false],
  ["nada",{respuesta:"ajustada",fecha:null,nota:"  "},"tarea",false],
  ["fecha en una responsabilidad",{respuesta:"ajustada",fecha:"2026-12-30",nota:FRASES_AJUSTE[0]},"cambio_titular",false],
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
 it("envía la cuenta de la sesión y la frase sin espacios sobrantes",async()=>{
  const {c,solicitar}=con({id:u(1),estado:"ajustada",revision:1});
  const d=esquemaResponderPropuesta.parse(pedido({respuesta:"ajustada",fecha:null,nota:` ${FRASES_AJUSTE[0]} `},"cambio_titular"));
  await expect(responderPropuesta(c,d)).resolves.toEqual({estado:"ajustada",revision:1});
  expect(enviado(solicitar)).toEqual({p_familia:u(8),p_cuenta:u(9),p_propuesta:u(1),p_revision:0,p_respuesta:"ajustada",p_fecha:null,p_nota:"Me sirve tener los datos"});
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
 it("declinar tiene siempre el mismo texto, sin nombrar a quien declinó ni decir que quedó sin titular",()=>{
  expect(avisosFamilia.respuesta.declinada("Pablo","Veterinario")).toBe("Por ahora, Veterinario sigue como estaba.");
 });
});

describe("4.8 · propuestas sin conflicto",()=>{
 const objeto={objeto:"tarea",objetoId:u(2),revision:0,paraId:u(3),propuestaId:u(1)} as const;
 it("la base admite exactamente las mismas dos frases que la app",()=>{
  const sql=readFileSync("supabase/migrations/0033_propuestas_sin_conflicto.sql","utf8"),lista=/nota not in \(([^)]*)\)/.exec(sql)![1];
  expect(lista.split(",").map(x=>x.trim().slice(1,-1))).toEqual([...FRASES_AJUSTE]);
 });
 it("una nota escrita antes se sigue leyendo",async()=>{
  const p={id:u(1),tipo:"cambio_titular",estado:"ajustada",revision:1,titulo:"QA",plazo_fecha:null,respuesta_fecha:null,respuesta_nota:"QA nota antigua",tarea_id:null,responsabilidad_id:u(2)};
  const b=await leerAvisos(con({sin_leer:0,avisos:[{id:u(5),tipo:"respuesta",de_id:u(6),leido_en:null,creado_en:"2026-12-23T10:00:00+00:00",propuesta:p}]}).c);
  expect(b.avisos[0].propuesta?.respuestaNota).toBe("QA nota antigua");
 });
 it("lo declinado hace poco vuelve con la fecha desde la que se puede proponer",async()=>{
  const e=await proponerObjeto(con({message:"PROPUESTA_EN_PAUSA",details:"2027-01-24"},400).c,objeto).catch(x=>x);
  expect(e).toBeInstanceOf(PropuestaEnPausa);expect(e.desde).toBe("2027-01-24");
  // Sin una fecha válida no se inventa: queda como una falla común.
  for(const details of [null,"","2027-02-30","detalle interno"])await expect(proponerObjeto(con({message:"PROPUESTA_EN_PAUSA",details},400).c,objeto)).rejects.toThrow("CONEXION");
 });
 it("el texto no nombra a nadie, no dice «declinó» y distingue tarea de responsabilidad",()=>{
  expect(propuestaEnPausa("Dentista","24 de enero",true)).toBe("Por ahora, Dentista sigue como estaba. Puedes volver a proponerlo desde el 24 de enero o si cambia su fecha.");
  expect(propuestaEnPausa("Colaciones","24 de enero",false)).toBe("Por ahora, Colaciones sigue como estaba. Puedes volver a proponerlo desde el 24 de enero.");
  expect(equilibrio.enPausa("24 de enero")).toBe("Puedes volver a proponerlo desde el 24 de enero.");
 });
});
