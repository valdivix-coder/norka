import {test,expect} from "vitest";
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {prepararCompacta} from "./preflight-b-compacta";
import {contratoInternoV71} from "../src/core/contracts/interpretacion-interna-v7-1";
import {replayCompacta} from "./replay-b-v784-focal";
import {pagoCliticoAnclado,transferenciaMonetariaExplicita} from "../src/core/usecases/validar-interpretacion-v7-8-4-focal";
import {iniciarRevision} from "../src/laboratorio/motor-revision-universal";
import {preseleccionV784Focal} from "../src/laboratorio/preseleccion-v7-8-4-focal";
const p=prepararCompacta(readFileSync("/tmp/medicion-compacta/count-tokens-compacta.json"));
const bytes=readFileSync("/tmp/b-continuada/salida-b-continuacion.json");
test("14 respuestas archivadas, corrección financiera y F14 bruto permanece como parada",()=>{
 expect(createHash("sha256").update(bytes).digest("hex")).toBe("49882f1a09d279c943aed03b6ae829d2d101a6ff2ffd825b55303b52b2648392");
 const j=JSON.parse(bytes.toString("utf8"));
 expect(j).toMatchObject({validas:14,solicitudes:16,noEjecutadas:38,locales:2,parada:"F14:alerta_candidata"});
 const filas=j.filas.filter((f:{estado:string})=>f.estado==="valida").map((f:{id:string;intentos:{resultado:string;textoBruto:string}[]})=>{
  const x=p.entradas.find(x=>x.id===f.id)!;
  const raw=JSON.parse(f.intentos.find(i=>i.resultado==="valida")!.textoBruto);
  const t=raw.candidates[0].content.parts.filter((p:{thought?:boolean})=>!p.thought).map((p:{text?:string})=>p.text??"").join("");
  return {id:f.id,...replayCompacta(x,contratoInternoV71.parse(JSON.parse(t)))};
 });
 const f09=filas.find((x:{id:string})=>x.id==="F09"),f14=filas.find((x:{id:string})=>x.id==="F14");
 expect(f09.versiones.fin.estricta).toBe(false);
 expect(f09.versiones.focal.estricta).toBe(true);
 expect(f09.versiones.focal.salida.elementos[0]).toMatchObject({ambito:"Pagos y finanzas",persona_a_cargo:"Bruno",dirigida_a:null,confianza:"baja"});
 expect(f09.versiones.focal.preseleccion).toEqual([]);
 expect(f14.alertas).toContain("bruta:0:persona_no_mencionada");
 expect(f14.versiones.focal.salida.elementos[0].persona_a_cargo).toBeNull();
 expect(filas.every((f:{versiones:{fin:{estricta:boolean};focal:{estricta:boolean;listasError:number;preErrores:number[]}}})=>f.versiones.focal.estricta&&f.versiones.focal.listasError===0&&f.versiones.focal.preErrores.length===0)).toBe(true);
 const resumen=Object.fromEntries(["bruta","v783","fin","focal"].map(k=>[k,filas.reduce((s:any,f:any)=>{const a=f.versiones[k];return {estrictas:s.estrictas+ +a.estricta,correctas:s.correctas+a.acciones.correctas,esperadas:s.esperadas+a.acciones.esperadas,listas:s.listas+a.listas,listasError:s.listasError+a.listasError,pre:s.pre+a.preseleccion.length,preErrores:s.preErrores+a.preErrores.length};},{estrictas:0,correctas:0,esperadas:0,listas:0,listasError:0,pre:0,preErrores:0})]));
 writeFileSync("/tmp/replay-v784-focal-b.json",JSON.stringify({resumen,filas,solicitudesNuevas:0,paradaOriginal:j.parada},null,2));console.log("REPLAY_V784_B",JSON.stringify(resumen));
});
test.each([
 ["Transferirle 12 mil a Rosa por el taller de Leo","Transferirle 12 mil a Rosa por el taller de Leo",true],
 ["Pagarles la cuota del curso","Pagarles la cuota del curso",true],
 ["Transferirle el archivo de la reunión","Transferirle el archivo de la reunión",false],
 ["Transferirle los contactos a Rosa","Transferirle los contactos a Rosa",false],
 ["No transferirle 12 mil a Rosa","Transferirle 12 mil a Rosa",false],
 ["Si alcanza la plata, transferirle 12 mil a Rosa","Transferirle 12 mil a Rosa",false],
 ["Ya le transferí 12 mil a Rosa","Transferirle 12 mil a Rosa",false],
 ["Transferirle 12 mil a Rosa","Transferirle 13 mil a Rosa",false],
 ["Transferirle 12 mil a Rosa","Transferirle 12 mil a Leo",false],
 ["Transferirle 12 mil a Rosa y transferirle 12 mil a Rosa","Transferirle 12 mil a Rosa",false]
] as const)("contraste clítico %s",(texto,titulo,esperado)=>expect(pagoCliticoAnclado({titulo,tipo:"tarea",persona_a_cargo:null,ambito:"Colegio",dirigida_a:null},texto,["Leo","Rosa"])).toBe(esperado));
test.each([["Transferirle 15 mil a Rosa",true],["Pagarles la cuota",true],["Transferirle el PDF",false],["Comprar un libro",false],["Transferirle $900 a Rosa",true]] as const)("guardia monetaria %s",(titulo,esperado)=>expect(transferenciaMonetariaExplicita(titulo)).toBe(esperado));
