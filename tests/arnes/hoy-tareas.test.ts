import {describe,expect,it,vi,afterEach} from "vitest";
import {aplicarCambio,cambioInverso,motivoInvalido,posponerAManana,CON_DESHACER,type TareaHoy,type CambioTarea} from "../../src/core/usecases/cambiar-tarea";
import {armarHoy,pasaFiltro,periodoAvisado} from "../../src/core/usecases/hoy";
import {calcularAvance,periodoSemana} from "../../src/core/usecases/avance";
import {recordatoriosPorDefecto} from "../../src/core/usecases/recordatorios";
import {fechaFamilia,sumarDias} from "../../src/core/usecases/recurrencia";
import {esquemaPedidoCambio} from "../../src/core/contracts/cambio-tarea";
import {cambiarTarea,ErrorCambioTarea} from "../../src/data/tareas-supabase";
import {listarTareasConRevision,listarTareasDelPeriodo,listarVencidasDe,LIMITE_VENCIDAS} from "../../src/data/avance-supabase";
import {ambitoEnHoy,unirTareas} from "../../src/lib/familia/hoy-presentacion";
import {reiniciarHaptica,vibrarDeshacer} from "../../src/data/haptica";

const id=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`;
const FAMILIA=id(1),OTRA=id(9),YO=id(5),ANA=id(6),EMILIA=id(50),HOGAR=id(51),SALUD=id(60),PAGOS=id(61);
// Jueves 10 de diciembre de 2026: la semana va del lunes 7 al domingo 13.
const HOY="2026-12-10";
const tarea=(n:number,extra:Partial<TareaHoy>={}):TareaHoy=>({id:id(n),titulo:"T"+n,estado:"pendiente",plazo_fecha:HOY,plazo_hora:null,
 por_revisar:false,persona_a_cargo_id:EMILIA,ambito_id:SALUD,ejecutor_id:YO,revision:0,...extra});

describe("3.5 · cambios de una tarea (núcleo)",()=>{
 it("aplica cada acción sin tocar la revisión, que la confirma el servidor",()=>{
  const t=tarea(1,{plazo_hora:"18:00:00",revision:4});
  expect(aplicarCambio(t,{accion:"hecha"})).toMatchObject({estado:"hecha",revision:4,plazo_fecha:HOY});
  expect(aplicarCambio(t,{accion:"posponer",fecha:"2026-12-11",hora:"18:00:00"})).toMatchObject({estado:"pospuesta",plazo_fecha:"2026-12-11",plazo_hora:"18:00:00"});
  expect(aplicarCambio(t,{accion:"cambiar_plazo",fecha:"2026-12-20",hora:null})).toMatchObject({estado:"pendiente",plazo_fecha:"2026-12-20",plazo_hora:null});
  expect(aplicarCambio(t,{accion:"editar",titulo:"  Mochilas  "}).titulo).toBe("Mochilas");
  expect(aplicarCambio(t,{accion:"descartar"}).estado).toBe("descartada");
  expect(aplicarCambio({...t,estado:"hecha"},{accion:"restaurar",estado:"pendiente",fecha:HOY,hora:null}).estado).toBe("pendiente");
  expect(t.estado).toBe("pendiente"); // no muta la original
 });
 it.each<[string,Partial<TareaHoy>,CambioTarea,string]>([
  ["hecha no se vuelve a marcar",{estado:"hecha"},{accion:"hecha"},"TAREA_CERRADA"],
  ["descartada no se pospone",{estado:"descartada"},{accion:"posponer",fecha:"2026-12-11",hora:null},"TAREA_CERRADA"],
  ["por revisar va a su tarjeta",{por_revisar:true},{accion:"hecha"},"TAREA_POR_REVISAR"],
  ["posponer sin fecha",{},{accion:"posponer",fecha:null as unknown as string,hora:null},"DATOS_INVALIDOS"],
  ["hora sin fecha",{},{accion:"cambiar_plazo",fecha:null,hora:"09:00"},"DATOS_INVALIDOS"],
  ["fecha imposible",{},{accion:"cambiar_plazo",fecha:"2026-02-30",hora:null},"DATOS_INVALIDOS"],
  ["hora imposible",{},{accion:"cambiar_plazo",fecha:HOY,hora:"25:00"},"DATOS_INVALIDOS"],
  ["título vacío",{},{accion:"editar",titulo:"   "},"DATOS_INVALIDOS"],
  ["título de más de 200",{},{accion:"editar",titulo:"x".repeat(201)},"DATOS_INVALIDOS"],
  ["restaurar a hecha",{estado:"hecha"},{accion:"restaurar",estado:"hecha" as "pendiente",fecha:HOY,hora:null},"DATOS_INVALIDOS"],
 ])("rechaza: %s",(_n,extra,cambio,motivo)=>{
  expect(motivoInvalido(tarea(1,extra),cambio)).toBe(motivo);
  expect(()=>aplicarCambio(tarea(1,extra),cambio)).toThrow(motivo);
 });
 it("200 caracteres con tildes y emoji cuentan como 200",()=>{
  expect(motivoInvalido(tarea(1),{accion:"editar",titulo:"á".repeat(199)+"🙂"})).toBeNull();
 });
 it("«Deshacer» devuelve el estado y el plazo exactos de antes",()=>{
  const antes=tarea(1,{estado:"pospuesta",plazo_fecha:"2026-12-09",plazo_hora:"08:30:00"});
  expect(cambioInverso(antes,{accion:"hecha"})).toEqual({accion:"restaurar",estado:"pospuesta",fecha:"2026-12-09",hora:"08:30:00"});
  expect(cambioInverso(antes,{accion:"posponer",fecha:"2026-12-11",hora:null})).toEqual({accion:"restaurar",estado:"pospuesta",fecha:"2026-12-09",hora:"08:30:00"});
  expect(cambioInverso(antes,{accion:"editar",titulo:"x"})).toEqual({accion:"editar",titulo:"T1"});
  expect(cambioInverso(antes,{accion:"cambiar_plazo",fecha:null,hora:null})).toEqual({accion:"cambiar_plazo",fecha:"2026-12-09",hora:"08:30:00"});
  const ida=aplicarCambio(antes,{accion:"descartar"});
  expect(aplicarCambio(ida,cambioInverso(antes,{accion:"descartar"}))).toEqual(antes);
  expect(()=>cambioInverso(tarea(1,{estado:"hecha"}),{accion:"descartar"})).toThrow("TAREA_CERRADA");
 });
 it("solo Hecho, Posponer y Descartar dejan «Deshacer»",()=>{
  expect([...CON_DESHACER].sort()).toEqual(["descartar","hecha","posponer"]);
 });
 it("posponer es a mañana y conserva la hora; si el plazo era futuro, al día siguiente de ese plazo",()=>{
  expect(posponerAManana(tarea(1,{plazo_hora:"18:00:00"}),HOY)).toEqual({accion:"posponer",fecha:"2026-12-11",hora:"18:00:00"});
  expect(posponerAManana(tarea(1,{plazo_fecha:"2026-12-01"}),HOY)).toEqual({accion:"posponer",fecha:"2026-12-11",hora:null});
  expect(posponerAManana(tarea(1,{plazo_fecha:"2026-12-13"}),HOY)).toEqual({accion:"posponer",fecha:"2026-12-14",hora:null});
  expect(posponerAManana(tarea(1,{plazo_fecha:"2026-12-31"}),"2026-12-31").fecha).toBe("2027-01-01");
 });
});

describe("3.5 · listas de Hoy (§6.3)",()=>{
 const tareas=[
  tarea(1,{titulo:"Hoy sin hora"}),
  tarea(2,{titulo:"Hoy con hora",plazo_hora:"08:00:00",ambito_id:PAGOS}),
  tarea(3,{titulo:"Vencida antigua",plazo_fecha:"2026-11-30"}),
  tarea(4,{titulo:"De Ana hoy",ejecutor_id:ANA}),
  tarea(5,{titulo:"Mía el sábado",plazo_fecha:"2026-12-12",persona_a_cargo_id:HOGAR}),
  tarea(6,{titulo:"Hecha hoy",estado:"hecha"}),
  tarea(7,{titulo:"Por revisar",por_revisar:true}),
  tarea(8,{titulo:"Próxima semana",plazo_fecha:"2026-12-14"}),
  tarea(9,{titulo:"Sin plazo",plazo_fecha:null}),
  tarea(10,{titulo:"Vencida del lunes",plazo_fecha:"2026-12-07",estado:"pospuesta"}),
 ];
 it("«Te toca hoy»: solo mías, abiertas, con plazo hoy o vencidas; vencidas primero y luego por hora",()=>{
  const l=armarHoy(tareas,HOY,YO);
  expect(l.teToca.map(t=>t.titulo)).toEqual(["Vencida antigua","Vencida del lunes","Hoy con hora","Hoy sin hora"]);
 });
 it("«Esta semana»: de hoy al domingo, de toda la familia, por día y sin repetir «Te toca hoy»",()=>{
  const l=armarHoy(tareas,HOY,YO);
  expect(l.semana.map(d=>[d.fecha,d.tareas.map(t=>t.titulo)])).toEqual([[HOY,["De Ana hoy"]],["2026-12-12",["Mía el sábado"]]]);
 });
 it("el anillo cuenta solo la semana, con hechas y sin por revisar",()=>{
  const ids=armarHoy(tareas,HOY,YO).delPeriodo.map(t=>t.id);
  expect(ids).toEqual([1,2,4,5,6,10].map(id));
 });
 it("sin integrante conocido no inventa «Te toca hoy»",()=>{
  expect(armarHoy(tareas,HOY,null).teToca).toEqual([]);
 });
 it("los filtros por persona a cargo y por ámbito se aplican a las listas y al anillo",()=>{
  const porPersona=armarHoy(tareas,HOY,YO,{persona:HOGAR,ambito:null});
  expect(porPersona.teToca).toEqual([]);
  expect(porPersona.delPeriodo.map(t=>t.titulo)).toEqual(["Mía el sábado"]);
  const porAmbito=armarHoy(tareas,HOY,YO,{persona:null,ambito:PAGOS});
  expect(porAmbito.teToca.map(t=>t.titulo)).toEqual(["Hoy con hora"]);
  expect(pasaFiltro(tarea(1),{persona:EMILIA,ambito:SALUD})).toBe(true);
  expect(pasaFiltro(tarea(1),{persona:EMILIA,ambito:PAGOS})).toBe(false);
 });
 it("marcar «Hecho» saca la tarea de «Te toca hoy» y el anillo avanza (cuadratura)",()=>{
  const antes=calcularAvance(armarHoy(tareas,HOY,YO).delPeriodo,{desde:"2026-12-07",hasta:"2026-12-13"},HOY).familia;
  const cambiadas=tareas.map(t=>t.id===id(1)?aplicarCambio(t,{accion:"hecha"}):t);
  const l=armarHoy(cambiadas,HOY,YO);
  expect(l.teToca.some(t=>t.id===id(1))).toBe(false);
  const despues=calcularAvance(l.delPeriodo,{desde:"2026-12-07",hasta:"2026-12-13"},HOY).familia;
  expect([despues.total,despues.alDia]).toEqual([antes.total,antes.alDia+1]);
  expect(despues.alDia+despues.proximas+despues.vencidas+despues.masAdelante).toBe(despues.total);
 });
 it("posponer a la semana siguiente la saca del anillo; posponer a mañana la pasa a «Esta semana»",()=>{
  const fuera=armarHoy(tareas.map(t=>t.id===id(1)?aplicarCambio(t,{accion:"posponer",fecha:"2026-12-14",hora:null}):t),HOY,YO);
  expect(fuera.delPeriodo.some(t=>t.id===id(1))).toBe(false);
  const manana=armarHoy(tareas.map(t=>t.id===id(1)?aplicarCambio(t,posponerAManana(t,HOY)):t),HOY,YO);
  expect(manana.semana.find(d=>d.fecha==="2026-12-11")?.tareas.map(t=>t.id)).toEqual([id(1)]);
 });
 it("una tarea repetida es un error, no un doble conteo",()=>{
  expect(()=>armarHoy([tarea(1),tarea(1)],HOY,YO)).toThrow("TAREA_DUPLICADA");
 });
 it("une la semana y mis vencidas sin repetir, con la revisión más nueva",()=>{
  const u=unirTareas([tarea(1,{revision:1}),tarea(2)],[tarea(1,{revision:3}),tarea(3)]);
  expect(u.map(t=>[t.id,t.revision])).toEqual([[id(1),3],[id(2),0],[id(3),0]]);
 });
 it("el ámbito solo usa colores e íconos conocidos",()=>{
  expect(ambitoEnHoy({id:SALUD,nombre:"Salud",color:"ambito-salud",icono:"cruz",exige_plazo:true})).toEqual({id:SALUD,nombre:"Salud",color:"var(--ambito-salud)",icono:"salud",exigePlazo:true});
  expect(ambitoEnHoy({id:SALUD,nombre:"X",color:"red;background:url(x)",icono:"<svg>",exige_plazo:false})).toMatchObject({color:"var(--tinta-suave)",icono:null});
 });
});

describe("3.5 · contrato del pedido (lo único que manda el navegador)",()=>{
 const ok={tareaId:id(1),revision:2,cambio:{accion:"hecha"}};
 it("acepta los seis cambios bien formados",()=>{
  for(const cambio of [{accion:"hecha"},{accion:"posponer",fecha:"2026-12-11",hora:null},{accion:"cambiar_plazo",fecha:null,hora:null},
   {accion:"editar",titulo:"Mochilas"},{accion:"descartar"},{accion:"restaurar",estado:"pospuesta",fecha:HOY,hora:"08:30:00"}])
   expect(esquemaPedidoCambio.safeParse({...ok,cambio}).success).toBe(true);
 });
 it.each([
  ["cuenta inyectada",{...ok,cuentaId:id(2)}],["familia inyectada",{...ok,familiaId:OTRA}],["campo extra en el cambio",{...ok,cambio:{accion:"hecha",estado:"hecha"}}],
  ["acción inventada",{...ok,cambio:{accion:"borrar"}}],["revisión negativa",{...ok,revision:-1}],["revisión decimal",{...ok,revision:1.5}],
  ["tarea inválida",{...ok,tareaId:"1 or 1=1"}],["fecha inválida",{...ok,cambio:{accion:"posponer",fecha:"mañana",hora:null}}],
  ["restaurar a hecha",{...ok,cambio:{accion:"restaurar",estado:"hecha",fecha:HOY,hora:null}}],["título vacío",{...ok,cambio:{accion:"editar",titulo:" "}}],
 ])("rechaza: %s",(_n,pedido)=>{
  expect(esquemaPedidoCambio.safeParse(pedido).success).toBe(false);
 });
});

const json=(v:unknown,estado=200)=>new Response(JSON.stringify(v),{status:estado});
const cfg={url:"https://qa.example.invalid",claveServicio:"k",familiaId:FAMILIA,cuentaId:id(2)};
const respuesta=(extra:Record<string,unknown>={})=>({id:id(1),familia_id:FAMILIA,titulo:"T1",estado:"hecha",plazo_fecha:HOY,plazo_hora:"18:00:00",
 por_revisar:false,persona_a_cargo_id:EMILIA,ambito_id:SALUD,ejecutor_id:YO,cerrada_por:YO,cerrada_en:"2026-12-10T12:00:00Z",revision:"3",...extra});

describe("3.5 · adaptador de cambiar_tarea",()=>{
 it("llama a la función con la cuenta del servidor y devuelve la tarea confirmada",async()=>{
  const solicitar=vi.fn<typeof fetch>().mockResolvedValueOnce(json(respuesta()));
  const t=await cambiarTarea({...cfg,solicitar},{tareaId:id(1),revision:2,cambio:{accion:"hecha"}});
  const [destino,init]=solicitar.mock.calls[0];
  expect(String(destino)).toBe("https://qa.example.invalid/rest/v1/rpc/cambiar_tarea");
  expect(JSON.parse(String(init!.body))).toEqual({p_familia:FAMILIA,p_cuenta:id(2),p_tarea:id(1),p_revision:2,p_accion:"hecha",p_fecha:null,p_hora:null,p_titulo:null,p_estado:null});
  expect(t).toMatchObject({estado:"hecha",revision:3,plazo_hora:"18:00"});
 });
 it("manda la fecha, la hora, el título recortado y el estado a restaurar",async()=>{
  const solicitar=vi.fn<typeof fetch>()
   .mockResolvedValueOnce(json(respuesta({estado:"pospuesta",plazo_fecha:"2026-12-11"})))
   .mockResolvedValueOnce(json(respuesta({estado:"pendiente",titulo:"Mochilas"})))
   .mockResolvedValueOnce(json(respuesta({estado:"pendiente",plazo_fecha:"2026-12-09",plazo_hora:null})));
  await cambiarTarea({...cfg,solicitar},{tareaId:id(1),revision:2,cambio:{accion:"posponer",fecha:"2026-12-11",hora:"18:00:00"}});
  await cambiarTarea({...cfg,solicitar},{tareaId:id(1),revision:2,cambio:{accion:"editar",titulo:" Mochilas "}});
  await cambiarTarea({...cfg,solicitar},{tareaId:id(1),revision:2,cambio:{accion:"restaurar",estado:"pendiente",fecha:"2026-12-09",hora:null}});
  const cuerpos=solicitar.mock.calls.map(c=>JSON.parse(String(c[1]!.body)));
  expect(cuerpos[0]).toMatchObject({p_accion:"posponer",p_fecha:"2026-12-11",p_hora:"18:00:00"});
  expect(cuerpos[1]).toMatchObject({p_accion:"editar",p_titulo:"Mochilas"});
  expect(cuerpos[2]).toMatchObject({p_accion:"restaurar",p_estado:"pendiente",p_fecha:"2026-12-09"});
 });
 it.each([
  ["CONFLICTO_REVISION","conflicto"],["PLAZO_OBLIGATORIO","plazo_obligatorio"],["TAREA_CERRADA","cerrada"],["TAREA_POR_REVISAR","cerrada"],
  ["TAREA_NO_ENCONTRADA","no_encontrada"],["FUERA_DE_FAMILIA","no_encontrada"],["DATOS_INVALIDOS","datos"],["otra cosa","conexion"],
 ])("traduce %s a «%s»",async(mensaje,motivo)=>{
  const solicitar=vi.fn<typeof fetch>().mockResolvedValueOnce(json({message:mensaje},400));
  await expect(cambiarTarea({...cfg,solicitar},{tareaId:id(1),revision:2,cambio:{accion:"hecha"}})).rejects.toMatchObject({motivo});
 });
 it.each([
  ["otra familia",{familia_id:OTRA}],["otra tarea",{id:id(2)}],["revisión que no sube en 1",{revision:2}],["no quedó hecha",{estado:"pendiente"}],
  ["por revisar",{por_revisar:true}],["hora inventada",{plazo_hora:"tarde"}],["ejecutor inválido",{ejecutor_id:"x"}],
 ])("no da por guardada una respuesta con %s",async(_n,extra)=>{
  const solicitar=vi.fn<typeof fetch>().mockResolvedValueOnce(json(respuesta(extra)));
  await expect(cambiarTarea({...cfg,solicitar},{tareaId:id(1),revision:2,cambio:{accion:"hecha"}})).rejects.toMatchObject({motivo:"respuesta"});
 });
 it("no llama al servidor con datos inválidos ni sin https",async()=>{
  const solicitar=vi.fn<typeof fetch>();
  await expect(cambiarTarea({...cfg,solicitar},{tareaId:"x",revision:2,cambio:{accion:"hecha"}})).rejects.toBeInstanceOf(ErrorCambioTarea);
  await expect(cambiarTarea({...cfg,solicitar},{tareaId:id(1),revision:2,cambio:{accion:"editar",titulo:""}})).rejects.toMatchObject({motivo:"datos"});
  await expect(cambiarTarea({...cfg,url:"http://qa.example.invalid",solicitar},{tareaId:id(1),revision:2,cambio:{accion:"hecha"}})).rejects.toThrow("CONFIGURACION_INVALIDA");
  expect(solicitar).not.toHaveBeenCalled();
 });
});

describe("3.5 · lectura de Hoy con revisión y mis vencidas",()=>{
 const periodo={desde:"2026-12-07",hasta:"2026-12-13"};
 const fila=(n:number,extra:Record<string,unknown>={})=>({id:id(n),familia_id:FAMILIA,titulo:"T"+n,estado:"pendiente",plazo_fecha:"2026-12-10",
  plazo_hora:null,por_revisar:false,persona_a_cargo_id:EMILIA,ambito_id:null,ejecutor_id:YO,revision:"7",...extra});
 it("la semana trae la revisión de cada tarea; sin ella no se puede cambiar",async()=>{
  const r=await listarTareasConRevision({...cfg,periodo,solicitar:vi.fn<typeof fetch>().mockResolvedValueOnce(json([fila(1)]))});
  expect(r[0].revision).toBe(7);
  await expect(listarTareasConRevision({...cfg,periodo,solicitar:vi.fn<typeof fetch>().mockResolvedValueOnce(json([fila(1,{revision:null})]))})).rejects.toThrow("RESPUESTA_INVALIDA");
  // La lectura de 3.4 conserva su contrato: no exige ni devuelve la revisión.
  const avance=await listarTareasDelPeriodo({...cfg,periodo,solicitar:vi.fn<typeof fetch>().mockResolvedValueOnce(json([fila(1,{revision:undefined})]))});
  expect(avance[0]).not.toHaveProperty("revision");
 });
 it("pide solo mis tareas abiertas anteriores a la semana, más antiguas primero",async()=>{
  const solicitar=vi.fn<typeof fetch>().mockResolvedValueOnce(json([fila(3,{plazo_fecha:"2026-11-30"})]));
  const r=await listarVencidasDe({...cfg,integranteId:YO,antesDe:"2026-12-07",solicitar});
  const q=new URL(String(solicitar.mock.calls[0][0])).searchParams;
  expect([q.get("familia_id"),q.get("ejecutor_id"),q.get("estado"),q.get("por_revisar"),q.get("plazo_fecha"),q.get("limit")])
   .toEqual(["eq."+FAMILIA,"eq."+YO,"in.(pendiente,pospuesta)","is.false","lt.2026-12-07",String(LIMITE_VENCIDAS+1)]);
  expect(r).toEqual({tareas:[expect.objectContaining({id:id(3),revision:7})],incompleto:false});
 });
 it.each([
  ["otra familia",{familia_id:OTRA}],["de otra persona",{ejecutor_id:ANA}],["dentro de la semana",{plazo_fecha:"2026-12-07"}],
  ["hecha",{estado:"hecha"}],["por revisar",{por_revisar:true}],["sin plazo",{plazo_fecha:null}],
 ])("rechaza una vencida %s",async(_n,extra)=>{
  await expect(listarVencidasDe({...cfg,integranteId:YO,antesDe:"2026-12-07",solicitar:vi.fn<typeof fetch>().mockResolvedValueOnce(json([fila(3,{plazo_fecha:"2026-11-30",...extra})]))}))
   .rejects.toThrow("RESPUESTA_INVALIDA");
 });
 it("si hay más vencidas que el límite, muestra las más antiguas y lo dice",async()=>{
  const muchas=Array.from({length:LIMITE_VENCIDAS+1},(_,i)=>fila(100+i,{plazo_fecha:"2026-11-30"}));
  const r=await listarVencidasDe({...cfg,integranteId:YO,antesDe:"2026-12-07",solicitar:vi.fn<typeof fetch>().mockResolvedValueOnce(json(muchas))});
  expect([r.tareas.length,r.incompleto]).toEqual([LIMITE_VENCIDAS,true]);
 });
});

describe("4.3 · la tarea de un aviso siempre se puede abrir desde Hoy",()=>{
 const LUNES="2026-12-07",dias=Array.from({length:14},(_,i)=>sumarDias(LUNES,i));
 it("todo recordatorio cae en la semana o en los días avisados, cualquier día y ámbito",()=>{
  for(const plazo_fecha of dias)for(const [ambito,plazo_hora] of [["Pagos y finanzas",null],["Salud",null],["Salud","15:00"]] as const)
   for(const r of recordatoriosPorDefecto({ambito,plazo_fecha,plazo_hora})){
    const hoy=fechaFamilia(Date.parse(r.enviar_en)),semana=periodoSemana(hoy),extra=periodoAvisado(hoy);
    const cabe=(p:{desde:string;hasta:string}|null)=>!!p&&plazo_fecha>=p.desde&&plazo_fecha<=p.hasta;
    expect(cabe(semana)||cabe(extra),`${ambito} ${plazo_fecha} visto el ${hoy}`).toBe(true);
   }
 });
 it("solo mira la semana siguiente de viernes a domingo",()=>{
  expect(dias.slice(0,7).map(periodoAvisado)).toEqual([null,null,null,null,{desde:"2026-12-14",hasta:"2026-12-14"},{desde:"2026-12-14",hasta:"2026-12-15"},{desde:"2026-12-14",hasta:"2026-12-16"}]);
 });
 it("Hoy no la lista ni la cuenta",()=>{
  const l=armarHoy([tarea(1,{plazo_fecha:"2026-12-14"})],"2026-12-11",YO);
  expect([l.teToca,l.semana,l.delPeriodo]).toEqual([[],[],[]]);
 });
});

describe("3.5 · háptica de «Deshacer» (§9.5)",()=>{
 afterEach(()=>{vi.unstubAllGlobals();reiniciarHaptica();});
 it("vibra 10 · 60 · 10 ms y respeta el máximo de una cada 250 ms",()=>{
  const vibrate=vi.fn(()=>true);
  vi.stubGlobal("navigator",{vibrate});
  expect(vibrarDeshacer(1000)).toBe(true);
  expect(vibrate).toHaveBeenCalledWith([10,60,10]);
  expect(vibrarDeshacer(1100)).toBe(false);
  expect(vibrarDeshacer(1300)).toBe(true);
 });
});

import {leerToken} from "../../src/lib/movimiento";
describe("3.5 · tokens de movimiento en milisegundos",()=>{
 it("convierte segundos a milisegundos y deja igual lo demás",()=>{
  expect([leerToken(".4s"),leerToken("400ms"),leerToken(" 0.12s"),leerToken("10px"),leerToken(".5"),leerToken("800")]).toEqual([400,400,120,10,0.5,800]);
 });
});
