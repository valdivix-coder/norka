import {test,expect} from "vitest";
import {AUTORIZACION,ENDPOINT,prepararPlanConteo,ejecutarConteo,crearTransporteConteo,type Cuota} from "./conteo-a1";
const now=Date.parse("2026-11-30T15:00:00Z"),q:Cuota={proyecto:"norka",modelo:"gemini-3.5-flash-lite",nivel:"Free Tier",sinFacturacionActiva:true,claveCoincide:true,verificadaEn:new Date(now).toISOString(),restantesDia:100,rpmDisponible:4,tpmDisponible:215000,fuente:"SIMULACION"};
const env={autorizacion:AUTORIZACION,cuota:q,ahora:()=>now,esperar:async()=>{},guardar:()=>{}};
const resp=(n=3000)=>new Response(JSON.stringify({totalTokens:n}));
test("100 cuerpos congelados, 52 comparaciones V6, F14 no repetido",async()=>{const p=await prepararPlanConteo();expect(p.plan).toHaveLength(100);expect(p.historicos).toHaveLength(52);expect(p.f14.tokens).toBe(3018);expect(p.plan.some(x=>x.sha256===p.f14.sha256)).toBe(false);});
test("simulación total: 100 llamadas, cero generación y puerta de costo",async()=>{let n=0;const p=await prepararPlanConteo();const e=await ejecutarConteo({...env,transporte:async b=>{expect(b).toBe(p.plan[n++].body);return resp();}});expect(n).toBe(100);expect(e.validas).toBe(100);expect(e.generaciones).toBe(0);expect(e.resumen?.r1).toBe(156000);expect(e.resumen?.puerta).toBe(true);});
test("sin permiso o cuota actual cero llamadas",async()=>{let n=0;for(const v of [{...env,autorizacion:"no"},{...env,cuota:null},{...env,cuota:{...q,restantesDia:99}},{...env,cuota:{...q,verificadaEn:new Date(now-1800001).toISOString()}}])await expect(ejecutarConteo({...v,transporte:async()=>{n++;return resp();}})).rejects.toThrow();expect(n).toBe(0);});
test("429, 503, timeout o JSON inválido paran sin reintento",async()=>{for(const f of [()=>new Response("error",{status:429}),()=>new Response("error",{status:503}),()=>{throw Error("timeout");},()=>new Response("{}")]){let n=0;const e=await ejecutarConteo({...env,transporte:async()=>{n++;return f();}});expect(n).toBe(1);expect(e.parada).not.toBeNull();expect(e.filas[0].tokens).toBeNull();}});
test("cuota caduca durante pausa; no se inicia segunda solicitud",async()=>{let t=now,n=0;const e=await ejecutarConteo({...env,ahora:()=>t,esperar:async()=>{t+=1800001;},transporte:async()=>{n++;return resp();}});expect(n).toBe(1);expect(e.parada).toBe("CUOTA_NO_VIGENTE");});
test("puerta de costo detiene antes de exceder 100 intentos",async()=>{let n=0;const e=await ejecutarConteo({...env,transporte:async()=>{n++;return resp(5000);}});expect(e.parada).toBe("PUERTA_COSTO_SUPERADA");expect(n).toBeLessThanOrEqual(100);});
test("transporte exclusivamente countTokens, orden estricto, cuerpo completo",async()=>{const p=await prepararPlanConteo();let n=0;const tr=await crearTransporteConteo({clave:"SIMULACION-pErg",cuota:q,ahora:()=>now,solicitar:async(url,init)=>{expect(url).toBe(ENDPOINT);expect(JSON.parse(String(init?.body)).generateContentRequest).toEqual({model:"models/gemini-3.5-flash-lite",...JSON.parse(p.plan[n++].body)});return resp();}});await expect(tr(p.plan[1].body)).rejects.toThrow();await tr(p.plan[0].body);await expect(tr(p.plan[0].body)).rejects.toThrow();expect(n).toBe(1);});
test("callback no puede alterar registro ni borrar intentos",async()=>{let n=0;const e=await ejecutarConteo({...env,guardar:s=>{s.filas.splice(0);s.solicitudes=0;},transporte:async()=>++n===1?resp():new Response("",{status:429})});expect(e.filas).toHaveLength(100);expect(e.solicitudes).toBe(2);expect(e.validas).toBe(1);});

import {ACTIVACION,validarActivacion,type ActivacionConteo} from "./activacion-conteo-a1";
test("activación única: rechaza relanzamiento, cambio de padre, manifiesto, generación y archivos extra",()=>{
 const m:ActivacionConteo={autorizacion:AUTORIZACION,parent:"parent",hashManifiesto:"hash",maxConteos:100,maxGeneraciones:0,cuota:q};
 const c={ref:"refs/heads/conteo-r1-a1",intento:"1",parent:"parent",diff:[ACTIVACION],existia:false,hashManifiesto:"hash",ahora:now};
 expect(()=>validarActivacion(m,c)).not.toThrow();
 for(const x of [{...c,intento:"2"},{...c,existia:true},{...c,parent:"otro"},{...c,hashManifiesto:"otro"},{...c,diff:[ACTIVACION,"src/otro"]},{...c,ahora:now+1800001}])expect(()=>validarActivacion(m,x)).toThrow();
 expect(()=>validarActivacion({...m,maxGeneraciones:1 as never},c)).toThrow();
});

test("política permanente de conteo: sin vencimiento de 30 minutos ni saldo de inferencia ficticio",async()=>{
 const cuota={politica:"FREE-TIER-PERMANENTE-COUNT-V1" as const,proyecto:"norka" as const,modelo:"gemini-3.5-flash-lite",nivel:"Free Tier" as const,sinFacturacionActiva:true as const,declaradaEn:new Date(now-86400000).toISOString(),fuente:"SIMULACION",presupuestoAdicional:0 as const};
 let n=0;const e=await ejecutarConteo({...env,cuota,transporte:async()=>{n++;return n===1?resp():new Response("",{status:429});}});
 expect(n).toBe(2);expect(e.parada).toBe("HTTP_429");expect(e.generaciones).toBe(0);
 await expect(ejecutarConteo({...env,cuota:{...cuota,presupuestoAdicional:1 as never},transporte:async()=>{throw Error("NO DEBE LLAMAR");}})).rejects.toThrow("POLITICA_CONTEO_INVALIDA");
});
