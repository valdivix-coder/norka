// Adenda A1 (S-10 de V8-4): la frecuencia de una responsabilidad llega a la ficha y sobrevive a los ajustes posteriores.
import {describe,it,expect} from "vitest";
import {aplicarAjustesPrevios,fichasDesdeObjetos,fichasPrevias,cambiosDeshacer,frecuenciaDeFicha,datosAjuste,fichaTrasAjuste,type ContextoComprension,type FichaEntendida} from "../../src/core/usecases/comprension";
import {entenderLocal,type ElementoLocal} from "../../src/core/usecases/entender-cl";
import {cambioResultado} from "../../src/core/contracts/resultados-interpretados";
const id=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`;
const DOMINGOS={tipo:"semanal" as const,cada:1,dias:["domingo"]};
const c:ContextoComprension={cuentaId:id(1),autorId:id(2),hoy:"2026-12-14",pistas:[],
 personas:[{id:id(3),nombre:"El hogar",tipo:"hogar",color:"var(--persona-hogar)",icono:"puerta",apodos:[]},
  {id:id(4),nombre:"Sofía",tipo:"hija_hijo",color:"var(--persona-3)",icono:"persona",apodos:["Sofi"]}],
 integrantes:[{id:id(2),nombre:"Ana",color:"var(--persona-1)",icono:"persona",apodos:[],yo:true},{id:id(9),nombre:"Pablo",color:"var(--persona-2)",icono:"persona",apodos:[],yo:false}],
 ambitos:[{id:id(5),nombre:"Crianza diaria",nombre_base:"Crianza diaria",exige_plazo:false,color:"var(--ambito-crianza)",icono:"crianza"},
  {id:id(6),nombre:"Hogar",nombre_base:"Hogar",exige_plazo:false,color:"var(--ambito-hogar)",icono:"puerta"}]};
const entender=(texto:string)=>entenderLocal({texto,autorId:c.autorId,hoy:c.hoy,pistas:[],
 personas:c.personas.map(({id,nombre,tipo,apodos})=>({id,nombre,tipo,apodos})),integrantes:c.integrantes.map(({id,nombre,apodos})=>({id,nombre,apodos})),
 ambitos:c.ambitos.map(({id,nombre,nombre_base,exige_plazo})=>({id,nombre,nombre_base,exige_plazo}))}).elementos;
const comoTarea=(plan:ElementoLocal[])=>fichasDesdeObjetos(id(7),plan,[{tarea_id:id(8),responsabilidad_id:null,propuesta_id:null}])[0];
describe("Adenda A1 · recurrencia en la ficha",()=>{
 it("1. responsabilidad completa al guardar: la ficha trae recurrencia y no repetición",()=>{
  const plan=entender("Todos los domingos hacer las mochilas de la Sofi");
  expect(plan[0]).toMatchObject({tipo:"responsabilidad",persona_a_cargo_id:id(4),recurrencia:DOMINGOS,repeticion:null});
  const f=fichasDesdeObjetos(id(7),plan,[{tarea_id:null,responsabilidad_id:id(10),propuesta_id:null}])[0];
  expect(f).toMatchObject({tipoObjeto:"responsabilidad",recurrencia:DOMINGOS,repeticion:null,plazo_fecha:null});
  expect(frecuenciaDeFicha(f)).toEqual(DOMINGOS);
  expect(fichasPrevias(plan)[0].recurrencia).toEqual(DOMINGOS);
 });
 it("2. ajuste previo que completa la persona: el plan se promueve y la ficha conserva la frecuencia",()=>{
  const plan=entender("Todos los domingos hacer las mochilas");
  expect(plan[0]).toMatchObject({tipo:"tarea",persona_a_cargo_id:null,repeticion:DOMINGOS,recurrencia:null});
  const p=aplicarAjustesPrevios(plan,[{indice:0,campo:"persona_a_cargo_id",valor:id(4)}],c,plan.map(e=>e.titulo));
  const f=fichasDesdeObjetos(id(7),p,[{tarea_id:null,responsabilidad_id:id(10),propuesta_id:null}])[0];
  expect(f).toMatchObject({tipoObjeto:"responsabilidad",recurrencia:DOMINGOS,repeticion:null});
 });
 it("3. tarea con repetición pendiente: muestra la frecuencia y envía recurrencia solo al quedar completa",()=>{
  const f=comoTarea(entender("Todos los domingos hacer las mochilas"));
  expect(f).toMatchObject({tipoObjeto:"tarea",recurrencia:null,repeticion:DOMINGOS});
  expect(frecuenciaDeFicha(f)).toEqual(DOMINGOS);
  expect(datosAjuste(f,"persona_a_cargo_id",id(4))).toEqual({persona_a_cargo_id:id(4),recurrencia:DOMINGOS});
  expect(datosAjuste({...f,ambito_id:null},"persona_a_cargo_id",id(4))).toEqual({persona_a_cargo_id:id(4)});
  expect(datosAjuste(f,"plazo_fecha","2026-12-20")).toEqual({plazo_fecha:"2026-12-20"});
  expect(datosAjuste({...f,propuesta_id:id(11)},"persona_a_cargo_id",id(4))).toEqual({persona_a_cargo_id:id(4)});
 });
 it("4. conversión tras ajustar: nueva responsabilidad con la recurrencia enviada, sin repetición ni plazo",()=>{
  const f=comoTarea(entender("Todos los domingos hacer las mochilas"));
  const datos=datosAjuste(f,"persona_a_cargo_id",id(4));
  const g=fichaTrasAjuste(f,datos,{id:id(10),tipo:"responsabilidad",revision:0,persona_a_cargo_id:id(4),ambito_id:id(5),por_revisar:false,faltan:[],reemplaza:id(8)});
  expect(g).toMatchObject({id:id(10),tipo:"responsabilidad",tipoObjeto:"responsabilidad",recurrencia:DOMINGOS,repeticion:null,plazo_fecha:null,plazo_hora:null,dudas:[],revision:0});
  expect(frecuenciaDeFicha(g)).toEqual(DOMINGOS);
 });
 it("5. edición posterior de ámbito y persona: nunca reenvía recurrencia y la conserva",()=>{
  const f=comoTarea(entender("Todos los domingos hacer las mochilas"));
  const g=fichaTrasAjuste(f,datosAjuste(f,"persona_a_cargo_id",id(4)),{id:id(10),tipo:"responsabilidad",revision:0,persona_a_cargo_id:id(4),ambito_id:id(5),por_revisar:false,faltan:[],reemplaza:id(8)});
  const d1=datosAjuste(g,"ambito_id",id(6));expect(d1).toEqual({ambito_id:id(6)});
  const h=fichaTrasAjuste(g,d1,{id:id(10),tipo:"responsabilidad",revision:1,persona_a_cargo_id:id(4),ambito_id:id(6),por_revisar:false,faltan:[]});
  expect(h).toMatchObject({id:id(10),ambito_id:id(6),revision:1,recurrencia:DOMINGOS,repeticion:null});
  const d2=datosAjuste(h,"persona_a_cargo_id",id(3));expect(d2).toEqual({persona_a_cargo_id:id(3)});
  const k=fichaTrasAjuste(h,d2,{id:id(10),tipo:"responsabilidad",revision:2,persona_a_cargo_id:id(3),ambito_id:id(6),por_revisar:false,faltan:[]});
  expect(k).toMatchObject({persona_a_cargo_id:id(3),revision:2,recurrencia:DOMINGOS});
 });
 it("6. editar el título y deshacer no tocan la frecuencia ni cambian el contrato de 0008",()=>{
  const plan=entender("Todos los domingos hacer las mochilas de la Sofi");
  const f:FichaEntendida=fichasDesdeObjetos(id(7),plan,[{tarea_id:null,responsabilidad_id:id(10),propuesta_id:null}])[0];
  const editada={...f,titulo:"Mochilas del colegio",revision:f.revision+1};
  expect(frecuenciaDeFicha(editada)).toEqual(DOMINGOS);
  const [cambio]=cambiosDeshacer([editada]);
  expect(cambio).toEqual({id:id(10),tipo:"responsabilidad",revision:1,revision_propuesta:null,titulo:null});
  expect(cambioResultado.parse(cambio)).toEqual(cambio);
 });
 it("7. un ajuste sin conversión conserva la duda de hora y no inventa frecuencia",()=>{
  const f={...comoTarea(entender("Comprar pan")),plazo_fecha:"2026-12-15",dudas:["persona","hora"] as FichaEntendida["dudas"],alternativas_hora:["07:00","19:00"]};
  const g=fichaTrasAjuste(f,datosAjuste(f,"persona_a_cargo_id",id(3)),{id:id(8),tipo:"tarea",revision:1,persona_a_cargo_id:id(3),ambito_id:f.ambito_id,plazo_fecha:"2026-12-15",plazo_hora:null,por_revisar:false,faltan:[]});
  expect(g).toMatchObject({dudas:["hora"],recurrencia:null,repeticion:null,tipoObjeto:"tarea"});
 });
});
