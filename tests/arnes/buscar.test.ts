import {describe,expect,it,vi} from "vitest";
import {MAXIMO_RECIENTES,ORDEN_GRUPOS,buscar,leerRecientes,normalizar,recordarBusqueda,type EntradaIndice} from "../../src/core/usecases/buscar";
import {LIMITE_BUSCAR,listarParaBuscar} from "../../src/data/buscar-supabase";
import {indiceBuscar} from "../../src/lib/familia/buscar-presentacion";

const id=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`;
const e=(grupo:EntradaIndice["grupo"],n:number,titulo:string,extras?:string[]):EntradaIndice=>({grupo,id:id(n),titulo,extras});

describe("3.9 · normalización (§6.17: sin mayúsculas ni tildes)",()=>{
 it.each([["Pediatría","pediatria"],["NIÑO","nino"],["  Cumpleaños   de   Emilia ","cumpleanos de emilia"],["Pingüino","pinguino"],["ÁÉÍÓÚ","aeiou"]])
 ("%s → %s",(a,b)=>expect(normalizar(a)).toBe(b));
});

describe("3.9 · búsqueda",()=>{
 const indice=[
  e("tareas",1,"Control con la pediatra",["Emilia","Salud"]),
  e("tareas",2,"Pagar la cuota del curso",["Emilia","Colegio"]),
  e("responsabilidades",3,"Llevar a Emilia al colegio",["Emilia","Colegio"]),
  e("personas",4,"Emilia"),
  e("integrantes",5,"Ana"),
  e("fechas",6,"Cumpleaños de Emilia",["Emilia","cumpleaños"]),
 ];
 it("no busca con menos de 2 letras",()=>{
  expect(buscar(indice,"")).toEqual([]);expect(buscar(indice,"e")).toEqual([]);expect(buscar(indice," e ")).toEqual([]);
 });
 it("ignora tildes y mayúsculas en ambos sentidos",()=>{
  expect(buscar(indice,"PÉDIATRA")[0].entradas.map(x=>x.titulo)).toEqual(["Control con la pediatra"]);
  expect(buscar(indice,"cumpleanos").map(g=>g.grupo)).toEqual(["fechas"]);
 });
 it("agrupa en el orden fijo y busca también en persona y ámbito",()=>{
  const r=buscar(indice,"emilia");
  expect(r.map(g=>g.grupo)).toEqual(["tareas","responsabilidades","personas","fechas"]);
  expect(r[0].total).toBe(2);
 });
 it("todas las palabras deben aparecer, en cualquier orden",()=>{
  expect(buscar(indice,"colegio emilia").flatMap(g=>g.entradas.map(x=>x.id))).toEqual([id(2),id(3)]);
  expect(buscar(indice,"colegio ana")).toEqual([]);
 });
 it("ordena: empieza con la consulta, luego palabra que empieza, luego contiene, luego solo en extras",()=>{
  const l=[e("tareas",10,"Regar las plantas"),e("tareas",11,"Plantar el limonero"),e("tareas",12,"Comprar macetas",["plantas"]),e("tareas",13,"Trasplantar")];
  expect(buscar(l,"plant")[0].entradas.map(x=>x.titulo)).toEqual(["Plantar el limonero","Regar las plantas","Trasplantar","Comprar macetas"]);
 });
 it("devuelve todas las coincidencias del grupo (la pantalla muestra 5 y «Ver más»)",()=>{
  const l=Array.from({length:12},(_,i)=>e("tareas",100+i,`Tarea ${i+1}`));
  const [g]=buscar(l,"tarea");
  expect(g.total).toBe(12);expect(g.entradas.slice(0,5).map(x=>x.titulo)).toEqual(["Tarea 1","Tarea 2","Tarea 3","Tarea 4","Tarea 5"]);
 });
 it("nunca inventa: solo devuelve entradas del índice",()=>{
  const r=buscar(indice,"a").concat(buscar(indice,"la"));
  for(const g of r)for(const x of g.entradas)expect(indice).toContain(x);
  expect(ORDEN_GRUPOS).toHaveLength(6);
 });
});

describe("3.9 · últimas 5 búsquedas",()=>{
 it("la más reciente primero, sin repetir (sin importar tildes), máximo 5",()=>{
  let l:string[]=[];
  for(const q of ["luz","pediatra","Pediatría","colegio","cuota","agua","gas"])l=recordarBusqueda(l,q);
  expect(l).toEqual(["gas","agua","cuota","colegio","Pediatría"]);
  expect(l).toHaveLength(MAXIMO_RECIENTES);
  expect(recordarBusqueda(l,"a")).toEqual(l);
 });
 it("lee lo guardado sin confiar en su forma",()=>{
  expect(leerRecientes(null)).toEqual([]);expect(leerRecientes({a:1})).toEqual([]);
  expect(leerRecientes(["uno",3,"dos","UNO","tres","cuatro","cinco","seis"])).toEqual(["uno","dos","tres","cuatro","cinco"]);
 });
});

describe("3.9 · cerrojo de familia en la lectura",()=>{
 const familiaId=id(1),otra=id(9);
 const base={url:"https://qa.example.invalid",claveServicio:"k",familiaId};
 const json=(v:unknown,estado=200)=>new Response(JSON.stringify(v),{status:estado});
 const tarea=(n:number,extra={})=>({id:id(n),familia_id:familiaId,titulo:"T"+n,estado:"pendiente",plazo_fecha:null,plazo_hora:null,por_revisar:false,persona_a_cargo_id:null,ambito_id:null,ejecutor_id:null,...extra});
 const resp=(n:number,extra={})=>({id:id(n),familia_id:familiaId,titulo:"R"+n,estado:"activa",persona_a_cargo_id:id(40),ambito_id:id(50),titular_id:null,...extra});
 const amb={id:id(50),familia_id:familiaId,nombre:"Salud"};
 const respuestas=(t:unknown[],r:unknown[],a:unknown[]=[amb])=>vi.fn<typeof fetch>(async u=>{
  const tabla=new URL(String(u)).pathname.split("/").pop();
  return json(tabla==="tareas"?t:tabla==="responsabilidades"?r:a);
 });
 it("cada consulta va filtrada por la familia de la sesión y sin descartadas ni archivadas",async()=>{
  const solicitar=respuestas([tarea(20)],[resp(30)]);
  const d=await listarParaBuscar({...base,solicitar});
  const qs=solicitar.mock.calls.map(c=>new URL(String(c[0])));
  expect(qs.map(u=>u.pathname)).toEqual(["/rest/v1/tareas","/rest/v1/responsabilidades","/rest/v1/ambitos"]);
  for(const u of qs)expect(u.searchParams.get("familia_id")).toBe("eq."+familiaId);
  expect(qs[0].searchParams.get("estado")).toBe("neq.descartada");
  expect(qs[1].searchParams.get("estado")).toBe("neq.archivada");
  expect([d.tareas.length,d.responsabilidades.length,d.ambitos[0].nombre,d.incompleto]).toEqual([1,1,"Salud",false]);
 });
 it.each([
  ["una tarea de otra familia",[tarea(20,{familia_id:otra})],[],[amb]],
  ["una responsabilidad de otra familia",[],[resp(30,{familia_id:otra})],[amb]],
  ["un ámbito de otra familia",[],[],[{...amb,familia_id:otra}]],
  ["una tarea descartada",[tarea(20,{estado:"descartada"})],[],[amb]],
  ["una responsabilidad archivada",[],[resp(30,{estado:"archivada"})],[amb]],
  ["un identificador inválido",[tarea(20,{id:"x"})],[],[amb]],
 ])("rechaza toda la respuesta si llega %s",async(_n,t,r,a)=>{
  await expect(listarParaBuscar({...base,solicitar:respuestas(t,r,a)})).rejects.toThrow("RESPUESTA_INVALIDA");
 });
 it("marca incompleto si hay más que el límite y nunca entrega más",async()=>{
  const d=await listarParaBuscar({...base,solicitar:respuestas(Array.from({length:LIMITE_BUSCAR+1},(_,i)=>tarea(1000+i)),[])});
  expect([d.tareas.length,d.incompleto]).toEqual([LIMITE_BUSCAR,true]);
 });
 it("falla cerrado ante error del servidor o configuración insegura",async()=>{
  await expect(listarParaBuscar({...base,solicitar:vi.fn<typeof fetch>().mockResolvedValue(json({},500))})).rejects.toThrow("BUSCAR_NO_DISPONIBLE");
  await expect(listarParaBuscar({...base,url:"http://qa.example.invalid"})).rejects.toThrow("CONFIGURACION_INVALIDA");
  await expect(listarParaBuscar({...base,familiaId:"x"})).rejects.toThrow("CONFIGURACION_INVALIDA");
 });
});

describe("3.9 · índice de la pantalla",()=>{
 const EMILIA=id(40),ANA=id(60);
 const personas=[{id:EMILIA,nombre:"Emilia",tipo:"hija_hijo" as const,color:"persona-3",cumple_dia:29,cumple_mes:2},
  {id:id(41),nombre:"El hogar",tipo:"hogar" as const,color:"x",cumple_dia:null,cumple_mes:null}];
 const integrantes=[{id:ANA,nombre:"Ana",cumple_dia:5,cumple_mes:9},{id:id(61),nombre:"Pablo",cumple_dia:31,cumple_mes:4}];
 const datos={incompleto:false,ambitos:[{id:id(50),nombre:"Salud"}],
  tareas:[{id:id(20),titulo:"Control con la pediatra",estado:"pendiente" as const,plazo_fecha:"2026-12-15",plazo_hora:"10:00:00",por_revisar:false,persona_a_cargo_id:EMILIA,ambito_id:id(50),ejecutor_id:ANA}],
  responsabilidades:[{id:id(30),titulo:"Vacunas",estado:"pausada" as const,persona_a_cargo_id:EMILIA,ambito_id:id(50),titular_id:null}]};
 const ix=indiceBuscar("/familia/f",personas,integrantes,datos);
 it("arma detalle de tareas y responsabilidades sin inventar datos",()=>{
  expect(ix.find(x=>x.id===id(20))).toMatchObject({grupo:"tareas",extras:["Emilia","Salud"],
   lineas:["Pendiente","Plazo: martes, 15 de diciembre de 2026, 10:00","Emilia","Salud","La hace: Ana"]});
  expect(ix.find(x=>x.id===id(30))?.lineas).toEqual(["Emilia","Salud","Sin titular","En pausa"]);
 });
 it("personas a cargo abren su ficha; fechas clave solo con cumpleaños válido (29-feb sí, 31-abr no)",()=>{
  expect(ix.filter(x=>x.grupo==="personas").map(x=>[x.titulo,x.enlace])).toEqual([["Emilia","/familia/f/persona?id="+EMILIA],["El hogar","/familia/f/persona?id="+id(41)]]);
  expect(ix.filter(x=>x.grupo==="fechas").map(x=>[x.titulo,x.lineas[0]])).toEqual([["Cumpleaños de Emilia","29 de febrero"],["Cumpleaños de Ana","5 de septiembre"]]);
  expect(ix.filter(x=>x.grupo==="integrantes").map(x=>x.titulo)).toEqual(["Ana","Pablo"]);
 });
 it("sin datos de tareas, igual busca personas, integrantes y cumpleaños",()=>{
  const sin=indiceBuscar("/familia/f",personas,integrantes,null);
  expect(new Set(sin.map(x=>x.grupo))).toEqual(new Set(["personas","integrantes","fechas"]));
  expect(buscar(sin,"cumpleaños").flatMap(g=>g.entradas).length).toBe(2);
 });
});
