import {describe,expect,it,vi} from "vitest";
import {esquemaResponderSugerencia,filaAnticipacion} from "../../src/core/contracts/anticipacion";
import type {Sugerencia} from "../../src/core/usecases/anticipacion";
import {armarPlan,pasosDelPlan,textosSugerencia,type LecturaAnticipacion} from "../../src/core/usecases/plan-anticipacion";
import {aceptarPlan,anticiparDia,ErrorAnticipacion,leerAnticipacion} from "../../src/data/anticipacion-supabase";
const id=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`;
const paso=(n:number,diasAntes:number,ambito:number,soloColegio=false)=>({id:id(n),titulo:"Paso "+n,diasAntes,ambitoId:id(ambito),minutos:10,soloColegio});
const fecha=(n:number,mas:object)=>({id:id(n),tipo:"celebracion" as const,clave:null,titulo:null,personaId:null,integranteId:null,regla:null,fechaInicio:null,activa:true,guionId:id(1),revision:0,...mas});
const d:LecturaAnticipacion={yo:id(50),guardadas:[],guiones:[{id:id(1),aparece:30,pasos:[paso(11,30,80),paso(12,10,81),paso(13,0,81),paso(14,5,82,true)]}],
 fechas:[fecha(21,{tipo:"cumpleanos",personaId:id(41)}),fecha(22,{tipo:"cumpleanos",integranteId:id(51)}),fecha(23,{clave:"dia_de_la_madre",titulo:"Día de la Madre"}),fecha(24,{clave:"fiestas_patrias",titulo:"Fiestas Patrias"}),
  fecha(25,{tipo:"propia",titulo:"Aniversario"}),fecha(26,{tipo:"periodo_escolar",clave:"inicio_de_clases",titulo:"Inicio de clases"}),fecha(27,{tipo:"cumpleanos",personaId:id(49)})],
 personas:[{id:id(40),nombre:"El hogar",hogar:true,cumpleDia:null,cumpleMes:null,vaAlColegio:false},{id:id(41),nombre:"Emilia",hogar:false,cumpleDia:10,cumpleMes:6,vaAlColegio:false}],
 integrantes:[{id:id(50),nombre:"Ana",cumpleDia:null,cumpleMes:null},{id:id(51),nombre:"Pablo",cumpleDia:1,cumpleMes:6}]};
const s=(n:number,f:string|null="2027-06-10",mas:Partial<Sugerencia>={}):Sugerencia=>({regla:"R1",objetoTipo:f?"fecha_clave":"pregunta_fecha",objetoId:id(n),anio:2027,fecha:f,ocultaA:null,...mas});

describe("5.4 · textos de «Se viene» (§6.9)",()=>{
 it("cumpleaños, celebraciones y fechas propias",()=>{
  expect(textosSugerencia(s(21),d)).toEqual({titulo:"Cumpleaños de Emilia",texto:"Se viene el cumpleaños de Emilia (10 de junio). Tengo el plan listo.",motivo:"Porque el cumpleaños de Emilia es el 10 de junio"});
  expect(textosSugerencia(s(22,"2027-06-01"),d)?.titulo).toBe("Cumpleaños de Pablo");
  expect([s(23,"2027-05-09"),s(24,"2027-09-18"),s(25)].map(x=>textosSugerencia(x,d)?.texto)).toEqual(["Se viene el Día de la Madre (9 de mayo). Tengo el plan listo.","Se vienen las Fiestas Patrias (18 de septiembre). Tengo el plan listo.","Se viene Aniversario (10 de junio). Tengo el plan listo."]);
 });
 it("el colegio se pregunta y quien ya no está no aparece",()=>{
  expect(textosSugerencia(s(26,null),d)?.texto).toBe("¿Qué día entran a clases?");
  expect(textosSugerencia(s(27),d)).toBeNull();expect(textosSugerencia(s(99),d)).toBeNull();
 });
});
describe("5.4 · del guion a las tareas",()=>{
 it("plazo = fecha menos sus días antes; lo que ya pasó queda para mañana; lo de hoy, hoy",()=>{
  expect(pasosDelPlan(s(21),d,"2027-05-20").map(p=>p.plazo)).toEqual(["2027-05-21","2027-05-31","2027-06-10"]);
  expect(pasosDelPlan(s(21),d,"2027-05-31")[1].plazo).toBe("2027-05-31");
 });
 it("el paso del colegio solo va si alguien va al colegio",()=>{
  expect(pasosDelPlan(s(21),{...d,personas:d.personas.map(p=>({...p,vaAlColegio:true}))},"2027-05-20")).toHaveLength(4);
  expect(pasosDelPlan(s(26,null),d,"2027-01-20")).toEqual([]);
 });
 it("queda en quien cumple años o en «El hogar», con solo los pasos elegidos",()=>{
  expect(armarPlan(s(21),d,"2027-05-20",[id(11),id(12),id(13)])).toMatchObject({personaId:id(41),ambitoId:id(81),tareas:[{ambitoId:id(80)},{ambitoId:id(81)},{ambitoId:id(81)}]});
  expect(armarPlan(s(22,"2027-06-01"),d,"2027-05-20",[id(12)])).toMatchObject({personaId:id(40),tareas:[{id:id(12)}]});
  expect(armarPlan(s(21),d,"2027-05-20",[id(14)])).toBeNull();expect(armarPlan(s(27),d,"2027-05-20",[id(11)])).toBeNull();
 });
});
describe("5.4 · contratos",()=>{
 const cual={regla:"R1",objetoTipo:"fecha_clave",objetoId:id(21),anio:2027};
 it("el navegador no puede mandar textos, plazos ni estados",()=>{
  const vale=(x:unknown)=>esquemaResponderSugerencia.safeParse(x).success,plan={accion:"aceptar",cual,responsabilidadId:crypto.randomUUID(),para:id(50),pasos:[id(11)]};
  expect([{accion:"aplazar",cual},{accion:"descartar",cual},plan,{accion:"fecha",cual,inicio:"2027-03-03",fin:null}].map(vale)).toEqual([true,true,true,true]);
  for(const mal of [{...plan,pasos:[]},{...plan,tareas:[]},{...plan,titulo:"x"},{accion:"aplazar",cual,estado:"aceptada"},{accion:"aplazar",cual:{...cual,regla:"R7"}},{accion:"fecha",cual,inicio:"2027-02-30",fin:null}])expect(vale(mal)).toBe(false);
 });
 const con=(valor:unknown,ok=true)=>vi.fn<(...a:unknown[])=>Promise<Response>>(async()=>({ok,json:async()=>valor}) as Response),c={url:"https://qa.invalid",claveServicio:"qa",familiaId:id(1),cuentaId:id(2)};
 it("una lectura incompleta no se muestra a medias",async()=>{
  const vacia={yo:id(50),fechas:[],guiones:[],personas:[],integrantes:[],guardadas:[]};
  expect(await leerAnticipacion({...c,solicitar:con(vacia)})).toEqual(vacia);expect(filaAnticipacion.safeParse({...vacia,guiones:null}).success).toBe(false);
  await expect(leerAnticipacion({...c,solicitar:con({yo:id(50)})})).rejects.toThrow("ANTICIPACION_conexion");
 });
 it("traduce los rechazos y manda las tareas calculadas",async()=>{
  const plan=armarPlan(s(21),d,"2027-05-20",[id(12)])!,pedido={...plan,texto:"t",motivo:"m",titulo:"Cumpleaños de Emilia",regla:"R1",fechaClaveId:id(21),anio:2027,responsabilidadId:id(70),para:id(50)},solicitar=con({});
  await aceptarPlan({...c,solicitar},pedido);
  expect(JSON.parse(String((solicitar.mock.calls[0][1] as RequestInit).body))).toMatchObject({p_cuenta:id(2),p_para:id(50),p_tareas:[{titulo:"Paso 12",plazo_fecha:"2027-05-31",ambito_id:id(81),minutos_estimados:10}]});
  for(const [mensaje,motivo] of [["SUGERENCIA_CAMBIO","cambio"],["DATOS_INVALIDOS","datos"],["otra","conexion"]])
   await expect(aceptarPlan({...c,solicitar:con({message:mensaje},false)},pedido)).rejects.toEqual(new ErrorAnticipacion(motivo as "cambio"));
 });
});
describe("5.4 · proceso de las 06:00",()=>{
 it("guarda lo nuevo con su texto; una familia con error no detiene a las demás",async()=>{
  const datos={yo:id(50),guiones:[{id:id(1),aparece_dias:21,pasos:[{id:id(2),titulo:"Comprar",dias_antes:3,ambito_id:id(3),minutos_estimados:null,solo_colegio:false}]}],fechas:[{id:id(21),tipo:"celebracion",clave:"navidad",titulo:"Navidad",persona_a_cargo_id:null,integrante_id:null,regla:{tipo:"fija",dia:25,mes:12},fecha_inicio:null,activa:true,guion_id:id(1),revision:0}],personas:[],integrantes:[],guardadas:[]};
  const solicitar=vi.fn(async(u:URL|RequestInfo,_o?:RequestInit)=>({ok:true,json:async()=>String(u).endsWith("leer_anticipacion_dia")?[{familia_id:id(8),datos:{}},{familia_id:id(9),datos}]:_o?1:0}) as Response);
  expect(await anticiparDia({url:"https://qa.invalid",claveServicio:"qa",solicitar},Date.parse("2027-12-10T10:00:00Z"))).toEqual({nuevas:1,fallidas:1});
  expect(JSON.parse(String(solicitar.mock.calls[1][1]?.body))).toEqual({p_familia:id(9),p_filas:[{regla:"R2",objeto_tipo:"fecha_clave",objeto_id:id(21),anio:2027,texto:"Se viene Navidad (25 de diciembre). Tengo el plan listo.",motivo:"Porque la fecha es el 25 de diciembre"}]});
  solicitar.mockClear();await anticiparDia({url:"https://qa.invalid",claveServicio:"qa",solicitar},Date.parse("2027-11-10T10:00:00Z"));expect(solicitar).toHaveBeenCalledTimes(1);
 });
 it("sin tareas en el plan no avisa al teléfono",async()=>{
  const datos={yo:id(50),guiones:[{id:id(1),aparece_dias:21,pasos:[]}],fechas:[{id:id(21),tipo:"celebracion",clave:"navidad",titulo:"Navidad",persona_a_cargo_id:null,integrante_id:null,regla:{tipo:"fija",dia:25,mes:12},fecha_inicio:null,activa:true,guion_id:id(1),revision:0}],personas:[],integrantes:[],guardadas:[]};
  const solicitar=vi.fn<(...a:unknown[])=>Promise<Response>>(async()=>({ok:true,json:async()=>[{familia_id:id(9),datos}]}) as Response);
  expect(await anticiparDia({url:"https://qa.invalid",claveServicio:"qa",solicitar:solicitar as unknown as typeof fetch},Date.parse("2027-12-10T10:00:00Z"))).toEqual({nuevas:0,fallidas:0});expect(solicitar).toHaveBeenCalledTimes(1);
 });
});
