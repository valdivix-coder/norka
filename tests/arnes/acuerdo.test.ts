import {describe,expect,it,vi} from "vitest";
import {cambiarParte,divisionCercana,mismoAcuerdo,moverDivision,partesValidas} from "../../src/core/usecases/acuerdo";
import {esquemaProponerAcuerdo,esquemaResponderAcuerdo} from "../../src/core/contracts/acuerdo";
import {ErrorAcuerdo,leerAcuerdo,proponerAcuerdo,responderAcuerdo} from "../../src/data/acuerdo-supabase";
import {avisosFamilia,equilibrio} from "../../src/mensajes/es-CL";
const id=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,"0")}`,p=(n:number,proporcion:number)=>({id:id(n),proporcion});
const conexion={url:"https://qa.invalid",claveServicio:"qa",familiaId:id(1),cuentaId:id(2)};
const con=(valor:unknown,ok=true)=>vi.fn(async()=>({ok,json:async()=>valor}) as Response);

describe("4.5 · cambiar lo acordado",()=>{
 it("con dos personas, cambiar una completa la otra",()=>{
  expect(cambiarParte([p(1,50),p(2,50)],id(1),65)).toEqual([p(1,65),p(2,35)]);expect(cambiarParte([p(1,50),p(2,50)],id(2),140)).toEqual([p(1,0),p(2,100)]);
  expect(cambiarParte([p(1,50),p(2,50)],id(1),NaN)).toEqual([p(1,0),p(2,100)]);
 });
 it("con tres, cada una se ajusta por separado y la suma se comprueba",()=>{
  const l=cambiarParte([p(1,34),p(2,33),p(3,33)],id(1),40);
  expect(l).toEqual([p(1,40),p(2,33),p(3,33)]);expect(partesValidas(l)).toBe(false);expect(partesValidas(cambiarParte(l,id(3),27))).toBe(true);
 });
 it("solo sale del navegador un acuerdo completo, entero y que suma 100",()=>{
  const vale=(partes:unknown)=>esquemaProponerAcuerdo.safeParse({id:crypto.randomUUID(),partes}).success;
  expect(vale([p(1,60),p(2,40)])).toBe(true);
  for(const mal of [[p(1,100)],[p(1,60),p(2,41)],[p(1,60),p(1,40)],[p(1,60.5),p(2,39.5)],[p(1,110),p(2,-10)],[{...p(1,60),de:1},p(2,40)]])expect(vale(mal)).toBe(false);
  expect(esquemaResponderAcuerdo.safeParse({id:crypto.randomUUID(),respuesta:"vigente"}).success).toBe(false);
  expect(mismoAcuerdo([p(1,60),p(2,40)],[p(2,40),p(1,60)])).toBe(true);
 });
 it("lee el que está en espera y ninguno",async()=>{
  expect(await leerAcuerdo({...conexion,solicitar:con(null)})).toBeNull();
  expect(await leerAcuerdo({...conexion,solicitar:con({id:id(9),de_id:id(3),partes:{[id(3)]:60,[id(4)]:40},acepte:true})})).toEqual({id:id(9),deId:id(3),acepte:true,partes:[p(3,60),p(4,40)]});
  await expect(leerAcuerdo({...conexion,solicitar:con({id:id(9)})})).rejects.toThrow();
 });
 it("envía la cuenta de la sesión y traduce los rechazos sin mostrar el mensaje interno",async()=>{
  const solicitar=con({id:id(9),estado:"enviado"});
  expect(await proponerAcuerdo({...conexion,solicitar},{id:id(9),partes:[p(3,60),p(4,40)]})).toBe("enviado");
  expect(JSON.parse(String((solicitar.mock.calls as unknown[][])[0][1] && ((solicitar.mock.calls as unknown[][])[0][1] as RequestInit).body))).toEqual({p_familia:id(1),p_cuenta:id(2),p_id:id(9),p_partes:{[id(3)]:60,[id(4)]:40}});
  for(const [mensaje,motivo] of [["YA_HAY_UNO","en_espera"],["ACUERDO_VENCIDO","cambio"],["otra cosa","conexion"]])
   await expect(responderAcuerdo({...conexion,solicitar:con({message:mensaje},false)},{id:id(9),respuesta:"aceptar"})).rejects.toEqual(new ErrorAcuerdo(motivo as "cambio"));
  await expect(responderAcuerdo({...conexion,solicitar:con({id:id(8),estado:"vigente"})},{id:id(9),respuesta:"aceptar"})).rejects.toThrow("ACUERDO_conexion");
 });
 it("el mismo reparto declinado descansa: llega el día en que vuelve, sin la fecha no se inventa",async()=>{
  const pedir=(cuerpo:unknown)=>proponerAcuerdo({...conexion,solicitar:con(cuerpo,false)},{id:id(9),partes:[p(3,60),p(4,40)]}).catch(e=>[e.motivo,e.desde]);
  expect(await pedir({message:"ACUERDO_EN_PAUSA",details:"2027-01-24"})).toEqual(["en_pausa","2027-01-24"]);
  for(const details of [undefined,null,"24 de enero","2027-02-30"])expect(await pedir({message:"ACUERDO_EN_PAUSA",details})).toEqual(["conexion",undefined]);
  expect(equilibrio.repartoEnPausa("24 de enero")).toBe("Puedes volver a proponer este reparto desde el 24 de enero.");
 });
 it("el aviso de un cambio declinado no dice quién lo declinó",()=>{expect(avisosFamilia.acuerdo.acuerdo_declinado("Pablo")).not.toContain("Pablo");});
});
describe("Barra de «Cambiar lo acordado»",()=>{
 const uno=(...n:number[])=>n.map((x,i)=>({id:String(i),proporcion:x})),n=(l:{proporcion:number}[])=>l.map(x=>x.proporcion);
 it("mover una división solo cambia a las dos personas vecinas y conserva la suma",()=>{
  expect(n(moverDivision(uno(50,50),0,65))).toEqual([65,35]);expect(n(moverDivision(uno(50,50),0,140))).toEqual([100,0]);
  expect(n(moverDivision(uno(34,33,33),1,80))).toEqual([34,46,20]);expect(n(moverDivision(uno(34,33,33),1,10))).toEqual([34,0,66]);
 });
 it("un toque elige la división más cercana que tenga algo que repartir",()=>{
  expect(divisionCercana(uno(34,33,33),20)).toBe(0);expect(divisionCercana(uno(34,33,33),60)).toBe(1);
  expect(divisionCercana(uno(0,0,100),0)).toBe(1);expect(divisionCercana(uno(50,0,50),40)).toBe(0);expect(divisionCercana(uno(50,0,50),60)).toBe(1);
  expect(divisionCercana(uno(0,0),10)).toBeNull();
 });
});
