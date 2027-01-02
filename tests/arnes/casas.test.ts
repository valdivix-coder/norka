import {describe,expect,it,vi} from "vitest";
import {esquemaCambioCasa,filaCasas} from "../../src/core/contracts/casas";
import {casaDe,casasDeHoy,formaEstadia,lunesDe,nochesSemanas,nombresSugeridos,presentarCasas,type CambioNoche,type LecturaCasas} from "../../src/core/usecases/casas";
import {sumarDias} from "../../src/core/usecases/recurrencia";
import {guardarCambioCasa,leerCasas} from "../../src/data/casas-supabase";
import {leerAvisos} from "../../src/data/propuestas-supabase";
import {casas as m} from "../../src/mensajes/es-CL";
const id=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`,A=id(1),B=id(2),C=id(3),NINA=id(10),LUNES="2027-05-17",HOY="2027-05-20";
const cambio=(n:number,desde:string,hasta:string,casaId:string):CambioNoche=>({id:id(n),desde,hasta,casaId,motivo:null});
const semana=[A,A,A,A,B,B,B],fila={yo:id(20),puede_cambiar:true,casas:[{id:A,nombre:"Casa de Ana",orden:1,revision:0},{id:B,nombre:"Casa de Pablo",orden:2,revision:0}],
 integrantes:[{id:id(20),nombre:"Ana",casa_id:A},{id:id(21),nombre:"Pablo",casa_id:null}],personas:[{id:NINA,nombre:"Emilia",tipo:"hija_hijo",color:"persona-3"}],
 estadias:[{persona_id:NINA,inicio:LUNES,noches:semana,revision:0}],cambios:[]};
const lectura=(mas:object={}):LecturaCasas=>filaCasas.parse({...fila,...mas});

describe("casaDe (§6.18)",()=>{
 it("patrón de una semana, también antes de su inicio",()=>{
  const p={estadia:{inicio:LUNES,noches:semana},cambios:[]};
  expect(Array.from({length:8},(_,i)=>casaDe(p,sumarDias(LUNES,i)))).toEqual([...semana,A]);
  expect([casaDe(p,"2027-05-16"),casaDe(p,"2027-05-10"),casaDe(p,"2026-05-23")]).toEqual([B,A,B]);
 });
 it("patrón de dos semanas",()=>{
  const p={estadia:{inicio:LUNES,noches:nochesSemanas(A,B)},cambios:[]};
  expect(["2027-05-17","2027-05-23","2027-05-24","2027-05-30","2027-05-31","2027-05-16","2027-05-09"].map(f=>casaDe(p,f))).toEqual([A,A,B,B,A,B,A]);
 });
 it("cambio de un día: solo ese día, y el más nuevo manda",()=>{
  const p={estadia:{inicio:LUNES,noches:semana},cambios:[cambio(31,HOY,HOY,C),cambio(30,"2027-05-19","2027-05-21",B)]};
  expect(["2027-05-18","2027-05-19",HOY,"2027-05-21","2027-05-22"].map(f=>casaDe(p,f))).toEqual([A,B,C,B,B]);
 });
 it("cambio de varios días, aun sin patrón",()=>{
  const p={estadia:{inicio:LUNES,noches:[]},cambios:[cambio(30,"2027-07-10","2027-07-24",B)]};
  expect(["2027-07-09","2027-07-10","2027-07-17","2027-07-24","2027-07-25"].map(f=>casaDe(p,f))).toEqual([null,B,B,B,null]);
  expect(casaDe({estadia:null,cambios:[]},HOY)).toBeNull();
 });
 it("cambio de año sin perder el ciclo, incluido un año bisiesto",()=>{
  const p={estadia:{inicio:"2027-12-20",noches:nochesSemanas(A,B)},cambios:[cambio(30,"2027-12-31","2028-01-01",C)]};
  expect(["2027-12-26","2027-12-30","2027-12-31","2028-01-01","2028-01-02","2028-01-03"].map(f=>casaDe(p,f))).toEqual([A,B,C,C,B,A]);
  const q={estadia:{inicio:"2028-02-21",noches:nochesSemanas(A,B)},cambios:[]};
  expect(["2028-02-28","2028-02-29","2028-03-05","2028-03-06"].map(f=>casaDe(q,f))).toEqual([B,B,B,A]);
 });
});
describe("Pantallas de más de una casa",()=>{
 it("con una sola casa no viaja nada que mostrar",()=>{
  for(const casas of [[],fila.casas.slice(0,1)]){
   const d=presentarCasas(lectura({casas,estadias:[]}),HOY,id(40));
   expect(d.personas).toEqual([]);expect(casasDeHoy(d)).toEqual([]);
  }
 });
 it("dice la casa de hoy y el cambio solo el día en que ocurre",()=>{
  const en=(hoy:string)=>casasDeHoy(presentarCasas(lectura(),hoy,id(40))).map(x=>[x.nombre,x.casa,x.cambiaHoy]);
  expect(en(HOY)).toEqual([["Emilia","Casa de Ana",false]]);expect(en("2027-05-21")).toEqual([["Emilia","Casa de Pablo",true]]);expect(en("2027-05-22")).toEqual([["Emilia","Casa de Pablo",false]]);
  // Si anoche no estaba anotado, no se afirma un cambio.
  const suelto=lectura({estadias:[],cambios:[{id:id(30),persona_id:NINA,desde:HOY,hasta:HOY,casa_id:B,motivo:"viaje"}]});
  expect(casasDeHoy(presentarCasas(suelto,HOY,id(40)))[0].cambiaHoy).toBe(false);expect(casasDeHoy(presentarCasas(suelto,"2027-05-21",id(40)))).toEqual([]);
 });
 it("la tira son 14 días desde el lunes y «El hogar» no tiene estadía",()=>{
  const d=presentarCasas(lectura({personas:[...fila.personas,{id:id(11),nombre:"El hogar",tipo:"hogar",color:null}]}),HOY,id(40));
  expect(d.personas.map(p=>p.nombre)).toEqual(["Emilia"]);expect([d.personas[0].dias.length,d.personas[0].dias[0].fecha,d.personas[0].dias[13].fecha]).toEqual([14,LUNES,"2027-05-30"]);
  expect([lunesDe("2027-05-23"),lunesDe(LUNES),lunesDe("2028-01-01")]).toEqual([LUNES,LUNES,"2027-12-27"]);
 });
 it("reconoce la opción con que se escribió",()=>{
  const f=(noches:string[],hoy=HOY)=>formaEstadia({inicio:LUNES,noches},hoy);
  expect(f(Array(7).fill(A))).toEqual({tipo:"siempre",casaId:A});expect(f(semana)).toEqual({tipo:"dias"});expect(f([])).toEqual({tipo:"cada_vez"});expect(formaEstadia(null,HOY)).toBeNull();
  expect(f(nochesSemanas(A,B))).toEqual({tipo:"semanas",esta:A,proxima:B});expect(f(nochesSemanas(A,B),"2027-05-24")).toEqual({tipo:"semanas",esta:B,proxima:A});
 });
 it("sugiere «Casa de…» sin repetir las que ya están",()=>{
  expect(nombresSugeridos(presentarCasas(lectura({casas:[{...fila.casas[0],nombre:"CASA DE ANA"}]}),HOY,id(40)),m.deQuien)).toEqual(["Casa de Pablo"]);
 });
});
describe("Resguardos",()=>{
 const c={url:"https://qa.supabase.co",claveServicio:"x",familiaId:id(50),cuentaId:id(40)},responde=(v:unknown,ok=true)=>vi.fn(async()=>new Response(JSON.stringify(v),{status:ok?200:400}));
 it("ningún total ni porcentaje sale del servidor, ni se acepta de la base",async()=>{
  const d=presentarCasas(lectura(),HOY,id(40));
  const claves=new Set<string>(),ver=(v:unknown):void=>{if(Array.isArray(v))v.forEach(ver);else if(v&&typeof v==="object")for(const [k,x] of Object.entries(v)){claves.add(k);ver(x);if(typeof x==="number")expect(["orden","revision"]).toContain(k);}};
  ver(d);expect([...claves].join(" ")).not.toMatch(/total|cantidad|porcentaje|conteo|noches_por|suma/i);
  expect(filaCasas.safeParse({...fila,total_noches:7}).success).toBe(false);
  await expect(leerCasas({...c,solicitar:responde({...fila,estadias:[{...fila.estadias[0],noches_por_casa:4}]})})).rejects.toThrow("conexion");
  expect((await leerCasas({...c,solicitar:responde(fila)})).casas).toHaveLength(2);
 });
 it("las palabras: sin lenguaje legal ni totales",()=>{
  const textos=JSON.stringify(m,(_,v)=>typeof v==="function"?v("A","B"):v).toLowerCase();
  expect(textos).not.toMatch(/custodia|visitas|régimen|turno|entrega|tuición|noches|%|por ciento/);
 });
 it("no hay texto libre en un cambio de un día y solo se pide lo que existe",()=>{
  const x={accion:"noches",id:id(30),personaId:NINA,desde:HOY,hasta:HOY,casaId:B,motivo:null};
  expect(esquemaCambioCasa.safeParse(x).success).toBe(true);expect(esquemaCambioCasa.safeParse({...x,motivo:"vacaciones"}).success).toBe(true);
  for(const malo of [{...x,motivo:"algo que escribí"},{...x,nota:"hola"},{...x,hasta:"2027-05-19"},{accion:"estadia",personaId:NINA,revision:null,inicio:HOY,noches:semana},{accion:"estadia",personaId:NINA,revision:null,inicio:LUNES,noches:[A]},{accion:"casa",id:A,revision:null,nombre:"x".repeat(25)}])expect(esquemaCambioCasa.safeParse(malo).success).toBe(false);
 });
 it("guarda con la función de la base y traduce sus errores",async()=>{
  const f=responde({revision:1});await guardarCambioCasa({...c,solicitar:f},{accion:"estadia",personaId:NINA,revision:0,inicio:LUNES,noches:semana});
  const [url,opciones]=f.mock.calls[0] as unknown as [URL,{body:string}];expect(url.pathname).toBe("/rest/v1/rpc/guardar_estadia");expect(JSON.parse(opciones.body)).toEqual({p_familia:id(50),p_cuenta:id(40),p_persona:NINA,p_revision:0,p_inicio:LUNES,p_noches:semana});
  for(const [mensaje,motivo] of [["ESTADIA_CAMBIO","cambio"],["CASA_CAMBIO","cambio"],["SOLO_CORRESPONSABLES","cambio"],["CASA_REPETIDA","datos"],["otra","conexion"]])await expect(guardarCambioCasa({...c,solicitar:responde({message:mensaje},false)},{accion:"quitar_casa",id:A})).rejects.toThrow("ANTICIPACION_"+motivo);
 });
 it("el aviso trae a la persona a cargo, y sin ella se rechaza",async()=>{
  const a={id:id(60),tipo:"estadia",de_id:id(20),leido_en:null,creado_en:"2027-05-20T12:00:00Z",propuesta:null,tarea:null,persona:{id:NINA,nombre:"Emilia"}};
  expect((await leerAvisos({...c,solicitar:responde({sin_leer:1,avisos:[a]})})).avisos[0].persona).toEqual({id:NINA,nombre:"Emilia"});
  await expect(leerAvisos({...c,solicitar:responde({sin_leer:1,avisos:[{...a,persona:null}]})})).rejects.toThrow("respuesta");
 });
});
