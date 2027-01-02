import {describe,expect,it,vi} from "vitest";
import {esquemaProxima,esquemaResponderAyuda} from "../../src/core/contracts/ayudas";
import {aplazarAyuda,ayudasDelDia,ayudasEnPantalla,ayudasVigentes,mensualDesde,recurrenciaDe,type DatosAyudas,type PagoAyuda} from "../../src/core/usecases/ayudas";
import {esOcurrencia} from "../../src/core/usecases/recurrencia";
import {opcionesProxima,sumarMeses} from "../../src/core/usecases/seguimiento";
import {leerAyudas,leerSeguimiento} from "../../src/data/ayudas-supabase";
const id=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`,HOY="2027-05-20";
const vacio:DatosAyudas={yo:id(1),familiaCreada:"2027-01-01",integrantes:[],personas:[],fichas:[],repetidas:[],sinTitular:[],movidas:[],guardadas:[]};
const pago=(fecha:string,monto=10000,mas:Partial<PagoAyuda>={}):PagoAyuda=>({monto,fecha,plazo:fecha,marcadoPor:id(1),...mas});
const ficha=(pagos:PagoAyuda[],mas:object={})=>({...vacio,fichas:[{id:id(30),nombre:"Luz",revision:0,montoHabitual:10000,pagos,responsabilidad:{id:id(31),revision:0},...mas}]});
const reglas=(d:DatosAyudas,hoy=HOY)=>ayudasDelDia(d,hoy).map(a=>a.regla),textos=(d:DatosAyudas)=>ayudasDelDia(d,HOY).map(a=>a.texto);

describe("5.6 · R4 «¿Cuándo toca la próxima?»",()=>{
 it("suma meses sin pasarse del último día",()=>{
  expect([sumarMeses("2027-01-31",1),sumarMeses("2028-01-31",1),sumarMeses("2027-08-31",6),sumarMeses("2027-12-15",1),sumarMeses("2028-02-29",12)]).toEqual(["2027-02-28","2028-02-29","2028-02-29","2028-01-15","2029-02-28"]);
 });
 it("solo marca lo que la familia guardó, primero y sin repetirlo",()=>{
  expect(opcionesProxima(null,HOY).map(o=>[o.meses,o.marcada])).toEqual([[1,false],[3,false],[6,false],[12,false]]);
  expect(opcionesProxima(6,HOY).map(o=>[o.meses,o.marcada])).toEqual([[6,true],[1,false],[3,false],[12,false]]);
  expect(opcionesProxima(24,HOY)[0]).toEqual({meses:24,fecha:"2029-05-20",marcada:true});
 });
});
describe("5.7 · una prueba por regla (§6.9)",()=>{
 it("R5: dos meses seguidos pagados, sin repetición, para quien los marcó",()=>{
  expect(textos(ficha([pago("2027-05-05"),pago("2027-04-05")]))).toEqual(["Has pagado Luz dos meses seguidos. ¿Lo dejo mensual?"]);
  expect(reglas(ficha([pago("2027-01-03"),pago("2026-12-30")]),"2027-02-01")).toEqual(["R5"]);
  for(const no of [ficha([pago("2027-05-05")]),ficha([pago("2027-05-25"),pago("2027-05-05")]),ficha([pago("2027-05-05"),pago("2027-03-05")]),ficha([pago("2027-03-05"),pago("2027-02-05")]),
   ficha([pago("2027-05-05"),pago("2027-04-05")],{responsabilidad:null}),ficha([pago("2027-05-05",10000,{marcadoPor:id(2)}),pago("2027-04-05")])])expect(reglas(no)).toEqual([]);
 });
 it("R6: tres veces en 30 días; para quien la hace",()=>{
  const t={id:id(40),titulo:"Comprar fruta",veces:3,ultima:"2027-05-18",ejecutorId:id(1),personaId:id(5),ambitoId:id(6),minutos:null};
  expect(textos({...vacio,repetidas:[t]})).toEqual(["Comprar fruta se ha repetido 3 veces. ¿La dejo fija?"]);
  expect(reglas({...vacio,repetidas:[{...t,veces:2},{...t,ejecutorId:id(2)}]})).toEqual([]);expect(reglas({...vacio,repetidas:[{...t,ejecutorId:null}]})).toEqual(["R6"]);
 });
 it("R7: al tercer día sin titular, no antes",()=>{
  const r={id:id(50),titulo:"Mochilas",revision:0,desde:"2027-05-17"};
  expect(textos({...vacio,sinTitular:[r]})).toEqual(["Mochilas no tiene quién la lleve."]);expect(reglas({...vacio,sinTitular:[{...r,desde:"2027-05-18"}]})).toEqual([]);
 });
 it("R8: movida tres veces; la ve quien la hace",()=>{
  const t={id:id(60),titulo:"Dentista",revision:3,veces:3,ejecutorId:id(1),plazoHora:null};
  expect(textos({...vacio,movidas:[t]})).toEqual(["Dentista se ha movido 3 veces. ¿Qué hacemos?"]);expect(reglas({...vacio,movidas:[{...t,veces:2},{...t,ejecutorId:id(2)}]})).toEqual([]);
 });
 it("R9: dos pagos seguidos con el mismo monto nuevo; una cuenta que cambia siempre no molesta",()=>{
  const con=(a:number,b:number,mas={})=>ficha([pago("2027-05-05",a),pago("2027-05-01",b)],{responsabilidad:null,...mas});
  expect(textos(con(1250000,1250000))).toEqual(["Luz ya no cuesta lo mismo. ¿Actualizo el monto a $ 1.250.000?"]);
  for(const no of [con(12000,11000),con(12000,10000),con(10000,10000),con(12000,12000,{montoHabitual:null})])expect(reglas(no)).toEqual([]);
 });
 it("R12: persona que se suma después de crear la familia, sin responsabilidades",()=>{
  const p={id:id(70),nombre:"Luna",creada:"2027-05-19",sinCumple:false,responsabilidades:0};
  expect(textos({...vacio,personas:[p]})).toEqual(["Estas son las responsabilidades habituales para Luna."]);expect(reglas({...vacio,personas:[{...p,creada:"2027-01-01"},{...p,responsabilidades:1}]})).toEqual([]);
 });
 it("R13: a los 7 días sin cumpleaños, una sola vez por persona",()=>{
  const p={id:id(80),nombre:"Emilia",creada:"2027-05-13",sinCumple:true,responsabilidades:1},d={...vacio,personas:[p],integrantes:[{id:id(81),nombre:"Pablo",creada:"2027-05-14",sinCumple:true}]};
  expect(textos(d)).toEqual(["Si me dices el cumpleaños de Emilia, me adelanto."]);expect(reglas(d,"2027-05-21")).toEqual(["R13","R13"]);
  const g={regla:"R13" as const,objetoId:id(80),anio:null,estado:"descartada" as const,mostrarDesde:HOY,vecesAplazada:0};
  expect(ayudasVigentes({...d,guardadas:[g]},"2029-01-01").map(a=>a.objetoId)).toEqual([id(81)]);
 });
});
describe("5.7 · respuestas",()=>{
 const r=(n:number)=>({id:id(n),titulo:"T"+n,revision:0,desde:"2027-05-01"}),d={...vacio,sinTitular:[r(50),r(51)]},g={regla:"R7" as const,objetoId:id(50),anio:2027,estado:"aplazada" as const,mostrarDesde:"2027-05-23",vecesAplazada:1};
 it("una por regla a la vez; al responderla aparece la que sigue",()=>{
  expect(ayudasEnPantalla(d,HOY).map(a=>a.objetoId)).toEqual([id(50)]);expect(ayudasEnPantalla({...d,guardadas:[g]},HOY).map(a=>a.objetoId)).toEqual([id(51)]);
 });
 it("«Ahora no» vuelve a los 3 días, dos veces; «No sugerir» dura el año",()=>{
  expect(ayudasVigentes({...d,guardadas:[g]},"2027-05-23")).toHaveLength(2);
  expect([0,1,2].map(n=>aplazarAyuda(n,HOY))).toEqual([{estado:"aplazada",mostrarDesde:"2027-05-23",veces:1},{estado:"aplazada",mostrarDesde:"2027-05-23",veces:2},{estado:"descartada",mostrarDesde:HOY,veces:2}]);
  const no={...d,guardadas:[{...g,estado:"descartada" as const}]};expect([ayudasVigentes(no,"2027-12-31").length,ayudasVigentes(no,"2028-01-01").length]).toEqual([1,2]);
 });
 it("lo que se repite parte después de lo ya hecho",()=>{
  expect(mensualDesde(pago("2027-05-05",1,{plazo:"2027-05-31"}))).toMatchObject({tipo:"mensual",dia_mes:31,inicio:"2027-06-01"});
  const m=mensualDesde(pago("2027-05-08",1,{plazo:"2027-05-05"}));expect([esOcurrencia(m,HOY,"2027-05-05"),esOcurrencia(m,HOY,"2027-06-05")]).toEqual([false,true]);
  expect(recurrenciaDe("semana","2027-05-18",HOY)).toMatchObject({tipo:"semanal",dias:["martes"],inicio:"2027-05-21"});expect(recurrenciaDe("dia",HOY,HOY)).toMatchObject({tipo:"diaria",dias:[],dia_mes:null});
 });
});
describe("5.6 y 5.7 · contratos",()=>{
 const cual={regla:"R7",objetoTipo:"responsabilidad",objetoId:id(50)},vale=(x:unknown)=>esquemaResponderAyuda.safeParse(x).success;
 it("el navegador no manda títulos, montos, estados ni repeticiones",()=>{
  expect([{accion:"aplazar",cual},{accion:"aceptar",cual,con:{tipo:"directo"}},{accion:"aceptar",cual,con:{tipo:"persona",para:id(1),propuestaId:crypto.randomUUID()}}].map(vale)).toEqual([true,true,true]);
  for(const mal of [{accion:"aplazar",cual,estado:"aceptada"},{accion:"aplazar",cual:{...cual,regla:"R1"}},{accion:"aceptar",cual,con:{tipo:"directo",monto:1}},{accion:"aceptar",cual,con:{tipo:"cumple",dia:32,mes:1}},{accion:"aceptar",cual,con:{tipo:"plazo",fecha:"2027-02-30"}}])expect(vale(mal)).toBe(false);
  expect(esquemaProxima.safeParse({tareaId:crypto.randomUUID(),id:crypto.randomUUID(),fecha:"2027-02-30"}).success).toBe(false);
 });
 const con=(valor:unknown)=>({url:"https://qa.invalid",claveServicio:"qa",familiaId:id(1),cuentaId:id(2),solicitar:vi.fn<(...a:unknown[])=>Promise<Response>>(async()=>({ok:true,json:async()=>valor}) as Response) as unknown as typeof fetch});
 it("una lectura incompleta no se muestra a medias",async()=>{
  await expect(leerAyudas(con({yo:id(1)}))).rejects.toThrow("ANTICIPACION_conexion");await expect(leerSeguimiento(con([]))).rejects.toThrow("ANTICIPACION_conexion");
  expect(await leerSeguimiento(con({[id(9)]:null,[id(8)]:6}))).toEqual({[id(9)]:null,[id(8)]:6});
 });
});
