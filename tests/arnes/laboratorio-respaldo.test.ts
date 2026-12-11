// Laboratorio de Remo · L-3c: si Gemini responde «no disponible» (503), se reintenta una vez y luego se prueba otro modelo.
import {describe,it,expect} from "vitest";
import {evaluarConRespaldo,modelosDeLaboratorio,esFalloTransitorio} from "../../src/data/laboratorio-gemini";
import {ErrorGemini} from "../../src/data/gemini-sintetico";

const OK={elementos:[]};
function armar(plan:Record<string,(Error|"ok")[]>){
  const llamadas:string[]=[];const esperas:number[]=[];
  const crear=(m:string)=>({evaluar:async()=>{llamadas.push(m);const r=(plan[m]??[]).shift();if(r===undefined||r==="ok")return OK;throw r;}});
  return {llamadas,esperas,args:{modelos:["A","B","C"],crear,esperar:async(ms:number)=>{esperas.push(ms);}}};
}

describe("L-3c respaldo de modelos",()=>{
 it("si el primero responde, no hay reintentos",async()=>{
  const t=armar({});const r=await evaluarConRespaldo(t.args);
  expect(r).toMatchObject({resultado:OK,modelo:"A",intentos:1});expect(t.esperas).toEqual([]);
 });
 it("un 503 pasa de inmediato al siguiente modelo, sin esperar",async()=>{
  const t=armar({A:[new ErrorGemini(503)],B:[new ErrorGemini(503)]});const r=await evaluarConRespaldo(t.args);
  expect(t.llamadas).toEqual(["A","B","C"]);expect(t.esperas).toEqual([]);expect(r.modelo).toBe("C");expect(r.intentos).toBe(3);
 });
 it("si todos están saturados, espera y hace una segunda vuelta",async()=>{
  const t=armar({A:[new ErrorGemini(503),"ok"],B:[new ErrorGemini(503)],C:[new ErrorGemini(503)]});const r=await evaluarConRespaldo(t.args);
  expect(t.llamadas).toEqual(["A","B","C","A"]);expect(t.esperas).toEqual([1500]);expect(r.modelo).toBe("A");
 });
 it("un error de configuración (401) corta de inmediato",async()=>{
  const t=armar({A:[new ErrorGemini(401)]});
  await expect(evaluarConRespaldo(t.args)).rejects.toMatchObject({estado:401});
  expect(t.llamadas).toEqual(["A"]);
 });
 it("si todo falla, lanza el último error y no pasa de 4 intentos",async()=>{
  const t=armar({A:[new ErrorGemini(503),new ErrorGemini(503)],B:[new ErrorGemini(503),new ErrorGemini(503)],C:[new ErrorGemini(503),new ErrorGemini(503)]});
  await expect(evaluarConRespaldo(t.args)).rejects.toMatchObject({estado:503});
  expect(t.llamadas.length).toBe(6);
 });
 it("clasifica qué fallos son transitorios",()=>{
  for(const e of [429,500,502,503,504])expect(esFalloTransitorio(new ErrorGemini(e))).toBe(true);
  for(const e of [400,401,403,404])expect(esFalloTransitorio(new ErrorGemini(e))).toBe(false);
  const tiempo=new Error("x");tiempo.name="TimeoutError";expect(esFalloTransitorio(tiempo)).toBe(true);
 });
 it("el modelo configurado va primero y no se usa gemma",()=>{
  const m=modelosDeLaboratorio("gemini-3.8-flash");
  expect(m[0]).toBe("gemini-3.8-flash");expect(new Set(m).size).toBe(m.length);expect(m.some(x=>x.startsWith("gemma"))).toBe(false);
  expect(m.length).toBeGreaterThan(1);
 });
});
