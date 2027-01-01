import {describe,expect,it,vi} from "vitest";
import {esquemaCambioFecha,filaFechas} from "../../src/core/contracts/fechas-familia";
import {filasDeFechas,type LecturaFechas} from "../../src/core/usecases/fechas-familia";
import {guardarCambioFecha,leerFechas} from "../../src/data/fechas-supabase";
import {indiceBuscar} from "../../src/lib/familia/buscar-presentacion";
// 5.5 · Pantalla «Fechas clave» (§6.9 y §6.11).
const id=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`,cumple=(n:string)=>`Cumpleaños de ${n}`;
const fecha=(n:number,k:object)=>({id:id(n),tipo:"celebracion",clave:null,titulo:null,persona_a_cargo_id:null,integrante_id:null,regla:null,fecha_inicio:null,activa:true,guion_id:id(1),revision:0,...k});
const crudo=(vaAlColegio=true)=>({anticipacion:{yo:id(50),guardadas:[],
 guiones:[{id:id(1),aparece_dias:14,pasos:[{id:id(11),titulo:"Regalo o detalle",dias_antes:10,ambito_id:id(90),minutos_estimados:30,solo_colegio:false}]},{id:id(2),aparece_dias:21,pasos:[]}],
 fechas:[fecha(20,{clave:"dia_de_la_madre",titulo:"Día de la Madre",regla:{tipo:"domingo",n:2,mes:5}}),fecha(21,{clave:"dia_del_padre",titulo:"Día del Padre",regla:{tipo:"domingo",n:3,mes:6},activa:false}),
  fecha(22,{tipo:"cumpleanos",persona_a_cargo_id:id(40),guion_id:id(2)}),fecha(23,{tipo:"cumpleanos",persona_a_cargo_id:id(41),guion_id:id(2)}),fecha(24,{tipo:"cumpleanos",integrante_id:id(50),guion_id:id(2)}),
  fecha(25,{tipo:"periodo_escolar",clave:"vacaciones_de_invierno",titulo:"Vacaciones de invierno",regla:{tipo:"ingresada"},fecha_inicio:"2027-06-21",guion_id:null}),
  fecha(26,{tipo:"propia",titulo:"Viaje",regla:{tipo:"ingresada"},fecha_inicio:"2027-01-10",guion_id:id(2)})],
 personas:[{id:id(40),nombre:"Emilia",tipo:"hija_hijo",cumple_dia:29,cumple_mes:2,va_al_colegio:vaAlColegio}],
 integrantes:[{id:id(50),nombre:"Ana",cumple_dia:null,cumple_mes:null}]},
 guiones:[{id:id(1),nombre:"Día de la Madre y Día del Padre",revision:3},{id:id(2),nombre:"Otro",revision:0}],finales:[{id:id(25),fecha_fin:"2027-07-02"}],ambitos:[{id:id(90),nombre:"Compras",archivado:false}]});
const leer=(c=crudo()):LecturaFechas=>filaFechas.parse(c);

describe("5.5 · lo que se ve",()=>{
 const filas=filasDeFechas(leer(),"2027-03-01",cumple),fila=(n:number)=>filas.find(f=>f.id===id(n))!;
 it("muestra la próxima fecha de cada una y deja fuera a quien ya no está",()=>{
  expect(filas.map(f=>[f.id,f.grupo,f.titulo,f.fecha])).toEqual([[id(20),"celebracion","Día de la Madre","2027-05-09"],[id(21),"celebracion","Día del Padre","2027-06-20"],[id(25),"colegio","Vacaciones de invierno","2027-06-21"],
   [id(22),"cumpleanos","Cumpleaños de Emilia","2028-02-29"],[id(24),"cumpleanos","Cumpleaños de Ana",null],[id(26),"propia","Viaje",null]]);
  expect(fila(25)).toMatchObject({fin:"2027-07-02",conFin:true});expect(fila(26).seRepite).toBe(false);expect(fila(21).activa).toBe(false);
  // Un 29 de febrero se celebra el 28 cuando el año no es bisiesto.
  expect(filasDeFechas(leer(),"2027-01-01",cumple).find(f=>f.id===id(22))?.fecha).toBe("2027-02-28");
 });
 it("dice qué otras fechas usan las mismas tareas",()=>{
  expect(fila(20).plan).toEqual({id:id(1),revision:3,avisa:14,pasos:[{id:id(11),titulo:"Regalo o detalle",diasAntes:10,ambitoId:id(90)}],compartido:["Día del Padre"]});expect(fila(25).plan).toBeNull();
 });
 it("las del colegio solo van si alguien va al colegio",()=>{expect(filasDeFechas(leer(crudo(false)),"2027-03-01",cumple).some(f=>f.grupo==="colegio")).toBe(false);});
});
describe("5.5 · lo que se puede pedir",()=>{
 const propia={accion:"propia",id:id(1),revision:null,titulo:" Aniversario ",fecha:"2027-06-05",seRepite:true,como:null},paso={id:null,titulo:"Reservar",diasAntes:7,ambitoId:id(90)};
 it("valida fechas, títulos y días",()=>{
  expect(esquemaCambioFecha.parse(propia)).toMatchObject({titulo:"Aniversario"});
  for(const x of [{...propia,fecha:"2027-02-30"},{...propia,titulo:" "},{...propia,otro:1},{accion:"plan",planId:id(1),revision:0,pasos:[{...paso,diasAntes:174}]},{accion:"plan",planId:id(1),revision:0,pasos:Array(31).fill(paso)}])expect(esquemaCambioFecha.safeParse(x).success).toBe(false);
 });
 const c=(solicitar:unknown)=>({url:"https://qa.invalid",claveServicio:"qa",familiaId:id(8),cuentaId:id(9),solicitar:solicitar as typeof fetch});
 it("manda el día y el mes si se repite, y la fecha completa si no",async()=>{
  const solicitar=vi.fn<(...a:unknown[])=>Promise<Response>>(async()=>({ok:true,json:async()=>({revision:0})}) as Response),cuerpo=(n:number)=>JSON.parse(String((solicitar.mock.calls[n][1] as RequestInit).body));
  await guardarCambioFecha(c(solicitar),esquemaCambioFecha.parse(propia));await guardarCambioFecha(c(solicitar),esquemaCambioFecha.parse({...propia,seRepite:false}));
  await guardarCambioFecha(c(solicitar),{accion:"plan",planId:id(1),revision:3,pasos:[paso]});
  expect(cuerpo(0)).toMatchObject({p_regla:{tipo:"fija",dia:5,mes:6},p_inicio:null,p_revision:null});expect(cuerpo(1)).toMatchObject({p_regla:{tipo:"ingresada"},p_inicio:"2027-06-05"});
  expect(cuerpo(2)).toEqual({p_familia:id(8),p_cuenta:id(9),p_guion:id(1),p_revision:3,p_pasos:[{id:null,titulo:"Reservar",dias_antes:7,ambito_id:id(90)}]});
 });
 it("un cambio simultáneo se distingue de una falla",async()=>{
  const falla=(message:string)=>c(async()=>({ok:false,json:async()=>({message})}));
  await expect(guardarCambioFecha(falla("FECHA_CAMBIO"),{accion:"quitar",id:id(1)})).rejects.toMatchObject({motivo:"cambio"});await expect(leerFechas(falla("x"))).rejects.toMatchObject({motivo:"conexion"});
 });
});
it("5.5 · Buscar lleva directo a la fecha",()=>{
 const x=indiceBuscar("/familia/f",[],[],null,[],[{id:id(20),titulo:"Día de la Madre",fecha:"2027-05-09"}]);
 expect(x).toEqual([{grupo:"fechas",id:id(20),titulo:"Día de la Madre",lineas:["domingo, 9 de mayo de 2027"],enlace:`/familia/f/fechas#fecha-${id(20)}`}]);
});
