import {test,expect} from "vitest";
import {hashR2} from "../referentes-r2/preparar-r2";
import {type Slot} from "../r3-3-offline/d2-ejecutor";
import {MODELO,ENDPOINT,PLAN,ADAPTADO} from "../d2-adaptador/transporte-real";
import {FRASE,type Estado} from "./continuar";
import {transporte,validarActivacion,unir,ACTIVACION,ORIGINAL,type Act} from "./runtime";
const slots:Slot[]=Array.from({length:160},(_,i)=>({posicion:i+1,id:"SIM-"+Math.floor(i/2),brazo:i%2?"r2b":"estructural",body:"body-"+i,sha256:hashR2("body-"+i),texto:"fixture",contexto:{fecha:"2027-04-14T10:00:00-04:00",zona_horaria:"America/Santiago",personas_a_cargo:[],integrantes:[],autor:"fixture",ambitos:[]}}));
const parent="a".repeat(40),a:Act={activa:true,frase:FRASE,modelo:MODELO,desde:31,hasta:160,maxSolicitudesAdicionales:138,maxSolicitudesAcumuladas:169,maxReintentosTecnicos:8,reintento31Cuenta:true,countTokens:0,presupuestoAdicional:0,freeTier:true,planSha256:PLAN,adaptadoSha256:ADAPTADO,checkpointOriginalSha256:ORIGINAL,commitCongelacion:parent,ciOffline:1,politica:"FREE-TIER-PERMANENTE"};
const ctx={ref:"refs/heads/d2-adaptador-offline",attempt:"1",parent,diff:[ACTIVACION],existia:false};
test("activación literal única y límites exactos",()=>{expect(()=>validarActivacion(a,ctx)).not.toThrow();expect(()=>validarActivacion({...a,activa:false},ctx)).toThrow();expect(()=>validarActivacion({...a,maxSolicitudesAcumuladas:170},ctx)).toThrow();expect(()=>validarActivacion(a,{...ctx,attempt:"2"})).toThrow();expect(()=>validarActivacion(a,{...ctx,existia:true})).toThrow();});
test("transporte simulado protege 1–30, 31 no repetible, 503 repetible solo una vez",async()=>{
 const calls:number[]=[];const t=transporte({clave:"mock-pErg",slots,solicitar:async(url,init)=>{expect(url).toBe(ENDPOINT);const p=slots.find(s=>s.body===init?.body)!.posicion;calls.push(p);return new Response("{}",{status:p===32&&calls.filter(x=>x===32).length===1?503:200});}});
 await expect(t(slots[29])).rejects.toThrow();await t(slots[30]);await expect(t(slots[30])).rejects.toThrow();await expect(t(slots[32])).rejects.toThrow();
 expect((await t(slots[31])).status).toBe(503);expect((await t(slots[31])).status).toBe(200);await expect(t(slots[31])).rejects.toThrow();expect(calls).toEqual([31,32,32]);
});
test("timeout identificado y clave no expuesta",async()=>{
 const t=transporte({clave:"mock-pErg",slots,solicitar:async()=>{throw new DOMException("timeout","TimeoutError");}});await expect(t(slots[30])).rejects.toThrow("TIMEOUT");await expect(t(slots[30])).rejects.toThrow("CUERPO_NO_AUTORIZADO");
 const q=transporte({clave:"mock-pErg",slots,solicitar:async()=>new Response("mock-pErg")});await expect(q(slots[30])).rejects.toThrow("SOSPECHA_EXPOSICION_CLAVE");
});
test("combinación preserva 503, pares incompletos y separación superior a 30 min",()=>{
 const original=slots.slice(0,31).map((s,i)=>({posicion:s.posicion,id:s.id,brazo:s.brazo,shaEntrada:s.sha256,estado:i<30?"valida":"fallida",http:i<30?200:503,ms:1,respuesta:"{}",shaRespuesta:hashR2("{}"),medicion:null}));
 const horas=original.map(f=>({posicion:f.posicion,inicioAproximado:"2026-12-01T02:00:00Z",finLog:"2026-12-01T02:00:01Z"}));
 const intentos=slots.slice(30,32).map((s,i)=>({...original[0],posicion:s.posicion,id:s.id,brazo:s.brazo,shaEntrada:s.sha256,numeroEnPosicion:i===0?2:1,reintentoTecnico:i===0,inicio:i===0?"2026-12-01T03:00:00Z":"2026-12-01T03:31:00Z",fin:i===0?"2026-12-01T03:00:01Z":"2026-12-01T03:31:01Z"}));
 const e:Estado={solicitudesHistoricas:31,solicitudesAdicionales:2,solicitudesAcumuladas:33,reintentos:1,countTokens:0,parada:null,intentos,validasAdicionales:2,posicionesTerminadas:2,ultimaPosicion:32};
 const r=unir(original,horas,e,slots);expect(r.resumen.validas).toBe(32);expect(r.resumen.paresCompletos).toBe(16);expect(r.resumen.paresMas30Min).toEqual(["SIM-15"]);expect(r.porPosicion[30].intentos.map(x=>x.http)).toEqual([503,200]);expect(r.porPosicion[32].estado).toBe("pendiente");
});
