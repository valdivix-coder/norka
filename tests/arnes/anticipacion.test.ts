import {readFileSync} from "node:fs";
import {describe,expect,it} from "vitest";
import {ahoraNo,revisarAnticipacion,seViene,sugerenciasDelDia,type DatosAnticipacion,type FechaClave,type Guardada,type Sugerencia} from "../../src/core/usecases/anticipacion";
import {domingoDelMes,domingoDePascua,fechaFija,type ReglaFecha} from "../../src/core/usecases/fechas-clave";
import {instanteSantiago} from "../../src/core/usecases/recordatorios";
import {sumarDias} from "../../src/core/usecases/recurrencia";

// El catálogo se lee de la migración: es el único lugar donde está escrito.
type Paso=[number,string,number,string,boolean?];
const catalogo=JSON.parse(readFileSync("supabase/migrations/0035_fechas_clave.sql","utf8").split("$json$")[1]) as {
 guiones:{clave:string;nombre:string;aparece:number;pasos:Paso[]}[];fechas:{clave:string;titulo:string;guion:string;regla:ReglaFecha;con_hijos?:boolean}[]};
const maestro=readFileSync("docs/PROMPT-MAESTRO.md","utf8");

describe("5.1 · el catálogo es el de §6.9",()=>{
 it("los 13 guiones, con sus días, pasos y minutos, coinciden con la tabla",()=>{
  const filas=maestro.split("| Fecha clave | Aparece | Pasos |")[1].split("\n\n")[0].split("\n").slice(2).map(l=>l.split("|").map(c=>c.trim()));
  const esperado=filas.map(([,nombre,aparece,pasos])=>({nombre,aparece:Number(aparece),pasos:pasos.split(" · ").map(p=>{
   const [,dias,titulo,minutos,colegio]=/^(\d+): (.+) \((\d+)(; solo si hay `va_al_colegio`)?\)$/.exec(p)!;return [Number(dias),titulo,Number(minutos),!!colegio];})}));
  expect(esperado).toHaveLength(13);
  expect(catalogo.guiones.map(g=>({nombre:g.nombre,aparece:g.aparece,pasos:g.pasos.map(p=>[p[0],p[1],p[2],!!p[4]])}))).toEqual(esperado);
 });
 it("las 8 celebraciones, con las que esperan a que haya hijas o hijos",()=>{
  const filas=maestro.split("| Celebración | Fecha | Activada al inicio |")[1].split("\n\n")[0].split("\n").slice(2).map(l=>l.split("|").map(c=>c.trim()));
  const celebraciones=catalogo.fechas.filter(f=>f.regla.tipo!=="ingresada");
  expect(celebraciones.map(f=>[f.titulo,f.con_hijos?"Solo si hay hija o hijo":"Sí"])).toEqual(filas.map(f=>[f[1].replace(/ \(.*/,""),f[3]]));
  expect(catalogo.fechas.filter(f=>f.regla.tipo==="ingresada").map(f=>f.clave)).toEqual(["inicio_de_clases","vacaciones_de_invierno","vacaciones_de_verano"]);
 });
});

describe("5.2 · cálculo de fechas",()=>{
 it.each([[2026,"2026-04-05"],[2027,"2027-03-28"],[2028,"2028-04-16"],[2029,"2029-04-01"],[2030,"2030-04-21"]])("Pascua de %i",(a,f)=>expect(domingoDePascua(a)).toBe(f));
 it("los extremos del calendario de Pascua",()=>expect([1818,2038,1954,1981].map(domingoDePascua)).toEqual(["1818-03-22","2038-04-25","1954-04-18","1981-04-19"]));
 it("domingo N de un mes, también cuando el mes empieza en domingo",()=>{
  expect([domingoDelMes(2027,5,2),domingoDelMes(2027,6,3),domingoDelMes(2027,8,2),domingoDelMes(2028,8,2)]).toEqual(["2027-05-09","2027-06-20","2027-08-08","2028-08-13"]);
 });
 it("un 29 de febrero se celebra el 28 si el año no es bisiesto",()=>expect([2027,2028,2100,2000].map(a=>fechaFija(a,2,29))).toEqual(["2027-02-28","2028-02-29","2100-02-28","2000-02-29"]));
});

// Familia inventada de PREPARACION-FASE-5 §6.
const ANA="ana",PABLO="pablo";
const colegio:Record<string,string>={inicio_de_clases:"2027-03-03",vacaciones_de_invierno:"2027-07-05",vacaciones_de_verano:"2027-12-10"};
function familia({hijas=true}={}):DatosAnticipacion&{fechas:FechaClave[]}{
 const base={clave:null,personaId:null,integranteId:null,regla:null,fechaInicio:null,activa:true};
 const personas=[...(hijas?[{id:"emilia",cumpleDia:12,cumpleMes:3,vaAlColegio:true},{id:"julieta",cumpleDia:21,cumpleMes:12,vaAlColegio:false}]:[]),{id:"luna",cumpleDia:29,cumpleMes:2,vaAlColegio:false}];
 const integrantes=[{id:ANA,cumpleDia:5,cumpleMes:1},{id:PABLO,cumpleDia:30,cumpleMes:8},{id:"rosa",cumpleDia:null,cumpleMes:null}];
 return {personas,integrantes,guiones:catalogo.guiones.map(g=>({id:g.clave,aparece:g.aparece})),fechas:[
  ...integrantes.map((i):FechaClave=>({...base,id:i.id,tipo:"cumpleanos",integranteId:i.id,guionId:"cumpleanos_adulto"})),
  ...personas.map((p):FechaClave=>({...base,id:p.id,tipo:"cumpleanos",personaId:p.id,guionId:p.id==="luna"?"cumpleanos_mascota":"cumpleanos_hija_hijo"})),
  ...catalogo.fechas.map((f):FechaClave=>({...base,id:f.clave,tipo:f.regla.tipo==="ingresada"?"periodo_escolar":"celebracion",clave:f.clave,regla:f.regla,activa:hijas||!f.con_hijos,guionId:f.guion}))]};
}
const a=(fecha:string)=>({ahoraMs:()=>instanteSantiago(fecha,"06:00")});
const guardar=(s:Sugerencia,hoy:string):Guardada=>({regla:s.regla,objetoTipo:s.objetoTipo,objetoId:s.objetoId,anio:s.anio,estado:"nueva",mostrarDesde:hoy,vecesAplazada:0});
/** Corre el motor los 365 días. Las fechas del colegio se responden el mismo día en que remo pregunta. */
function simular(datos:ReturnType<typeof familia>,saltar:readonly string[]=[]){
 const guardadas:Guardada[]=[],diario:[string,string,string,string|null][]=[];let maximo=0;
 for(let hoy="2027-01-01";hoy<="2027-12-31";hoy=sumarDias(hoy,1)){
  if(saltar.includes(hoy))continue;
  const {nuevas,vigentes}=revisarAnticipacion(datos,guardadas,a(hoy));maximo=Math.max(maximo,vigentes.length);
  for(const s of nuevas){
   guardadas.push(guardar(s,hoy));diario.push([hoy,s.regla,(s.objetoTipo==="pregunta_fecha"?"¿":"")+s.objetoId,s.fecha]);
   if(s.objetoTipo==="pregunta_fecha")datos.fechas=datos.fechas.map(f=>f.id===s.objetoId?{...f,fechaInicio:colegio[f.id]}:f);
  }
 }
 return {diario,maximo,guardadas};
}
// Escrita a mano desde §6.9 antes de que existiera el motor.
const ANIO=[
 ["2027-01-01","R1","ana","2027-01-05"],["2027-01-15","R3","¿inicio_de_clases",null],["2027-01-25","R3","inicio_de_clases","2027-03-03"],
 ["2027-02-03","R1","emilia","2027-03-12"],["2027-02-18","R1","luna","2027-02-28"],["2027-03-14","R2","pascua","2027-03-28"],
 ["2027-04-25","R2","dia_de_la_madre","2027-05-09"],["2027-05-15","R3","¿vacaciones_de_invierno",null],["2027-06-06","R2","dia_del_padre","2027-06-20"],
 ["2027-06-07","R3","vacaciones_de_invierno","2027-07-05"],["2027-07-25","R2","dia_del_nino","2027-08-08"],["2027-08-09","R1","pablo","2027-08-30"],
 ["2027-08-28","R2","fiestas_patrias","2027-09-18"],["2027-10-10","R2","halloween","2027-10-31"],["2027-10-15","R3","¿vacaciones_de_verano",null],
 ["2027-10-19","R3","vacaciones_de_verano","2027-12-10"],["2027-11-03","R2","navidad","2027-12-25"],["2027-11-14","R1","julieta","2027-12-21"],
 ["2027-12-15","R1","ana","2028-01-05"],["2027-12-22","R2","ano_nuevo","2028-01-01"]];

describe("5.3 · motor de anticipación",()=>{
 it("365 días: aparecen las 20 sugerencias en su día exacto, sin duplicados y nunca más de 3 a la vez",()=>{
  const {diario,maximo,guardadas}=simular(familia());
  expect(diario).toEqual(ANIO);expect(maximo).toBeLessThanOrEqual(3);
  expect(new Set(guardadas.map(g=>[g.regla,g.objetoTipo,g.objetoId,g.anio].join())).size).toBe(20);
 });
 it("sin hijas quedan 5 celebraciones y nada del colegio",()=>{
  const {diario}=simular(familia({hijas:false}));
  expect(diario.filter(x=>x[1]==="R2").map(x=>x[2])).toEqual(["dia_de_la_madre","dia_del_padre","fiestas_patrias","navidad","ano_nuevo"]);expect(diario.some(x=>x[1]==="R3")).toBe(false);
 });
 it("correr dos veces el mismo día no agrega nada; saltarse días no pierde sugerencias",()=>{
  const d=familia(),{nuevas}=revisarAnticipacion(d,[],a("2027-03-14")),g=nuevas.map(s=>guardar(s,"2027-03-14"));
  expect(nuevas).not.toHaveLength(0);expect(revisarAnticipacion(d,g,a("2027-03-14")).nuevas).toEqual([]);
  expect(simular(familia(),["2027-11-03","2027-11-04","2027-11-05"]).diario.find(x=>x[2]==="navidad")).toEqual(["2027-11-06","R2","navidad","2027-12-25"]);
 });
 it("el día cambia a medianoche de Chile y la fecha misma ya no se sugiere",()=>{
  const d=familia(),ver=(ms:number)=>revisarAnticipacion(d,[],{ahoraMs:()=>ms}).nuevas.map(s=>s.objetoId),medianoche=instanteSantiago("2027-11-03","00:00");
  expect(ver(medianoche-1)).not.toContain("navidad");expect(ver(medianoche)).toContain("navidad");
  expect(sugerenciasDelDia(d,"2027-12-24").map(s=>s.objetoId)).toContain("navidad");expect(sugerenciasDelDia(d,"2027-12-25").map(s=>s.objetoId)).not.toContain("navidad");
 });
 it("«Ahora no» vuelve a los 3 días, dos veces; a la tercera se descarta",()=>{
  const d=familia(),visible=(g:Guardada,hoy:string)=>revisarAnticipacion(d,[g],a(hoy)).vigentes.some(s=>s.objetoId==="navidad");
  let g=guardar(sugerenciasDelDia(d,"2027-11-03").find(s=>s.objetoId==="navidad")!,"2027-11-03");
  g=ahoraNo(g,"2027-11-03");expect([visible(g,"2027-11-05"),visible(g,"2027-11-06")]).toEqual([false,true]);
  g=ahoraNo(g,"2027-11-06");expect([visible(g,"2027-11-08"),visible(g,"2027-11-09")]).toEqual([false,true]);
  g=ahoraNo(g,"2027-11-09");expect(g.estado).toBe("descartada");expect(visible(g,"2027-12-01")).toBe(false);
 });
 it("«No sugerir esto» y lo aceptado no vuelven ese año, y sí al siguiente",()=>{
  const d=familia(),s=sugerenciasDelDia(d,"2027-11-03").find(x=>x.objetoId==="navidad")!;
  for(const estado of ["descartada","aceptada"] as const){
   const g=[{...guardar(s,"2027-11-03"),estado}],ver=(hoy:string)=>revisarAnticipacion(d,g,a(hoy)).vigentes.map(x=>x.objetoId);
   expect(ver("2027-12-01")).not.toContain("navidad");expect(ver("2028-11-03")).toContain("navidad");
  }
 });
 it("en 2028 el 29 de febrero cae en 29",()=>expect(sugerenciasDelDia(familia(),"2028-02-19").find(s=>s.objetoId==="luna")?.fecha).toBe("2028-02-29"));
 it("quien cumple años no ve la suya; con cuatro se ven tres, de la más cercana a la más lejana",()=>{
  const d=familia();d.fechas=d.fechas.map(f=>f.id==="vacaciones_de_verano"?{...f,fechaInicio:"2027-12-31"}:f);
  const v=revisarAnticipacion(d,[],a("2027-12-16")).vigentes;
  expect(v.map(s=>s.objetoId)).toEqual(["julieta","navidad","vacaciones_de_verano","ana"]);
  expect(seViene(v,PABLO)).toMatchObject({aLaVista:[{objetoId:"julieta"},{objetoId:"navidad"},{objetoId:"vacaciones_de_verano"}],resto:1});
  expect(seViene(v,ANA)).toMatchObject({aLaVista:[{},{},{}],resto:0});
 });
 it("una pregunta sin responder se retira sola y nunca se inventa la fecha",()=>{
  const d=familia(),ver=(hoy:string)=>sugerenciasDelDia(d,hoy).filter(s=>s.regla==="R3");
  expect(ver("2027-02-28")).toMatchObject([{objetoTipo:"pregunta_fecha",fecha:null}]);expect(ver("2027-03-01")).toEqual([]);
  // La fecha del año pasado no sirve para este.
  d.fechas=d.fechas.map(f=>f.id==="inicio_de_clases"?{...f,fechaInicio:"2026-03-04"}:f);expect(ver("2027-01-15")).toMatchObject([{objetoTipo:"pregunta_fecha"}]);
 });
 it("una fecha propia usa su plan; sin plan o apagada no sugiere",()=>{
  const d=familia(),propia:FechaClave={id:"viaje",tipo:"propia",clave:null,personaId:null,integranteId:null,regla:{tipo:"ingresada"},fechaInicio:"2027-04-20",activa:true,guionId:"pascua"};
  const con=(f:Partial<FechaClave>)=>sugerenciasDelDia({...d,fechas:[{...propia,...f}]},"2027-04-10");
  expect(con({})).toMatchObject([{regla:"R2",fecha:"2027-04-20"}]);expect(con({guionId:null})).toEqual([]);expect(con({activa:false})).toEqual([]);
  expect(con({regla:{tipo:"fija",dia:20,mes:4},fechaInicio:null})).toMatchObject([{anio:2027,fecha:"2027-04-20"}]);
 });
});
