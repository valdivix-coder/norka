import {describe,expect,it,vi} from "vitest";
import {LIMITE_TAREAS_PERIODO,listarTareasDelPeriodo} from "../../src/data/avance-supabase";
import {presentarAvance} from "../../src/lib/familia/avance-presentacion";
const id=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`;
const familiaId=id(1),otra=id(9),EMILIA=id(50),HOGAR=id(51),ARCHIVADA=id(52);
const periodo={desde:"2026-12-07",hasta:"2026-12-13"};
const base={url:"https://qa.example.invalid",claveServicio:"k",familiaId,periodo};
const json=(v:unknown,estado=200)=>new Response(JSON.stringify(v),{status:estado});
const fila=(n:number,extra:Record<string,unknown>={})=>({id:id(n),familia_id:familiaId,titulo:"T"+n,estado:"pendiente",plazo_fecha:"2026-12-10",
 plazo_hora:null,por_revisar:false,persona_a_cargo_id:EMILIA,ambito_id:null,ejecutor_id:null,...extra});

describe("3.4 · lectura de tareas del período",()=>{
 it("pide solo la familia, el período, sin descartadas ni por revisar",async()=>{
  const solicitar=vi.fn<typeof fetch>().mockResolvedValueOnce(json([fila(20)]));
  const r=await listarTareasDelPeriodo({...base,solicitar});
  const q=new URL(String(solicitar.mock.calls[0][0])).searchParams;
  expect(q.get("familia_id")).toBe("eq."+familiaId);
  expect(q.getAll("plazo_fecha")).toEqual(["gte.2026-12-07","lte.2026-12-13"]);
  expect([q.get("estado"),q.get("por_revisar"),q.get("limit")]).toEqual(["neq.descartada","is.false",String(LIMITE_TAREAS_PERIODO+1)]);
  expect(r).toHaveLength(1);
 });
 it.each([
  ["otra familia",{familia_id:otra}],["fuera del período",{plazo_fecha:"2026-12-14"}],["descartada",{estado:"descartada"}],
  ["por revisar",{por_revisar:true}],["estado inventado",{estado:"lista"}],["persona inválida",{persona_a_cargo_id:"x"}],["sin plazo",{plazo_fecha:null}],
 ])("rechaza una fila %s",async(_n,extra)=>{
  await expect(listarTareasDelPeriodo({...base,solicitar:vi.fn<typeof fetch>().mockResolvedValueOnce(json([fila(20,extra)]))})).rejects.toThrow("RESPUESTA_INVALIDA");
 });
 it("no muestra un total incompleto si hay más tareas que el límite",async()=>{
  const muchas=Array.from({length:LIMITE_TAREAS_PERIODO+1},(_,i)=>fila(100+i));
  await expect(listarTareasDelPeriodo({...base,solicitar:vi.fn<typeof fetch>().mockResolvedValueOnce(json(muchas))})).rejects.toThrow("AVANCE_DEMASIADAS_TAREAS");
 });
 it("falla cerrado ante error del servidor o configuración insegura",async()=>{
  await expect(listarTareasDelPeriodo({...base,solicitar:vi.fn<typeof fetch>().mockResolvedValueOnce(json({},500))})).rejects.toThrow("AVANCE_NO_DISPONIBLE");
  await expect(listarTareasDelPeriodo({...base,url:"http://qa.example.invalid"})).rejects.toThrow("CONFIGURACION_INVALIDA");
  await expect(listarTareasDelPeriodo({...base,familiaId:"x"})).rejects.toThrow("CONFIGURACION_INVALIDA");
 });
});

describe("3.4 · presentación en Hoy",()=>{
 const personas=[{id:EMILIA,nombre:"Emilia",tipo:"hija_hijo" as const,color:"persona-3"},{id:HOGAR,nombre:"El hogar",tipo:"hogar" as const,color:"persona-1"}];
 const tareas=[
  {...fila(1,{estado:"hecha",plazo_fecha:"2026-12-08"}),titulo:"Vacuna"},
  {...fila(2,{plazo_fecha:"2026-12-09"}),titulo:"Firmar libreta"},
  {...fila(3,{plazo_fecha:"2026-12-12",plazo_hora:"10:00:00"}),titulo:"Control"},
  {...fila(4,{persona_a_cargo_id:null}),titulo:"Comprar pan"},
  {...fila(5,{persona_a_cargo_id:ARCHIVADA}),titulo:"De persona archivada"},
 ] as Parameters<typeof presentarAvance>[0];
 const a=presentarAvance(tareas,"2026-12-10",personas);
 it("cifras de la familia y una por persona a cargo, en el orden de la familia",()=>{
  expect(a.familia).toEqual({total:5,alDia:1,proximas:3,vencidas:1});
  expect(a.personas.map(p=>[p.nombre,p.cifras.total,p.conTareas,p.color])).toEqual([["Emilia",3,true,"var(--persona-3)"],["El hogar",0,false,"var(--persona-hogar)"]]);
 });
 it("ningún número sin detalle: la lista suma exactamente el total",()=>{
  expect(a.grupos.map(g=>[g.nombre,g.tareas.map(x=>x.titulo)])).toEqual([
   ["Emilia",["Vacuna","Firmar libreta","Control"]],["Sin persona a cargo",["Comprar pan","De persona archivada"]]]);
  expect(a.grupos.flatMap(g=>g.tareas).length).toBe(a.familia.total);
  expect(a.grupos[0].tareas.map(x=>[x.tramo,x.cuando])).toEqual([["al_dia","martes 8"],["vencida","miércoles 9"],["proxima","sábado 12, 10:00"]]);
 });
});
