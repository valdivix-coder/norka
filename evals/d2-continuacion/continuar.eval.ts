import {test,expect} from "vitest";
import {hashR2} from "../referentes-r2/preparar-r2";
import {type Slot} from "../r3-3-offline/d2-ejecutor";
import {continuar,validarPlan,LIMITES,type Estado} from "./continuar";
const slots:Slot[]=Array.from({length:160},(_,i)=>({posicion:i+1,id:"SIM-"+Math.floor(i/2),brazo:i%2?"r2b":"estructural",body:"cuerpo-"+i,sha256:hashR2("cuerpo-"+i),texto:"simulado",contexto:{fecha:"2027-04-14T10:00:00-04:00",zona_horaria:"America/Santiago",personas_a_cargo:[],integrantes:[],autor:"simulado",ambitos:[]}}));
const plan={slots,planSha256:hashR2(JSON.stringify(slots.map(({posicion,id,brazo,sha256})=>({posicion,id,brazo,sha256})))),sello:"simulado"};
const ok=()=>new Response(JSON.stringify({modelVersion:"gemini-3.5-flash-lite"}));
const unavailable=()=>new Response('{"error":{"status":"UNAVAILABLE"}}',{status:503});
async function sim(t:(s:Slot,n:number)=>Promise<Response>,medicion=()=>({raw:{elementos:[],descartes:[]},baseline:{normalizada:{elementos:[]},aplicable:[],preseleccion:[]},r33:{salida:{elementos:[],descartes:[]},revisiones:[],registros:[],fusiones:[]},post:{normalizada:[],aplicable:[],preseleccion:[],origen:[],seleccionOriginal:[]},usage:null,modelo:"gemini-3.5-flash-lite"})){
 let now=100000;const llamadas:{p:number;t:number}[]=[],snaps:Estado[]=[];
 const e=await continuar({plan,horaUltimo503:now,ahora:()=>now,esperar:async ms=>{now+=ms;},transporte:async s=>{llamadas.push({p:s.posicion,t:now});return t(s,llamadas.filter(x=>x.p===s.posicion).length);},guardar:s=>snaps.push({ ...s,intentos:[] }),medicion:medicion as never});return {e,llamadas,snaps};
}
test("130 posiciones, no repetir 1–30, 31 es reintento y cinco posiciones lentas",async()=>{
 const {e,llamadas}=await sim(async()=>ok());expect(e.parada).toBeNull();expect(e.validasAdicionales).toBe(130);expect(e.solicitudesAcumuladas).toBe(161);expect(e.reintentos).toBe(1);expect(llamadas.map(x=>x.p)).toEqual(Array.from({length:130},(_,i)=>i+31));expect(llamadas[0].t).toBe(160000);
 for(let i=1;i<=5;i++)expect(llamadas[i].t-llamadas[i-1].t).toBeGreaterThanOrEqual(LIMITES.lenta);
 expect(llamadas[6].t-llamadas[5].t).toBe(LIMITES.pausa);
});
test("503 y timeout: una repetición, 60s y ventana lenta renovada",async()=>{
 const {e,llamadas}=await sim(async(s,n)=>{if(s.posicion===40&&n===1)return unavailable();if(s.posicion===43&&n===1)throw Error("TIMEOUT");return ok();});
 expect(e.reintentos).toBe(3);expect(e.validasAdicionales).toBe(130);expect(e.solicitudesAdicionales).toBe(132);
 for(const p of [40,43]){const r=llamadas.filter(x=>x.p===p);expect(r).toHaveLength(2);expect(r[1].t-r[0].t).toBeGreaterThanOrEqual(60000);}
});
test("31 no puede tener tercer intento; dos fallos consecutivos detienen",async()=>{const {e,llamadas}=await sim(async()=>unavailable());expect(llamadas.map(x=>x.p)).toEqual([31,32,32]);expect(e.parada).toBe("DOS_POSICIONES_FALLIDAS");});
test("ocho reintentos incluidos 31: detención inmediata, sin superar límite",async()=>{
 const {e}=await sim(async(s,n)=>s.posicion>31&&s.posicion<=38&&n===1?unavailable():ok());expect(e.reintentos).toBe(8);expect(e.parada).toBe("LIMITE_REINTENTOS");expect(e.ultimaPosicion).toBe(38);
});
test.each([429,401,403,404,500])("HTTP %s se detiene sin reintento adicional",async status=>{const {e,llamadas}=await sim(async()=>new Response("{}",{status}));expect(llamadas).toHaveLength(1);expect(e.parada).toBe(status===429?"CUOTA":"HTTP_"+status);});
test("tres formatos inválidos sin repetir",async()=>{const {e,llamadas}=await sim(async()=>ok(),()=>{throw Error("FORMATO");});expect(llamadas.map(x=>x.p)).toEqual([31,32,33]);expect(e.parada).toBe("TRES_FORMATOS_INVALIDOS");});
test("huella alterada bloquea plan",()=>{const p=structuredClone(plan);p.slots[30].body+="x";expect(()=>validarPlan(p)).toThrow("PLAN_ALTERADO");});
test("hora, estado y evidencia técnica conservados",async()=>{const {e}=await sim(async(s,n)=>s.posicion===34&&n===1?unavailable():ok());const fs=e.intentos.filter(x=>x.posicion===34);expect(fs[0].http).toBe(503);expect(fs[0].shaRespuesta).toBe(hashR2(fs[0].respuesta!));expect(fs[1].numeroEnPosicion).toBe(2);expect(Date.parse(fs[1].inicio)-Date.parse(fs[0].fin!)).toBeGreaterThanOrEqual(60000);});
