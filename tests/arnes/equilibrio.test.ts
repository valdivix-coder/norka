import {describe,expect,it,vi} from "vitest";
import {calcularEquilibrio,sugerirTraspaso,type TareaEquilibrio} from "../../src/core/usecases/equilibrio";
import {titularSugerido,type IntegranteCarga} from "../../src/core/usecases/carga";
import {LIMITE_EQUILIBRIO,leerPropuestasDeTitular,leerResponsabilidadesEquilibrio,leerTareasCerradas} from "../../src/data/equilibrio-supabase";
import {armarEquilibrio,trazoPersona} from "../../src/lib/familia/equilibrio-presentacion";
import {equilibrio as m} from "../../src/mensajes/es-CL";
import {palabrasProhibidas} from "../../src/mensajes/palabras-prohibidas";
const HOY="2026-12-23";
const cor=(id:string,objetivo:number|null):IntegranteCarga=>({id,participacion:"corresponsable",objetivo}),apoyo=(id:string):IntegranteCarga=>({id,participacion:"apoyo",objetivo:null});
const hecha=(cerradaPor:string,minutos:number|null,mas:Partial<TareaEquilibrio>={}):TareaEquilibrio=>({estado:"hecha",minutos,cerradaPor,cerradaEn:"2026-12-20T15:00:00Z",titularId:null,ambitoId:null,personaId:null,...mas});
const calcular=(integrantes:IntegranteCarga[],tareas:TareaEquilibrio[],yo="ana")=>calcularEquilibrio({integrantes,tareas,ambitos:["salud","hogar"],personas:["emilia","casa"],hoy:HOY,yo});
const f="00000000-0000-4000-8000-000000000001",id=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`;

describe("4.5 · Equilibrio",()=>{
 it("dentro y fuera de lo acordado, con el margen de 10 puntos",()=>{
  const dos=[cor("ana",50),cor("pablo",50)];
  const dentro=calcular(dos,[hecha("ana",60),hecha("pablo",40)]);
  expect(dentro.corresponsables.map(c=>c.proporcion)).toEqual([60,40]);expect(dentro.acordado).toEqual([50,50]);expect(dentro.dentro).toBe(true);
  expect(calcular(dos,[hecha("ana",61),hecha("pablo",39)]).dentro).toBe(false);
 });
 it("mantiene el orden de la familia aunque otra persona tenga más tiempo",()=>{
  expect(calcular([cor("ana",50),cor("pablo",50)],[hecha("pablo",90),hecha("ana",10)]).corresponsables.map(c=>c.id)).toEqual(["ana","pablo"]);
 });
 it("sin un acuerdo completo o que sume 100 no inventa la marca ni la frase",()=>{
  for(const objetivo of [null,40]){const e=calcular([cor("ana",50),cor("pablo",objetivo)],[hecha("ana",60),hecha("pablo",40)]);expect(e.acordado).toBeNull();expect(e.dentro).toBeNull();}
 });
 it("con un corresponsable muestra tiempo, sin proporción, acuerdo ni partes",()=>{
  const e=calcular([cor("ana",100),apoyo("eva")],[hecha("ana",60,{ambitoId:"salud"}),hecha("eva",30)]);
  expect(e.corresponsables).toEqual([{id:"ana",minutos:60,proporcion:null}]);expect(e.acordado).toBeNull();expect(e.dentro).toBeNull();
  expect(e.ambitos).toEqual([{id:"salud",minutos:60,partes:null}]);expect(e.apoyos).toEqual([{id:"eva",minutos:30}]);
 });
 it("desglosa por ámbito y persona en el orden de la familia; lo que no tiene va al final",()=>{
  const e=calcular([cor("ana",50),cor("pablo",50)],[hecha("ana",10),hecha("pablo",30,{ambitoId:"hogar",personaId:"casa"}),hecha("ana",45,{ambitoId:"salud",personaId:"emilia"}),
   hecha("pablo",15,{ambitoId:"salud",personaId:"emilia"}),hecha("ana",20,{ambitoId:"borrado"})]);
  expect(e.ambitos).toEqual([{id:"salud",minutos:60,partes:[{id:"ana",proporcion:75},{id:"pablo",proporcion:25}]},
   {id:"hogar",minutos:30,partes:[{id:"ana",proporcion:0},{id:"pablo",proporcion:100}]},{id:null,minutos:30,partes:[{id:"ana",proporcion:100},{id:"pablo",proporcion:0}]}]);
  expect(e.personas.map(p=>p.id)).toEqual(["emilia","casa",null]);
 });
 it("los apoyos no entran en la proporción ni en las partes, y sin tiempo no se nombran",()=>{
  const e=calcular([cor("ana",50),cor("pablo",50),apoyo("eva"),apoyo("luz")],[hecha("eva",500,{ambitoId:"salud"}),hecha("ana",10),hecha("pablo",10)]);
  expect(e.corresponsables.map(c=>c.proporcion)).toEqual([50,50]);expect(e.ambitos.map(a=>a.id)).toEqual([null]);expect(e.apoyos.map(a=>a.id)).toEqual(["eva"]);
 });
 it("dice cuántas tareas hechas de la ventana no tienen tiempo estimado",()=>{
  const e=calcular([cor("ana",50),cor("pablo",50)],[hecha("ana",null),hecha("ana",0),hecha("ana",null,{cerradaEn:"2026-10-01T12:00:00Z"})]);
  expect(e.sinEstimar).toBe(1);expect(e.corresponsables.every(c=>c.proporcion===null)).toBe(true);
 });
 it("en empate deja marcada a la persona que elige; sin datos, a nadie",()=>{
  const dos=[cor("ana",50),cor("pablo",50)];
  expect(calcular(dos,[hecha("ana",10),hecha("pablo",10)],"pablo").sugerido).toBe("pablo");
  expect(calcular(dos,[hecha("ana",30),hecha("pablo",10)],"ana").sugerido).toBe("pablo");
  expect(calcular(dos,[]).sugerido).toBeNull();expect(titularSugerido({corresponsables:[]},"ana")).toBeNull();
 });
});

describe("4.6 · sugerencia única de traspaso",()=>{
 const dos=[cor("ana",50),cor("pablo",50)],de=(quien:string,min:number,r:string,titularId:string|null)=>hecha(quien,min,{responsabilidadId:r,titularId});
 const colaciones=[...Array(3).fill(de("ana",15,"col","ana")),...Array(2).fill(de("pablo",15,"col","ana"))] as TareaEquilibrio[];
 const sugerir=(integrantes:IntegranteCarga[],tareas:TareaEquilibrio[],responsabilidades:{id:string;titularId:string|null}[],excluidos:{responsabilidadId:string;paraId:string}[]=[])=>
  sugerirTraspaso({integrantes,tareas,responsabilidades,hoy:HOY,excluidos});
 it("en el ejemplo del prompt maestro propone traspasar Colaciones a Pablo",()=>{
  // Con el resto de la familia: Ana 270 y Pablo 130. Si Pablo además hace las de Ana, quedan 200 y 200.
  const familia=[...colaciones,hecha("ana",200),hecha("pablo",100)];
  expect(sugerir(dos,familia,[{id:"col",titularId:"ana"}])).toEqual({responsabilidadId:"col",paraId:"pablo"});
 });
 it("4.8: no sugiere lo que dejaría a la otra persona sobrecargada si además pasa a hacerlo",()=>{
  // Si Colaciones es lo único que se hace, traspasarla no reparte: solo cambia quién lleva todo.
  expect(sugerir(dos,colaciones,[{id:"col",titularId:"ana"}])).toBeNull();
  // Ana 65 % y Pablo 35 %. «aco» sola dejaría 54/46, pero 19/81 si Pablo además la hace: se elige la siguiente, que llega a 52/48.
  const varias=(n:number,t:TareaEquilibrio)=>Array(n).fill(t) as TareaEquilibrio[];
  const tareas=[...varias(24,de("ana",30,"aco","ana")),...varias(8,de("ana",10,"age","ana")),...varias(18,de("ana",10,"col","ana")),
   ...varias(8,de("pablo",60,"com","pablo")),...varias(10,de("pablo",5,"bas","pablo"))];
  const r=["aco","age","col"].map(id=>({id,titularId:"ana"}));
  expect(calcular(dos,tareas).corresponsables.map(c=>c.proporcion)).toEqual([65,35]);
  expect(sugerir(dos,tareas,r)).toEqual({responsabilidadId:"col",paraId:"pablo"});
  expect(sugerir(dos,tareas,[r[0]])).toBeNull();
 });
 it("4.8: en familias al azar, lo sugerido nunca deja a la otra persona a más de 10 puntos sobre lo acordado",()=>{
  let semilla=7;const azar=(n:number)=>{semilla=(semilla*48271)%2147483647;return semilla%n;};
  let sugeridas=0;
  for(let caso=0;caso<400;caso++){
   const gente=caso%2?dos:[cor("ana",40),cor("pablo",35),cor("rosa",25)],ids=gente.map(i=>i.id);
   const r=Array.from({length:3+azar(6)},(_,n)=>({id:"r"+n,titularId:ids[azar(10)<7?0:azar(ids.length)]}));
   const tareas=r.flatMap(x=>Array.from({length:1+azar(12)},()=>de(azar(10)<7?x.titularId:ids[azar(ids.length)],5+5*azar(12),x.id,x.titularId)));
   const s=sugerir(gente,tareas,r);if(!s)continue;sugeridas++;
   const antes=r.find(x=>x.id===s.responsabilidadId)!.titularId;
   const despues=calcular(gente,tareas.map(t=>t.responsabilidadId!==s.responsabilidadId?t:{...t,titularId:s.paraId,cerradaPor:t.cerradaPor===antes?s.paraId:t.cerradaPor}));
   expect(despues.corresponsables.find(c=>c.id===s.paraId)!.proporcion!-gente.find(i=>i.id===s.paraId)!.objetivo!).toBeLessThanOrEqual(10);
  }
  expect(sugeridas).toBeGreaterThan(50);
 });
 it("dentro del margen, sin acuerdo o con una sola persona no sugiere nada",()=>{
  const r=[{id:"col",titularId:"ana"}];
  expect(sugerir(dos,[de("ana",60,"col","ana"),hecha("pablo",70)],r)).toBeNull();
  expect(sugerir([cor("ana",50),cor("pablo",null)],colaciones,r)).toBeNull();expect(sugerir([cor("ana",100)],colaciones,r)).toBeNull();expect(sugerir(dos,[],r)).toBeNull();
 });
 it("elige la que más acerca, no la más grande si se pasa",()=>{
  const tareas=[...Array(4).fill(de("ana",15,"col","ana")),...Array(20).fill(de("pablo",5,"bus","ana")),hecha("ana",30)] as TareaEquilibrio[];
  // Ana 90 + 20 + 100 = 210 y Pablo 100. Con «bus», Pablo quedaría en 200 de 310; con «col», en 120.
  expect(sugerir(dos,tareas,[{id:"bus",titularId:"ana"},{id:"col",titularId:"ana"}])).toEqual({responsabilidadId:"col",paraId:"pablo"});
 });
 it("nunca sugiere algo que no acerca, sin tareas, de un apoyo o ya declinado",()=>{
  expect(sugerir(dos,[...colaciones,hecha("pablo",900)],[{id:"col",titularId:"ana"}])).toBeNull();
  expect(sugerir(dos,colaciones,[{id:"otra",titularId:"ana"}])).toBeNull();
  expect(sugerir([...dos,apoyo("eva")],[...colaciones,de("eva",60,"x","eva")],[{id:"x",titularId:"eva"},{id:"col",titularId:null}])).toBeNull();
  expect(sugerir(dos,[...colaciones,hecha("ana",200),hecha("pablo",100)],[{id:"col",titularId:"ana"}],[{responsabilidadId:"col",paraId:"pablo"}])).toBeNull();
 });
 it("con tres corresponsables el destino es quien más lo acerca, nunca un apoyo",()=>{
  const tres=[cor("a",34),cor("b",33),cor("c",33),apoyo("eva")];
  expect(sugerir(tres,[...Array(6).fill(de("a",10,"r","a")),hecha("a",150),hecha("b",200),hecha("c",100)] as TareaEquilibrio[],[{id:"r",titularId:"a"}])).toEqual({responsabilidadId:"r",paraId:"c"});
 });
 it("solo la persona titular puede proponer; quien ya propuso o recibió la propuesta ve su estado",()=>{
  const modo=(yo:number,p:[number,number]|null)=>armarEquilibrio({cuentaId:id(90),yo:id(yo),reparto:calcular([],[]),integrantes:[],personas:[],ambitos:[],desde:"2026-11-23",
   traspaso:{responsabilidadId:id(10),paraId:id(2)},responsabilidades:[{id:id(10),familia_id:f,titulo:"R",estado:"activa",titular_id:id(1),persona_a_cargo_id:id(50),ambito_id:id(60),revision:3}],
   propuestas:p?[{id:id(20),familia_id:f,de_id:id(p[0]),para_id:id(p[1]),responsabilidad_id:id(10),estado:"enviada",creado_en:"2026-12-20T00:00:00Z"}]:[]}).sugerencia?.modo;
  expect([modo(1,null),modo(2,null),modo(3,null),modo(1,[1,2]),modo(2,[1,2]),modo(3,[1,2])]).toEqual(["proponer","ver","ver","espera","mia","ver"]);
 });
});

describe("4.5 · lecturas de Equilibrio",()=>{
 const conexion={url:"https://qa.invalid",claveServicio:"qa",familiaId:f};
 const fila={id:id(2),familia_id:f,estado:"hecha",minutos_estimados:15,cerrada_por:id(3),cerrada_en:"2026-12-20T15:00:00+00:00",responsabilidad_id:null,ambito_id:null,persona_a_cargo_id:null};
 const con=(filas:unknown,ok=true)=>vi.fn(async()=>({ok,json:async()=>filas}) as Response);
 it("pide solo tareas hechas de la familia y la ventana, sin títulos ni datos de contacto",async()=>{
  const solicitar=con([fila]);
  expect(await leerTareasCerradas({...conexion,desde:"2026-11-23",solicitar})).toHaveLength(1);
  const u=new URL(String((solicitar.mock.calls as unknown[][])[0][0]));
  expect(Object.fromEntries(u.searchParams)).toMatchObject({familia_id:"eq."+f,estado:"eq.hecha",por_revisar:"is.false",cerrada_en:"gte.2026-11-23T00:00:00Z",limit:String(LIMITE_EQUILIBRIO)});
  expect(u.searchParams.get("select")).not.toMatch(/titulo|telefono|enlace|monto/);
 });
 it("nunca lee teléfonos, enlaces ni fichas de pago de las responsabilidades",async()=>{
  const solicitar=con([]);await leerResponsabilidadesEquilibrio({...conexion,solicitar});await leerPropuestasDeTitular({...conexion,solicitar});
  for(const [u] of solicitar.mock.calls as unknown[][])expect(new URL(String(u)).searchParams.get("select")).not.toMatch(/telefono|enlace|ficha|mensaje|nota/);
 });
 it("rechaza otra familia, una lista cortada, un error y una fila inválida",async()=>{
  const leer=(solicitar:typeof fetch)=>leerTareasCerradas({...conexion,desde:"2026-11-23",solicitar});
  await expect(leer(con([{...fila,familia_id:id(9)}]))).rejects.toThrow("FUERA_DE_FAMILIA");
  await expect(leer(con(Array(LIMITE_EQUILIBRIO).fill(fila)))).rejects.toThrow("EQUILIBRIO_INCOMPLETO");
  await expect(leer(con([],false))).rejects.toThrow("EQUILIBRIO_NO_DISPONIBLE");
  await expect(leer(con([{...fila,cerrada_en:"ayer"}]))).rejects.toThrow();
 });
});

describe("4.5 · lo que recibe la pantalla",()=>{
 const resp=(n:number,mas:object={})=>({id:id(n),familia_id:f,titulo:"R"+n,estado:"activa" as const,titular_id:null,persona_a_cargo_id:id(50),ambito_id:id(60),revision:0,...mas});
 const prop=(n:number,r:number,de:number,para:number,estado:"enviada"|"declinada"="enviada")=>({id:id(n),familia_id:f,de_id:id(de),para_id:id(para),responsabilidad_id:id(r),estado,creado_en:"2026-12-20T00:00:00Z"});
 const armar=(responsabilidades:ReturnType<typeof resp>[],propuestas:ReturnType<typeof prop>[]=[],archivada:string|null=null)=>armarEquilibrio({cuentaId:id(90),yo:id(1),
  reparto:calcular([cor("ana",50)],[]),integrantes:[{id:id(1),nombre:"Ana",color:"persona-1"},{id:id(2),nombre:"Pablo",color:"persona-2"}],
  personas:[{id:id(50),nombre:"Emilia",archivada_en:archivada}],ambitos:[],responsabilidades,propuestas}).sinTitular;
 it("lista solo las activas sin titular de personas a cargo vigentes",()=>{
  expect(armar([resp(10),resp(11,{estado:"pausada"}),resp(12,{titular_id:id(1)}),resp(13,{estado:"archivada"})]).map(r=>r.id)).toEqual([id(10)]);
  expect(armar([resp(10)],[],"2026-12-01")).toEqual([]);
 });
 it("solo muestra propuestas que envié o que me llegaron",()=>{
  const estado=(p:ReturnType<typeof prop>)=>armar([resp(10)],[p])[0].espera;
  expect(estado(prop(20,10,1,2))).toEqual({para:id(2)});expect(estado(prop(20,10,2,1))).toBe("mia");
  expect(estado(prop(20,10,2,3))).toBeNull();expect(estado(prop(20,10,1,2,"declinada"))).toBeNull();
 });
 it("un color desconocido no llega al estilo",()=>{expect(trazoPersona("persona-3")).toBe("var(--persona-3-trazo)");expect(trazoPersona("red;x")).toBe("var(--persona-1-trazo)");});
 it("los textos describen: sin «debe», «le falta», «menos que» ni palabras prohibidas",()=>{
  const textos=Object.values(m).map(v=>typeof v==="function"?(v as (...a:never[])=>string)(...([[50,50],10] as never[])):v).join(" ").toLowerCase();
  for(const p of [...palabrasProhibidas,"debe","le falta","menos que","más que"])expect(textos).not.toMatch(new RegExp(`(^|[^\\p{L}])${p}([^\\p{L}]|$)`,"u"));
  expect([m.duracion(45),m.duracion(60),m.duracion(87.4)]).toEqual(["45 min","1 h","1 h 27 min"]);
 });
});
