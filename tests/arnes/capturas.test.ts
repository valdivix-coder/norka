import {describe,it,expect} from "vitest";
import {diaCaptura,diaConfiable,guardarCaptura,sincronizarCapturas} from "../../src/core/usecases/capturas";
import type {CapturaPendiente} from "../../src/core/domain/captura";
import {crearAlmacenCaptura} from "../../src/data/capturas-supabase";
const id="00000000-0000-4000-8000-000000000001";
const p:CapturaPendiente={id,texto:"  Comprar pan  ",origen:"texto",cuentaId:"a",familiaId:"f"};
describe("Captura 2.2/2.3",()=>{
  it("V8-7 devuelve cada guardada en orden, mantiene los recibos y se detiene ante un fallo",async()=>{
    const entradas=[p,{...p,id:"00000000-0000-4000-8000-000000000002",texto:"Comprar leche",origen:"voz" as const},{...p,id:"00000000-0000-4000-8000-000000000003",texto:"Comprar arroz"}];
    let filas=[{...p,cuentaId:"otra"},...entradas,{...p,familiaId:"otra"}];
    const llamadas:string[]=[];
    const cola={guardar:async()=>{},listar:async()=>filas,quitar:async(d:CapturaPendiente)=>{filas=filas.filter(x=>x!==d);}};
    const r=await sincronizarCapturas(cola,"a","f",{guardar:async(d)=>{
      llamadas.push(d.id);if(d.id===entradas[2].id)throw Error("red");
      return {captura_id:d.id,tarea_id:d.id};
    }});
    expect(llamadas).toEqual(entradas.map(e=>e.id));
    expect(r.guardadas).toEqual(entradas.slice(0,2).map(({id,texto,origen})=>({entrada:{id,texto,origen},guardada:{captura_id:id,tarea_id:id}})));
    expect(r.enviadas).toBe(2);expect(r.ultima).toEqual(r.guardadas[1]);expect(r.pendientes).toBe(3);
    expect(filas).toContain(entradas[2]);expect(filas.filter(e=>e.cuentaId!=="a"||e.familiaId!=="f")).toHaveLength(2);
  });
  it("V8-7 limita cada vuelta a cinco y recupera el resto sin duplicar",async()=>{
    let filas=Array.from({length:7},(_,n)=>({...p,id:`00000000-0000-4000-8000-${String(n+1).padStart(12,"0")}`}));
    const ids=filas.map(e=>e.id),enviadas:string[]=[];
    const cola={guardar:async()=>{},listar:async()=>filas,quitar:async(d:CapturaPendiente)=>{filas=filas.filter(x=>x!==d);}};
    const almacen={guardar:async(d:typeof p)=>{enviadas.push(d.id);return {captura_id:d.id,tarea_id:d.id};}};
    const primera=await sincronizarCapturas(cola,"a","f",almacen,5);
    expect(primera.enviadas).toBe(5);expect(primera.guardadas.map(e=>e.entrada.id)).toEqual(ids.slice(0,5));expect(primera.pendientes).toBe(2);
    const segunda=await sincronizarCapturas(cola,"a","f",almacen,5);
    expect(segunda.enviadas).toBe(2);expect(segunda.guardadas.map(e=>e.entrada.id)).toEqual(ids.slice(5));expect(segunda.pendientes).toBe(0);
    const vacia=await sincronizarCapturas(cola,"a","f",almacen,5);
    expect(vacia).toEqual({enviadas:0,ultima:null,pendientes:0,guardadas:[]});expect(enviadas).toEqual(ids);
  });
  it("conserva texto original y no admite texto vacío",async()=>{
    const guardar=async(d:typeof p)=>({captura_id:d.id,tarea_id:d.texto});
    const a={guardar:guardar as Parameters<typeof guardarCaptura>[1]["guardar"]};
    expect((await guardarCaptura(p,a)).tarea_id).toBe(p.texto);
    await expect(guardarCaptura({...p,texto:" "},a)).rejects.toThrow("CAPTURA_INVALIDA");
  });
  it("no elimina pendientes si el servidor falla y no envía otra cuenta",async()=>{
    let filas=[p,{...p,cuentaId:"b"}];let llamadas=0;
    const cola={guardar:async()=>{},listar:async()=>filas,quitar:async(d:CapturaPendiente)=>{filas=filas.filter(x=>x!==d);}};
    expect((await sincronizarCapturas(cola,"a","f",{guardar:async()=>{throw Error("red");}})).enviadas).toBe(0);
    expect(filas).toHaveLength(2);
    expect((await sincronizarCapturas(cola,"a","f",{guardar:async()=>{llamadas++;return {captura_id:id,tarea_id:id};}})).enviadas).toBe(1);
    expect(llamadas).toBe(1);expect(filas[0].cuentaId).toBe("b");
  });
  it("el adaptador no usa familia o autor del cuerpo recibido",async()=>{
    const a=crearAlmacenCaptura({url:"https://qa.example",claveServicio:"qa",familiaId:"f",cuentaId:"a",solicitar:(async(_u:URL,init:RequestInit)=>{
      const body=JSON.parse(String(init.body));expect(body.p_familia).toBe("f");expect(body.p_cuenta).toBe("a");expect(body.p_texto).toBe(p.texto);
      return Response.json({captura_id:id,tarea_id:id});
    }) as typeof fetch});
    expect((await guardarCaptura(p,a)).captura_id).toBe(id);
  });
  it("A5-5 envía en el orden de la cola, en tandas de cinco y dos, sin perder ni repetir",async()=>{
    // Identificadores decrecientes: el orden lo pone la cola, no el identificador.
    let filas=Array.from({length:7},(_,n)=>({...p,id:`00000000-0000-4000-8000-${String(9-n).padStart(12,"0")}`}));
    const escritas=filas.map(e=>e.id),recibidas:string[]=[];
    const cola={guardar:async()=>{},listar:async()=>filas,quitar:async(d:CapturaPendiente)=>{filas=filas.filter(x=>x!==d);}};
    const almacen={guardar:async(d:typeof p)=>{recibidas.push(d.id);return {captura_id:d.id,tarea_id:d.id};}};
    expect(await sincronizarCapturas(cola,"a","f",almacen,5)).toMatchObject({enviadas:5,pendientes:2});
    expect(await sincronizarCapturas(cola,"a","f",almacen,5)).toMatchObject({enviadas:2,pendientes:0});
    expect(recibidas).toEqual(escritas);
  });
  it("A5-6 devuelve el día de la captura al sincronizar y no lo manda a guardar",async()=>{
    const sinDia:CapturaPendiente={...p,id:"00000000-0000-4000-8000-000000000002"};
    let filas:CapturaPendiente[]=[{...p,capturadaEl:"2026-12-21"},sinDia];
    const recibidas:unknown[]=[];
    const cola={guardar:async()=>{},listar:async()=>filas,quitar:async(d:CapturaPendiente)=>{filas=filas.filter(x=>x!==d);}};
    const r=await sincronizarCapturas(cola,"a","f",{guardar:async d=>{recibidas.push(d);return {captura_id:d.id,tarea_id:d.id};}});
    expect(r.guardadas.map(g=>g.entrada.capturadaEl)).toEqual(["2026-12-21",undefined]);
    expect(recibidas).toStrictEqual([p,sinDia].map(({id,texto,origen})=>({id,texto,origen})));
  });
  it.each([
    // Verano (UTC-3) e invierno (UTC-4): un minuto antes y uno después de la medianoche de Santiago.
    ["2027-01-15T02:59:00Z","2027-01-14"],["2027-01-15T03:01:00Z","2027-01-15"],
    ["2027-07-15T03:59:00Z","2027-07-14"],["2027-07-15T04:01:00Z","2027-07-15"],
    // Cambio de hora: el 4-abr-2026 a las 24:00 el reloj vuelve a las 23:00; el 5-sep-2026 a las 24:00 salta a la 1:00.
    ["2026-04-05T02:59:00Z","2026-04-04"],["2026-04-05T03:30:00Z","2026-04-04"],["2026-04-05T04:01:00Z","2026-04-05"],
    ["2026-09-06T03:59:00Z","2026-09-05"],["2026-09-06T04:01:00Z","2026-09-06"],
  ])("A5-6 a las %s el día de Santiago es %s",(instante,dia)=>{expect(diaCaptura(new Date(instante))).toBe(dia);});
  it.each([
    [undefined,true],["2026-12-22",true],["2026-12-21",true],["2026-12-15",true],
    ["2026-12-14",false],["2026-12-23",false],[null,false],["",false],["2026-02-30",false],["22-12-2026",false],[20261222,false],
  ])("A5-6 con hoy 22-dic, una captura del %s se interpreta: %s",(dia,si)=>{expect(diaConfiable(dia,"2026-12-22")).toBe(si);});
  it("A5-6 la ventana de 7 días cuenta días civiles también en los cambios de hora",()=>{
    for(const [hoy,limite,fuera] of [["2026-04-08","2026-04-01","2026-03-31"],["2026-09-09","2026-09-02","2026-09-01"]]){
      expect(diaConfiable(limite,hoy)).toBe(true);expect(diaConfiable(fuera,hoy)).toBe(false);
    }
  });
});
