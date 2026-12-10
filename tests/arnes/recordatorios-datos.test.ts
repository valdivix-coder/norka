import {describe,expect,it,vi} from "vitest";
import {listarRecordatorios,programarRecordatorios} from "../../src/data/recordatorios-supabase";
import {presentarRecordatorio} from "../../src/lib/familia/recordatorios-presentacion";
const id=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`;
const familiaId=id(1),integranteId=id(5),otra=id(9);
const base={url:"https://qa.example.invalid",claveServicio:"k",familiaId,integranteId,ahora:"2026-12-10T15:00:00.000Z"};
const json=(v:unknown,estado=200)=>new Response(JSON.stringify(v),{status:estado});
const rec=(n:number,tarea:number,regla="dia_plazo",fam=familiaId)=>({id:id(100+n),familia_id:fam,tarea_id:id(tarea),regla,enviar_en:`2026-12-1${n}T11:00:00+00:00`});
const tarea=(n:number,extra={})=>({id:id(n),familia_id:familiaId,titulo:"T"+n,plazo_fecha:"2026-12-15",plazo_hora:null,...extra});

describe("3.3 · lectura de recordatorios",()=>{
 it("pide solo los pendientes del integrante desde ahora y une cada uno con su tarea",async()=>{
  const solicitar=vi.fn<typeof fetch>().mockResolvedValueOnce(json([rec(1,20),rec(2,21,"hora_antes")])).mockResolvedValueOnce(json([tarea(20),tarea(21,{plazo_hora:"18:30:00"})]));
  const r=await listarRecordatorios({...base,solicitar});
  const q=new URL(String(solicitar.mock.calls[0][0])).searchParams;
  expect(Object.fromEntries(q)).toMatchObject({familia_id:"eq."+familiaId,destinatario_id:"eq."+integranteId,estado:"eq.pendiente",enviar_en:"gte.2026-12-10T15:00:00.000Z",order:"enviar_en.asc,id.asc",limit:"30"});
  expect(new URL(String(solicitar.mock.calls[1][0])).searchParams.get("id")).toBe(`in.(${id(20)},${id(21)})`);
  expect(r.map(x=>[x.titulo,x.regla,x.plazo_hora])).toEqual([["T20","dia_plazo",null],["T21","hora_antes","18:30:00"]]);
 });
 it("sin recordatorios no consulta tareas",async()=>{
  const solicitar=vi.fn<typeof fetch>().mockResolvedValueOnce(json([]));
  expect(await listarRecordatorios({...base,solicitar})).toEqual([]);expect(solicitar).toHaveBeenCalledTimes(1);
 });
 it("rechaza filas de otra familia o con regla desconocida",async()=>{
  for(const fila of [rec(1,20,"dia_plazo",otra),rec(1,20,"inventada")])
   await expect(listarRecordatorios({...base,solicitar:vi.fn<typeof fetch>().mockResolvedValueOnce(json([fila]))})).rejects.toThrow("RESPUESTA_INVALIDA");
  await expect(listarRecordatorios({...base,solicitar:vi.fn<typeof fetch>().mockResolvedValueOnce(json([rec(1,20)])).mockResolvedValueOnce(json([{...tarea(20),familia_id:otra}]))})).rejects.toThrow("RESPUESTA_INVALIDA");
 });
 it("omite recordatorios cuya tarea no llegó o perdió el plazo",async()=>{
  const solicitar=vi.fn<typeof fetch>().mockResolvedValueOnce(json([rec(1,20),rec(2,21)])).mockResolvedValueOnce(json([tarea(21,{plazo_fecha:null})]));
  expect(await listarRecordatorios({...base,solicitar})).toEqual([]);
 });
 it("error del servidor o configuración insegura no muestran nada inventado",async()=>{
  await expect(listarRecordatorios({...base,solicitar:vi.fn<typeof fetch>().mockResolvedValueOnce(json({},500))})).rejects.toThrow("RECORDATORIOS_NO_DISPONIBLES");
  const solicitar=vi.fn<typeof fetch>();
  for(const c of [{url:"http://qa.example.invalid"},{integranteId:"x"},{ahora:"ayer"}])await expect(listarRecordatorios({...base,...c,solicitar})).rejects.toThrow("CONFIGURACION_INVALIDA");
  expect(solicitar).not.toHaveBeenCalled();
 });
});
describe("3.3 · programación y presentación",()=>{
 it("programa para una familia con el instante dado",async()=>{
  const solicitar=vi.fn<typeof fetch>().mockResolvedValueOnce(json({creados:3,cancelados:0}));
  expect(await programarRecordatorios({...base,solicitar})).toBe(3);
  expect(JSON.parse(String(solicitar.mock.calls[0][1]?.body))).toEqual({p_ahora:base.ahora,p_familia:familiaId});
  await expect(programarRecordatorios({...base,solicitar:vi.fn<typeof fetch>().mockResolvedValueOnce(json({creados:-1}))})).rejects.toThrow("RESPUESTA_INVALIDA");
 });
 it("presenta el aviso en hora de Chile y el plazo civil sin correrse de día",()=>{
  const p=presentarRecordatorio({id:id(1),regla:"pagos_3_dias",enviar_en:"2026-12-17T12:00:00+00:00",titulo:"Luz",plazo_fecha:"2026-12-20",plazo_hora:null});
  expect(p.aviso).toContain("17 de diciembre");expect(p.aviso).toContain("09:00");
  expect(p.plazo).toContain("20 de diciembre");expect(p.pago).toBe(true);
  const q=presentarRecordatorio({id:id(2),regla:"hora_antes",enviar_en:"2026-07-10T13:00:00Z",titulo:"Colegio",plazo_fecha:"2026-07-10",plazo_hora:"10:00:00"});
  expect(q.aviso).toContain("09:00");expect(q.plazo).toMatch(/10 de julio, 10:00$/);expect(q.pago).toBe(false);
 });
});
