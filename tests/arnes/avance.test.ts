import {describe,expect,it} from "vitest";
import {SIN_DATO,calcularAvance,periodoMes,periodoSemana,porcentaje,tramoDe,type TareaAvance,type Cifras} from "../../src/core/usecases/avance";

const id=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`;
const EMILIA=id(501),HOGAR=id(502),SALUD=id(601),COLEGIO=id(602),ANA=id(701),PABLO=id(702);
let n=0;
const t=(plazo_fecha:string|null,estado:TareaAvance["estado"]="pendiente",extra:Partial<TareaAvance>={}):TareaAvance=>
 ({id:id(1000+(++n)),estado,plazo_fecha,por_revisar:false,persona_a_cargo_id:EMILIA,ambito_id:SALUD,ejecutor_id:ANA,...extra});
const suma=(c:Cifras)=>c.alDia+c.proximas+c.vencidas+c.masAdelante;

// Jueves 10-dic-2026: semana lunes 7 .. domingo 13.
const HOY="2026-12-10";

describe("3.4 · período de lunes a domingo y mes en curso (§6.8)",()=>{
 it.each([
  ["2026-12-10","2026-12-07","2026-12-13"], // jueves
  ["2026-12-07","2026-12-07","2026-12-13"], // lunes
  ["2026-12-13","2026-12-07","2026-12-13"], // domingo: no empieza otra semana
  ["2026-12-31","2026-12-28","2027-01-03"], // cruza el año
  ["2028-02-29","2028-02-28","2028-03-05"], // bisiesto
  ["2026-03-01","2026-02-23","2026-03-01"],
 ])("hoy %s → %s a %s",(hoy,desde,hasta)=>expect(periodoSemana(hoy)).toEqual({desde,hasta}));
 it.each([["2026-12-10","2026-12-01","2026-12-31"],["2028-02-10","2028-02-01","2028-02-29"],["2027-02-28","2027-02-01","2027-02-28"],["2026-04-30","2026-04-01","2026-04-30"]])
 ("mes de %s → %s a %s",(hoy,desde,hasta)=>expect(periodoMes(hoy)).toEqual({desde,hasta}));
 it("rechaza fechas imposibles",()=>{
  for(const f of ["2026-02-30","2026-13-01","10-12-2026",""])expect(()=>periodoSemana(f)).toThrow("FECHA_INVALIDA");
 });
});

describe("3.4 · ejemplo de Emilia del prompt maestro",()=>{
 // 12 tareas con plazo esta semana: 7 hechas, 3 vencen entre hoy y el domingo, 2 tenían plazo ayer.
 const tareas=[
  ...["2026-12-07","2026-12-07","2026-12-08","2026-12-09","2026-12-10","2026-12-11","2026-12-13"].map(f=>t(f,"hecha")),
  t("2026-12-10"),t("2026-12-12","pospuesta"),t("2026-12-13"),
  t("2026-12-09"),t("2026-12-09"),
 ];
 const a=calcularAvance(tareas,periodoSemana(HOY),HOY);
 it("anillo al 58 %, «7 de 12», Al día 7, Próximas 3, Vencidas 2",()=>{
  const e=a.porPersona.get(EMILIA)!;
  expect([e.total,e.alDia,e.proximas,e.vencidas,e.masAdelante]).toEqual([12,7,3,2,0]);
  expect(porcentaje(e)).toBe(58);
  expect(a.familia.total).toBe(12);
 });
});

describe("3.4 · qué tareas cuentan",()=>{
 const periodo=periodoSemana(HOY);
 it.each([
  ["descartada",t("2026-12-10","descartada"),null],
  ["por revisar (captura sin confirmar)",t("2026-12-10","pendiente",{por_revisar:true}),null],
  ["sin plazo",t(null),null],
  ["antes del lunes",t("2026-12-06"),null],
  ["después del domingo",t("2026-12-14"),null],
  ["hecha con plazo vencido sigue al día",t("2026-12-08","hecha"),"al_dia"],
  ["pendiente de ayer es vencida",t("2026-12-09"),"vencida"],
  ["pendiente de hoy es próxima",t("2026-12-10"),"proxima"],
  ["pospuesta cuenta con su nuevo plazo",t("2026-12-13","pospuesta"),"proxima"],
  ["pospuesta fuera de la semana sale",t("2026-12-20","pospuesta"),null],
 ] as const)("%s",(_n,tarea,esperado)=>expect(tramoDe(tarea,periodo,HOY)).toBe(esperado));
 it("sin tareas no hay porcentaje: «Sin plazos esta semana», nunca 0 % ni 100 %",()=>{
  const a=calcularAvance([t(null),t("2026-12-10","descartada")],periodo,HOY);
  expect(a.familia.total).toBe(0);expect(porcentaje(a.familia)).toBeNull();
 });
 it("en el mes, lo pendiente a más de 7 días queda aparte y la suma cuadra",()=>{
  const a=calcularAvance([t("2026-12-28"),t("2026-12-17"),t("2026-12-18"),t("2026-12-02","hecha")],periodoMes(HOY),HOY);
  expect([a.familia.total,a.familia.alDia,a.familia.proximas,a.familia.masAdelante]).toEqual([4,1,1,2]);
 });
 it("cuenta las tareas sin persona a cargo o sin ámbito en un grupo propio",()=>{
  const a=calcularAvance([t(HOY,"pendiente",{persona_a_cargo_id:null,ambito_id:null,ejecutor_id:null})],periodo,HOY);
  expect(a.porPersona.get(SIN_DATO)?.total).toBe(1);
  expect(a.porPersonaAmbito.get(SIN_DATO)?.get(SIN_DATO)?.total).toBe(1);
  expect(a.porIntegrante.size).toBe(0);
 });
 it("rechaza datos que romperían el conteo",()=>{
  const x=t(HOY);
  expect(()=>calcularAvance([x,x],periodo,HOY)).toThrow("TAREA_DUPLICADA");
  expect(()=>calcularAvance([t("2026-02-31")],periodo,HOY)).toThrow("FECHA_INVALIDA");
  expect(()=>calcularAvance([],{desde:"2026-12-13",hasta:"2026-12-07"},HOY)).toThrow("PERIODO_INVALIDO");
 });
});

describe("3.4 · prueba de cuadratura (§6.8), 300 familias generadas",()=>{
 // Generador determinista: sin azar real, el resultado no cambia entre ejecuciones.
 let semilla=20261210;
 const azar=()=>{semilla=(semilla*1103515245+12345)%2147483648;return semilla/2147483648;};
 const elegir=<T,>(l:readonly T[])=>l[Math.floor(azar()*l.length)];
 const personas=[EMILIA,HOGAR,id(503),null],ambitos=[SALUD,COLEGIO,id(603),null],ejecutores=[ANA,PABLO,null];
 const estados=["pendiente","hecha","pospuesta","descartada"] as const;
 const dias=Array.from({length:70},(_,i)=>new Date(Date.UTC(2026,10,20+i)).toISOString().slice(0,10));
 it("familia = Σ personas a cargo; persona = Σ sus ámbitos; familia = Σ ámbitos; cada cifra = suma de sus tramos",()=>{
  for(let caso=0;caso<300;caso++){
   const hoy=elegir(dias.slice(10,60));
   const periodo=caso%2?periodoSemana(hoy):periodoMes(hoy);
   const tareas=Array.from({length:Math.floor(azar()*60)},()=>t(azar()<.1?null:elegir(dias),elegir(estados),{
    por_revisar:azar()<.1,persona_a_cargo_id:elegir(personas),ambito_id:elegir(ambitos),ejecutor_id:elegir(ejecutores)}));
   const a=calcularAvance(tareas,periodo,hoy);
   const todas=[a.familia,...a.porPersona.values(),...a.porAmbito.values(),...a.porIntegrante.values(),
    ...[...a.porPersonaAmbito.values()].flatMap(m=>[...m.values()])];
   for(const c of todas){expect(suma(c)).toBe(c.total);expect(c.tareas.length).toBe(c.total);}
   if(caso%2)for(const c of todas)expect(c.masAdelante).toBe(0);
   const total=(l:Iterable<Cifras>)=>[...l].reduce((s,c)=>s+c.total,0);
   expect(total(a.porPersona.values())).toBe(a.familia.total);
   expect(total(a.porAmbito.values())).toBe(a.familia.total);
   for(const [p,ambs] of a.porPersonaAmbito)expect(total(ambs.values())).toBe(a.porPersona.get(p)!.total);
   expect(total(a.porIntegrante.values())).toBe(a.familia.tareas.filter(i=>tareas.find(x=>x.id===i)!.ejecutor_id).length);
   expect(new Set(a.familia.tareas).size).toBe(a.familia.total);
  }
 });
});
