import {describe,expect,it} from "vitest";
import {calcularCarga,repartirCien,titularSugerido,ventanaCarga,type IntegranteCarga,type TareaCarga} from "../../src/core/usecases/carga";
const HOY="2026-12-23";
const cor=(id:string,objetivo:number):IntegranteCarga=>({id,participacion:"corresponsable",objetivo}),apoyo=(id:string):IntegranteCarga=>({id,participacion:"apoyo",objetivo:null});
const hecha=(cerradaPor:string,minutos:number|null,titularId:string|null=null,cerradaEn="2026-12-20T15:00:00Z"):TareaCarga=>({estado:"hecha",minutos,cerradaPor,cerradaEn,titularId});
const veces=(n:number,t:TareaCarga)=>Array.from({length:n},()=>t);
const colaciones=[...veces(3,hecha("ana",15,"ana")),...veces(2,hecha("pablo",15,"ana"))],pareja=[cor("ana",50),cor("pablo",50)];

describe("4.4 · carga del reparto",()=>{
 it("reproduce el ejemplo de Ana y Pablo del prompt maestro",()=>{
  const [ana,pablo]=calcularCarga(pareja,colaciones,HOY).corresponsables;
  expect(ana).toEqual({id:"ana",ejecucion:45,titularidad:25,total:70,objetivo:50,proporcion:70,diferencia:20,enTolerancia:false});
  expect(pablo).toEqual({id:"pablo",ejecucion:30,titularidad:0,total:30,objetivo:50,proporcion:30,diferencia:-20,enTolerancia:false});
 });
 it("titularidad: el mayor entre 5 minutos y el 30 %, aunque ejecute otra persona o un apoyo",()=>{
  const t=(m:number|null)=>calcularCarga([...pareja,apoyo("eva")],[hecha("eva",m,"ana")],HOY).corresponsables[0].titularidad;
  expect([t(null),t(0),t(16),t(17),t(60)]).toEqual([5,5,5,5.1,18]);
 });
 it("con un corresponsable no hay proporción, sí su total y el aporte de apoyos",()=>{
  const c=calcularCarga([cor("ana",100),apoyo("eva"),apoyo("luz")],[hecha("ana",60,"ana"),hecha("eva",30,"ana"),hecha("luz",20)],HOY);
  expect(c.corresponsables).toEqual([{id:"ana",ejecucion:60,titularidad:27,total:87,objetivo:100,proporcion:null,diferencia:null,enTolerancia:null}]);
  expect(c.apoyos.map(a=>a.total)).toEqual([30,20]);expect(c.aporteApoyos).toBe(50);expect(titularSugerido(c)).toBe("ana");
 });
 it("con tres iguales los enteros suman 100 y nadie queda fuera de la tolerancia por el redondeo",()=>{
  const c=calcularCarga([cor("a",34),cor("b",33),cor("c",33)],["a","b","c"].map(x=>hecha(x,20)),HOY);
  expect(c.corresponsables.map(x=>x.proporcion)).toEqual([34,33,33]);expect(c.corresponsables.every(x=>x.enTolerancia)).toBe(true);
 });
 it("con seis integrantes, los apoyos quedan fuera de la proporción",()=>{
  const c=calcularCarga([cor("a",25),cor("b",25),cor("c",25),cor("d",25),apoyo("e"),apoyo("f")],
   [hecha("a",40),hecha("b",30),hecha("c",20),hecha("d",10),hecha("e",500),hecha("f",45)],HOY);
  expect(c.corresponsables.map(x=>x.proporcion)).toEqual([40,30,20,10]);expect(c.corresponsables.map(x=>x.enTolerancia)).toEqual([false,true,true,false]);
  expect(c.aporteApoyos).toBe(545);expect(titularSugerido(c)).toBe("d");
 });
 it("la tolerancia incluye los 10 puntos justos y usa el objetivo de cada persona",()=>{
  const con=(a:number,b:number)=>calcularCarga([cor("a",70),cor("b",30)],[hecha("a",a),hecha("b",b)],HOY).corresponsables[0].enTolerancia;
  expect([con(80,20),con(81,19),con(60,40),con(59,41)]).toEqual([true,false,true,false]);
 });
 it("la ventana son 4 semanas completas y la semana en curso, en hora de Chile",()=>{
  expect(ventanaCarga(HOY)).toEqual({desde:"2026-11-23",hasta:HOY});
  expect(ventanaCarga("2026-12-21").desde).toBe("2026-11-23");expect(ventanaCarga("2026-12-20").desde).toBe("2026-11-16");
  const total=(en:string)=>calcularCarga(pareja,[hecha("ana",10,null,en)],HOY).corresponsables[0].total;
  // Chile está en UTC-3: el lunes 23 empieza a las 03:00 UTC.
  expect([total("2026-11-23T02:59:00Z"),total("2026-11-23T03:00:00Z"),total("2026-12-24T02:59:00Z"),total("2026-12-24T03:00:00Z")]).toEqual([0,10,10,0]);
 });
 it("solo cuenta lo hecho; sin nada hecho no hay proporción ni sugerencia",()=>{
  const c=calcularCarga(pareja,[{...hecha("ana",30,"ana"),estado:"pendiente"},{...hecha("ana",30,"ana"),estado:"descartada"},{...hecha("ana",30,"ana"),cerradaEn:null}],HOY);
  expect(c.corresponsables.map(x=>[x.total,x.proporcion,x.enTolerancia])).toEqual([[0,null,null],[0,null,null]]);expect(titularSugerido(c)).toBeNull();
 });
 it("quien ya no está en la familia no suma ni altera a los demás",()=>{
  expect(calcularCarga(pareja,[hecha("ex",90,"ex"),hecha("ana",30),hecha("pablo",30)],HOY).corresponsables.map(x=>x.proporcion)).toEqual([50,50]);
 });
 it("sugiere a quien está más por debajo de su objetivo, no a quien hizo menos",()=>{
  expect(titularSugerido(calcularCarga(pareja,colaciones,HOY))).toBe("pablo");
  expect(titularSugerido(calcularCarga([cor("a",80),cor("b",20)],[hecha("a",60),hecha("b",40)],HOY))).toBe("a");
 });
 it("repartirCien suma siempre 100",()=>{
  expect(repartirCien([0,0])).toBeNull();
  for(let n=2;n<=6;n++)for(let k=1;k<200;k++){const r=repartirCien(Array.from({length:n},(_,i)=>(k*(i+3)*7919)%997));if(r){expect(r.reduce((a,b)=>a+b,0)).toBe(100);expect(r.every(x=>x>=0)).toBe(true);}}
 });
});
