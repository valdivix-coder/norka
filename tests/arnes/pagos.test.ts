import {describe,expect,it,vi,afterEach} from "vitest";
import {normalizarRut,rutValido,formatearRut,formatearMonto,leerMonto,textoTransferencia,portalSeguro,pagadoresEnOrden,
 historialDeFicha,prepararDatosFicha,HISTORIAL_POR_FICHA,type FichaPago,type PagoRegistrado} from "../../src/core/usecases/pagos";
import {esquemaPedidoFicha,esquemaPedidoPago,esquemaPedidoVinculo} from "../../src/core/contracts/pagos";
import {ErrorPago,guardarFicha,leerPagos,registrarPago,vincularFicha} from "../../src/data/pagos-supabase";
import {pagosManual} from "../../src/data/pagos-manual";

// 3.8 · Todos los datos son sintéticos: RUT de ejemplo calculados, cuentas y correos inventados.
const id=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`;
const FAMILIA=id(1),OTRA=id(9),CUENTA=id(2),YO=id(5),ANA=id(6),FICHA=id(70),RESP=id(80),TAREA=id(90),PAGO=id(100);
const URL_QA="https://qa.example.test";
const conexion=(solicitar:typeof fetch)=>({url:URL_QA,claveServicio:"clave-sintetica",familiaId:FAMILIA,cuentaId:CUENTA,solicitar});
const respuesta=(cuerpo:unknown,estado=200)=>new Response(JSON.stringify(cuerpo),{status:estado,headers:{"Content-Type":"application/json"}});
const fila=(extra:Record<string,unknown>={})=>({id:FICHA,familia_id:FAMILIA,nombre:"Cuota de curso",destinatario:"Centro de padres QA",banco:"Banco QA",
 tipo_cuenta:"corriente",numero_cuenta:"000-111-222",rut:"11111111-1",correo:"qa@example.test",monto_habitual:45000,enlace_portal:null,revision:0,...extra});
const ficha=(extra:Partial<FichaPago>={}):FichaPago=>({id:FICHA,nombre:"Cuota",destinatario:null,banco:null,tipo_cuenta:null,numero_cuenta:null,rut:null,
 correo:null,monto_habitual:null,enlace_portal:null,revision:0,...extra});

describe("3.8 · RUT y montos (núcleo)",()=>{
 it("valida el dígito verificador por módulo 11, incluido K y 0",()=>{
  expect(rutValido("11111111-1")).toBe(true);
  expect(rutValido("11111111-2")).toBe(false);
  expect(rutValido("10000013-K")).toBe(true);
  expect(rutValido("1-9")).toBe(true);
  expect(rutValido("01111111-1")).toBe(false);
 });
 it("normaliza como se escriba y rechaza lo inválido",()=>{
  expect(normalizarRut("11.111.111-1")).toBe("11111111-1");
  expect(normalizarRut(" 10.000.013 k ")).toBe("10000013-K");
  expect(normalizarRut("111111111")).toBe("11111111-1");
  expect(normalizarRut("11.111.111-2")).toBeNull();
  expect(normalizarRut("abc")).toBeNull();
  expect(normalizarRut("0-0")).toBeNull();
  expect(formatearRut("11111111-1")).toBe("11.111.111-1");
 });
 it("formatea montos como en la guía y lee solo pesos enteros",()=>{
  expect(formatearMonto(1240000)).toBe("$ 1.240.000");
  expect(formatearMonto(500)).toBe("$ 500");
  expect(()=>formatearMonto(12.5)).toThrow();
  expect(leerMonto("45.000")).toBe(45000);
  expect(leerMonto("$ 45000")).toBe(45000);
  for(const malo of ["12,5","12.50","0","-3","","1.0000","1000000000"])expect(leerMonto(malo)).toBeNull();
 });
});

describe("3.8 · ficha de pago (núcleo)",()=>{
 it("arma el texto de transferencia en el orden de §6.5 y omite lo vacío",()=>{
  expect(textoTransferencia(ficha({destinatario:"Centro QA",rut:"11111111-1",banco:"Banco QA",tipo_cuenta:"vista",numero_cuenta:"123",correo:"qa@example.test"})))
   .toBe("Centro QA\n11.111.111-1\nBanco QA\nCuenta vista\n123\nqa@example.test");
  expect(textoTransferencia(ficha({banco:"Banco QA",correo:"qa@example.test"}))).toBe("Banco QA\nqa@example.test");
  expect(textoTransferencia(ficha())).toBe("");
 });
 it("solo abre portales https sin credenciales",()=>{
  expect(portalSeguro("https://pagos.example.test/cuota")).toBe("https://pagos.example.test/cuota");
  for(const malo of ["http://pagos.example.test","javascript:alert(1)","https://u:c@pagos.example.test","data:text/html,x",null,"x".repeat(501)])
   expect(portalSeguro(malo)).toBeNull();
 });
 it("pone primero a quien marca en «¿Quién lo pagó?»",()=>{
  const lista=[{id:ANA,nombre:"Ana"},{id:YO,nombre:"Yo"}];
  expect(pagadoresEnOrden(lista,YO).map(i=>i.id)).toEqual([YO,ANA]);
  expect(pagadoresEnOrden(lista,id(77)).map(i=>i.id)).toEqual([ANA,YO]);
 });
 it("el historial de una ficha va de lo más reciente a lo más antiguo y tiene tope",()=>{
  const pagos:PagoRegistrado[]=Array.from({length:15},(_,n)=>({id:id(200+n),tarea_id:id(300+n),ficha_de_pago_id:n===0?id(71):FICHA,monto:1000,
   fecha:`2026-${String(1+(n%12)).padStart(2,"0")}-0${1+(n%9)}`,pagado_por:YO,marcado_por:YO}));
  const h=historialDeFicha(pagos,FICHA);
  expect(h).toHaveLength(HISTORIAL_POR_FICHA);
  expect(h.every(p=>p.ficha_de_pago_id===FICHA)).toBe(true);
  expect([...h].sort((a,b)=>b.fecha.localeCompare(a.fecha))).toEqual(h);
 });
 it("prepara y normaliza los datos, o dice qué campo falla",()=>{
  expect(prepararDatosFicha({nombre:"  Cuota  ",rut:"11.111.111-1",numero_cuenta:"000 111",correo:" QA@Example.TEST ",monto_habitual:"45.000",banco:""}))
   .toEqual({ok:true,datos:{nombre:"Cuota",rut:"11111111-1",numero_cuenta:"000111",correo:"qa@example.test",monto_habitual:45000,banco:null}});
  expect(prepararDatosFicha({nombre:""})).toEqual({ok:false,campo:"nombre"});
  expect(prepararDatosFicha({rut:"11.111.111-2"})).toEqual({ok:false,campo:"rut"});
  expect(prepararDatosFicha({monto_habitual:12.5})).toEqual({ok:false,campo:"monto_habitual"});
  expect(prepararDatosFicha({enlace_portal:"http://x.test"})).toEqual({ok:false,campo:"enlace_portal"});
  expect(prepararDatosFicha({tipo_cuenta:"cripto"})).toEqual({ok:false,campo:"tipo_cuenta"});
  expect(prepararDatosFicha({clave:"1234"})).toEqual({ok:false,campo:"clave"});
  expect(prepararDatosFicha({})).toEqual({ok:false,campo:"datos"});
 });
});

describe("3.8 · contratos",()=>{
 it("aceptan solo lo previsto",()=>{
  expect(esquemaPedidoPago.safeParse({pagoId:PAGO,tareaId:TAREA,revision:0,monto:45000,pagadoPor:YO}).success).toBe(true);
  for(const monto of [0,12.5,1_000_000_000,"45000"])
   expect(esquemaPedidoPago.safeParse({pagoId:PAGO,tareaId:TAREA,revision:0,monto,pagadoPor:YO}).success).toBe(false);
  expect(esquemaPedidoPago.safeParse({pagoId:PAGO,tareaId:TAREA,revision:0,monto:1,pagadoPor:YO,cuenta:CUENTA}).success).toBe(false);
  expect(esquemaPedidoFicha.safeParse({fichaId:FICHA,revision:-1,datos:{nombre:"Cuota"}}).success).toBe(true);
  expect(esquemaPedidoFicha.safeParse({fichaId:FICHA,revision:-1,datos:{}}).success).toBe(false);
  expect(esquemaPedidoFicha.safeParse({fichaId:FICHA,revision:0,datos:{clave:"x"}}).success).toBe(false);
  expect(esquemaPedidoVinculo.safeParse({responsabilidadId:RESP,revision:2,fichaId:null}).success).toBe(true);
 });
});

describe("3.8 · adaptador de datos (servidor)",()=>{
 const tareaHecha=(extra:Record<string,unknown>={})=>({id:TAREA,familia_id:FAMILIA,titulo:"Cuota",estado:"hecha",plazo_fecha:"2026-12-10",plazo_hora:null,
  por_revisar:false,persona_a_cargo_id:null,ambito_id:null,ejecutor_id:YO,revision:3,
  pago:{id:PAGO,familia_id:FAMILIA,tarea_id:TAREA,ficha_de_pago_id:FICHA,monto:45000,fecha:"2026-12-10",metodo:"manual",pagado_por:ANA,marcado_por:YO},...extra});
 const pedido={pagoId:PAGO,tareaId:TAREA,revision:2,monto:45000,pagadoPor:ANA};
 it("registra el pago con un solo llamado y sin la cuenta del navegador",async()=>{
  const solicitar=vi.fn<typeof fetch>(async()=>respuesta(tareaHecha()));
  const r=await registrarPago(conexion(solicitar as unknown as typeof fetch),pedido);
  expect(r.pago).toMatchObject({monto:45000,pagado_por:ANA});
  expect(r.tarea).toMatchObject({estado:"hecha",revision:3});
  expect(String(solicitar.mock.calls[0][0])).toBe(URL_QA+"/rest/v1/rpc/registrar_pago");
  expect(JSON.parse(String(solicitar.mock.calls[0][1]?.body))).toEqual({p_familia:FAMILIA,p_cuenta:CUENTA,p_pago:PAGO,p_tarea:TAREA,p_revision:2,p_monto:45000,p_pagado_por:ANA});
 });
 it("no acepta una respuesta que no corresponde a lo pedido",async()=>{
  for(const mala of [tareaHecha({familia_id:OTRA}),tareaHecha({estado:"pendiente"}),tareaHecha({revision:2}),
   tareaHecha({pago:{...tareaHecha().pago,monto:1}}),tareaHecha({pago:{...tareaHecha().pago,pagado_por:YO}}),tareaHecha({pago:null})])
   await expect(registrarPago(conexion((async()=>respuesta(mala)) as unknown as typeof fetch),pedido)).rejects.toMatchObject({motivo:"respuesta"});
 });
 it("traduce los errores de la base a motivos, sin texto libre",async()=>{
  for(const [mensaje,motivo] of [["CONFLICTO_REVISION","conflicto"],["TAREA_CERRADA","cerrada"],["SIN_FICHA","sin_ficha"],["PAGADOR_INVALIDO","pagador"],
   ["FUERA_DE_FAMILIA","no_encontrada"],["otra cosa","conexion"]] as const){
   const e=await registrarPago(conexion((async()=>respuesta({message:mensaje},400)) as unknown as typeof fetch),pedido).catch(x=>x);
   expect(e).toBeInstanceOf(ErrorPago);expect(e.motivo).toBe(motivo);
  }
 });
 it("guarda una ficha normalizada y comprueba lo guardado",async()=>{
  const solicitar=vi.fn<typeof fetch>(async()=>respuesta({ficha:fila({revision:0}),responsabilidad:{id:RESP,revision:4,ficha_de_pago_id:FICHA}}));
  const r=await guardarFicha(conexion(solicitar as unknown as typeof fetch),{fichaId:FICHA,revision:-1,datos:{nombre:"Cuota de curso",rut:"11.111.111-1"},responsabilidad:{id:RESP,revision:3}});
  expect(r.responsabilidad).toEqual({id:RESP,revision:4,ficha_de_pago_id:FICHA});
  expect(JSON.parse(String(solicitar.mock.calls[0][1]?.body)).p_datos).toEqual({nombre:"Cuota de curso",rut:"11111111-1"});
  await expect(guardarFicha(conexion((async()=>respuesta({ficha:fila({rut:"22222222-2"})})) as unknown as typeof fetch),
   {fichaId:FICHA,revision:-1,datos:{nombre:"Cuota de curso",rut:"11111111-1"}})).rejects.toMatchObject({motivo:"respuesta"});
  await expect(guardarFicha(conexion(vi.fn() as unknown as typeof fetch),{fichaId:FICHA,revision:-1,datos:{banco:"Banco QA"}})).rejects.toMatchObject({motivo:"datos"});
 });
 it("vincula y desvincula comprobando la respuesta",async()=>{
  const r=await vincularFicha(conexion((async()=>respuesta({id:RESP,revision:5,ficha_de_pago_id:null})) as unknown as typeof fetch),{responsabilidadId:RESP,revision:4,fichaId:null});
  expect(r).toEqual({id:RESP,revision:5,ficha_de_pago_id:null});
  await expect(vincularFicha(conexion((async()=>respuesta({id:RESP,revision:5,ficha_de_pago_id:FICHA})) as unknown as typeof fetch),
   {responsabilidadId:RESP,revision:4,fichaId:null})).rejects.toMatchObject({motivo:"respuesta"});
 });
 it("lee fichas, vínculos, tareas abiertas y pagos de una sola familia",async()=>{
  const solicitar=vi.fn(async(d:URL|RequestInfo)=>{
   const u=new URL(String(d));
   expect(u.searchParams.get("familia_id")).toBe("eq."+FAMILIA);
   switch(u.pathname){
    case "/rest/v1/fichas_de_pago":return respuesta([fila({revision:"2"})]);
    case "/rest/v1/responsabilidades":return respuesta([{id:RESP,familia_id:FAMILIA,ficha_de_pago_id:FICHA}]);
    case "/rest/v1/pagos":return respuesta([tareaHecha().pago]);
    case "/rest/v1/tareas":return respuesta([{id:TAREA,familia_id:FAMILIA,responsabilidad_id:RESP}]);
   }
   return respuesta([],404);
  });
  const r=await leerPagos(conexion(solicitar as unknown as typeof fetch));
  expect(r.fichas[0].revision).toBe(2);
  expect(r.fichaDeResponsabilidad).toEqual({[RESP]:FICHA});
  expect(r.fichaDeTarea).toEqual({[TAREA]:FICHA});
  expect(r.pagos).toHaveLength(1);
 });
 it("una fila de otra familia invalida toda la lectura",async()=>{
  const solicitar=async(d:URL|RequestInfo)=>new URL(String(d)).pathname.endsWith("fichas_de_pago")?respuesta([fila({familia_id:OTRA})]):respuesta([]);
  await expect(leerPagos(conexion(solicitar as unknown as typeof fetch))).rejects.toThrow("RESPUESTA_INVALIDA");
 });
 it("no funciona en el navegador ni sin https",async()=>{
  await expect(leerPagos({...conexion(vi.fn() as unknown as typeof fetch),url:"http://qa.example.test"})).rejects.toThrow("CONFIGURACION_INVALIDA");
 });
});

describe("3.8 · adaptador manual del puerto",()=>{
 afterEach(()=>{vi.unstubAllGlobals();});
 it("copia y abre solo portales seguros, sin referencia de vuelta",async()=>{
  const writeText=vi.fn(async()=>{});const open=vi.fn();
  vi.stubGlobal("navigator",{clipboard:{writeText}});vi.stubGlobal("window",{open});
  const puerto=pagosManual(async()=>({ok:false,motivo:"conexion"}));
  expect(puerto.metodo).toBe("manual");
  expect(await puerto.copiar("Banco QA")).toBe(true);
  expect(await puerto.copiar("")).toBe(false);
  expect(puerto.abrir("https://pagos.example.test/x")).toBe(true);
  expect(open).toHaveBeenCalledWith("https://pagos.example.test/x","_blank","noopener,noreferrer");
  expect(puerto.abrir("javascript:alert(1)")).toBe(false);
  expect(open).toHaveBeenCalledTimes(1);
 });
 it("si el teléfono no deja copiar, lo dice en vez de fallar",async()=>{
  vi.stubGlobal("navigator",{clipboard:{writeText:async()=>{throw new Error("no");}}});
  expect(await pagosManual(async()=>({ok:false,motivo:"conexion"})).copiar("x")).toBe(false);
 });
});

describe("3.8 · Buscar fichas de pago",()=>{
 it("indexa solo nombre y destinatario; nunca cuenta, RUT ni correo",async()=>{
  const {indiceBuscar}=await import("../../src/lib/familia/buscar-presentacion");
  const {buscar}=await import("../../src/core/usecases/buscar");
  const indice=indiceBuscar("/familia/x",[],[],null,[{id:FICHA,nombre:"Cuota de curso",destinatario:"Centro QA",monto_habitual:45000}]);
  expect(buscar(indice,"cuota")[0]).toMatchObject({grupo:"pagos",total:1});
  expect(buscar(indice,"centro qa")[0].grupo).toBe("pagos");
  expect(indice[0].lineas).toEqual(["Centro QA","Monto habitual: $ 45.000"]);
  expect(JSON.stringify(indice)).not.toMatch(/11111111|example\.test|000-111/);
 });
});
