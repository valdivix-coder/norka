import {describe,it,expect} from "vitest";
import {contextoLocal,aplicarAjustesPrevios,fichasDesdeObjetos,fichasPrevias,cambiosDeshacer,preguntaDe,type ContextoComprension,type AjustePrevio} from "../../src/core/usecases/comprension";
import type {ElementoLocal,Duda} from "../../src/core/usecases/entender-cl";
import {sinClasificar} from "../../src/core/usecases/interpretacion";
import {cambioResultado} from "../../src/core/contracts/resultados-interpretados";
const id=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`;
const c:ContextoComprension={cuentaId:id(1),autorId:id(2),hoy:"2026-12-12",pistas:[{palabra:"basura",ambito_id:id(4),veces:2}],
 personas:[{id:id(3),nombre:"El hogar",tipo:"hogar",color:"var(--persona-hogar)",icono:"puerta",apodos:[]}],
 integrantes:[{id:id(2),nombre:"Ciro QA",color:"var(--persona-1)",icono:"persona",apodos:["Ciro"],yo:true}],
 ambitos:[{id:id(4),nombre:"Hogar",nombre_base:"Hogar",exige_plazo:false,color:"var(--ambito-hogar)",icono:"puerta"},
 {id:id(5),nombre:"Pagos y finanzas",nombre_base:"Pagos y finanzas",exige_plazo:true,color:"var(--ambito-pagos)",icono:"pagos"}]};
const elemento=(v:Partial<ElementoLocal>={}):ElementoLocal=>({...sinClasificar("Sacar basura"),dudas:["persona","ambito"],alternativas_fecha:[],alternativas_hora:[],repeticion:null,apodo_candidato:null,monto:null,...v});
const ajustar=(p:ElementoLocal[],a:AjustePrevio[],titulos=p.map(e=>e.titulo))=>aplicarAjustesPrevios(p,a,c,titulos);
describe("Comprensión V8: núcleo y contratos de fichas",()=>{
 it("proyecta solo los datos del motor, sin cuenta ni presentación y sin mutar el contexto",()=>{
  const antes=structuredClone(c),v=contextoLocal(c,"QA local");
  expect(v).toEqual({texto:"QA local",autorId:c.autorId,hoy:c.hoy,pistas:c.pistas,
   personas:[{id:id(3),nombre:"El hogar",tipo:"hogar",apodos:[]}],integrantes:[{id:id(2),nombre:"Ciro QA",apodos:["Ciro"]}],
   ambitos:c.ambitos.map(({id,nombre,nombre_base,exige_plazo})=>({id,nombre,nombre_base,exige_plazo}))});expect(c).toEqual(antes);
 });
 it("aplica persona válida, resuelve su duda y conserva título, orden y propuesta",()=>{
  const p=[elemento({tipo:"propuesta",dirigida_a_id:id(9)}),elemento({titulo:"Regar patio"})],antes=structuredClone(p);
  const r=ajustar(p,[{indice:0,campo:"persona_a_cargo_id",valor:id(3)}]);
  expect(r[0]).toMatchObject({persona_a_cargo_id:id(3),titulo:p[0].titulo,tipo:"propuesta",dirigida_a_id:id(9),dudas:["ambito"]});
  expect(r[1]).toEqual(p[1]);expect(p).toEqual(antes);
 });
 it("ignora índices e ids ajenos o null para persona y ámbito",()=>{
  const p=[elemento()];expect(ajustar(p,[{indice:2,campo:"persona_a_cargo_id",valor:id(3)},{indice:0,campo:"persona_a_cargo_id",valor:id(99)},{indice:0,campo:"ambito_id",valor:null}])).toEqual(p);
 });
 it.each([["Otro título"],[],["Sacar basura","Otro"]].map(titulos=>({titulos})))("rechaza todos los ajustes si cambian los títulos vistos $titulos",({titulos})=>{
  const p=[elemento()];expect(ajustar(p,[{indice:0,campo:"persona_a_cargo_id",valor:id(3)}],titulos)).toBe(p);
 });
 it("al elegir ámbito que exige plazo agrega fecha aunque antes no se preguntara",()=>{
  const r=ajustar([elemento({persona_a_cargo_id:id(3),dudas:["ambito"]})],[{indice:0,campo:"ambito_id",valor:id(5)}]);
  expect(r[0]).toMatchObject({dudas:["fecha"],por_revisar:true,plazo_fecha:null});
 });
 it("fecha y hora válidas resuelven dudas; horas sin fecha o inválidas se ignoran",()=>{
  const p=[elemento({persona_a_cargo_id:id(3),ambito_id:id(5),dudas:["fecha","hora"]})];
  const r=ajustar(p,[{indice:0,campo:"plazo_fecha",valor:"2026-12-15"},{indice:0,campo:"plazo_hora",valor:"19:30"}]);
  expect(r[0]).toMatchObject({plazo_fecha:"2026-12-15",plazo_hora:"19:30",dudas:[],por_revisar:false});
  expect(ajustar(p,[{indice:0,campo:"plazo_fecha",valor:"15/12/2026"},{indice:0,campo:"plazo_hora",valor:"24:00"}])[0].plazo_hora).toBeNull();
  expect(ajustar(p,[{indice:0,campo:"plazo_hora",valor:"19:30"}])[0].plazo_hora).toBeNull();
 });
 it("fecha null conserva la pregunta cuando el ámbito la exige",()=>{
  const r=ajustar([elemento({persona_a_cargo_id:id(3),ambito_id:id(5),plazo_fecha:"2026-12-15",dudas:[]})],[{indice:0,campo:"plazo_fecha",valor:null}]);
  expect(r[0]).toMatchObject({plazo_fecha:null,dudas:["fecha"],por_revisar:true});
 });
 it("quitar fecha elimina la hora dependiente para respetar el check de 0005",()=>{
  const p=[elemento({persona_a_cargo_id:id(3),ambito_id:id(4),plazo_fecha:"2026-12-15",plazo_hora:"19:30",dudas:[]})];
  const r=ajustar(p,[{indice:0,campo:"plazo_fecha",valor:null}]);
  expect(r[0]).toMatchObject({plazo_fecha:null,plazo_hora:null,titulo:p[0].titulo});expect(p[0].plazo_hora).toBe("19:30");
 });
 it("convierte repetición completa en responsabilidad, sin inventar fecha ni titular",()=>{
  const repeticion={tipo:"semanal" as const,cada:1,dias:["lunes" as const]};
  const r=ajustar([elemento({ambito_id:id(5),repeticion,plazo_fecha:"2026-12-14",plazo_hora:"12:00"})],[{indice:0,campo:"persona_a_cargo_id",valor:id(3)}]);
  expect(r[0]).toMatchObject({tipo:"responsabilidad",recurrencia:repeticion,repeticion:null,plazo_fecha:null,plazo_hora:null,dudas:[],por_revisar:false,ejecutor_id:null});
 });
 it("no convierte propuesta ni repetición sin persona",()=>{
  for(const p of [elemento({repeticion:{tipo:"diaria",cada:1,dias:[]}}),elemento({tipo:"propuesta",persona_a_cargo_id:id(3),ambito_id:id(4),dirigida_a_id:id(9),repeticion:{tipo:"diaria",cada:1,dias:[]}})])expect(ajustar([p],[])[0].tipo).toBe(p.tipo);
 });
 it("fichas alineadas conservan metadata, id real, propuesta y revisión inicial",()=>{
  const p=[elemento({tipo:"propuesta",dirigida_a_id:id(9),alternativas_fecha:["2026-12-14"],monto:4500,apodo_candidato:"QA"}),elemento({tipo:"responsabilidad"})];
  const f=fichasDesdeObjetos(id(10),p,[{tarea_id:id(11),responsabilidad_id:null,propuesta_id:id(12)},{tarea_id:null,responsabilidad_id:id(13),propuesta_id:null}]);
  expect(f[0]).toMatchObject({indice:0,captura_id:id(10),id:id(11),tipoObjeto:"tarea",propuesta_id:id(12),revision:0,monto:4500,alternativas_fecha:["2026-12-14"],apodo_candidato:"QA"});
  expect(f[1]).toMatchObject({indice:1,id:id(13),tipoObjeto:"responsabilidad",revision:0});
  expect(()=>fichasDesdeObjetos(id(10),p,[])).toThrow("FICHAS_DESALINEADAS");
 });
 it("vista previa no inventa ids reales; Deshacer satisface el contrato congelado",()=>{
  const p=[elemento()],v=fichasPrevias(p);expect(v[0]).toMatchObject({captura_id:"",id:"previa-0",tipoObjeto:"tarea",revision:0,propuesta_id:null});
  const f=fichasDesdeObjetos(id(10),p,[{tarea_id:id(11),responsabilidad_id:null,propuesta_id:id(12)}]);
  const cambios=cambiosDeshacer(f);expect(cambios).toEqual([{id:id(11),tipo:"tarea",revision:0,revision_propuesta:0,titulo:null}]);expect(cambioResultado.safeParse(cambios[0]).success).toBe(true);
  expect(cambiosDeshacer([{...f[0],propuesta_id:null}])[0].revision_propuesta).toBeNull();
 });
 it.each(([["hora","fecha","ambito","persona"],["hora","fecha","ambito"],["hora","fecha"],["hora"],[]] as Duda[][]).map(dudas=>({dudas})))("prioridad fija para $dudas",({dudas})=>{
  expect(preguntaDe({dudas})).toBe(dudas.at(-1)??null);
 });
});
