import {test,expect} from "vitest";
import {writeFileSync} from "node:fs";
import {leerCheckpointOriginal,validarCheckpoint,ejecutarContinuacion,crearTransporteContinuacion,AUTORIZACION_CONTINUIDAD} from "./continuacion-ag01a";
import {resumirDiagnostico,type CuotaDiagnostico} from "./diagnostico";
const checkpoint=leerCheckpointOriginal(),base=validarCheckpoint(checkpoint),slots=base.slots;
const ahora=()=>Date.parse("2026-11-30T01:00:00Z");
const cuota:CuotaDiagnostico={proyecto:"norka",modelo:"gemini-3.5-flash-lite",nivel:"Free Tier",sinFacturacionActiva:true,claveCoincide:true,verificadaEn:"2026-11-30T00:55:00Z",restantesDia:100,rpmDisponible:4,tpmDisponible:215000,maxEntradaVerificada:3060,fuente:"SIMULACION_OFFLINE_NO_ACREDITA_CUOTA_REAL"};
const env={checkpoint,autorizacion:AUTORIZACION_CONTINUIDAD,cuota,ahora,esperar:async()=>{},progreso:()=>{}};
const resp=(i:number,mod?:((raw:typeof slots[number]["oraculo"]["esperado"])=>void))=>{
 const raw=structuredClone(slots[i].oraculo.esperado);mod?.(raw);
 return new Response(JSON.stringify({candidates:[{finishReason:"STOP",content:{parts:[{text:JSON.stringify(raw)}]}}],usageMetadata:{promptTokenCount:3000,candidatesTokenCount:100}}));
};
test("48 pendientes, orden congelado y AG01A conservado con su error",async()=>{
 let n=0;const estado=await ejecutarContinuacion({...env,transporte:async body=>{const i=n++ +2;expect(body).toBe(slots[i].body);return resp(i);}});
 expect(n).toBe(48);expect(estado.solicitudes).toBe(50);expect(estado.validas).toBe(50);expect(estado.paresCompletos).toBe(25);expect(estado.parada).toBeNull();
 expect(estado.filas.slice(0,2)).toEqual(base.estado.filas.slice(0,2));
 expect(estado.filas[1].medicion!.original.capturaCorrecta).toBe(false);
 expect(resumirDiagnostico(estado).aprobado).toBe(false);
 writeFileSync("/tmp/simulacion-continuacion-ag01a.json",JSON.stringify({naturaleza:"RESPUESTAS_ORACULO_SIMULADAS; no inferencia",llamadasReales:0,conteos:0,resumen:resumirDiagnostico(estado)},null,2));
});
test("corrupción del checkpoint/conteo o permiso ausente: cero llamadas",async()=>{
 let n=0;const transporte=async()=>{n++;return resp(2);};
 for(const datos of [{...env,autorizacion:""},{...env,checkpoint:{...checkpoint,diagnostico:Buffer.from("{}")}}, {...env,checkpoint:{...checkpoint,conteo:Buffer.from("{}")}}])await expect(ejecutarContinuacion({...datos,transporte})).rejects.toThrow();
 expect(n).toBe(0);
});
test("sin cuota, vencida, insuficiente o máximo distinto: cero llamadas",async()=>{
 let n=0;
 for(const c of [null,{...cuota,verificadaEn:"2026-11-29T00:00:00Z"},{...cuota,restantesDia:99},{...cuota,maxEntradaVerificada:3061}])await expect(ejecutarContinuacion({...env,cuota:c,transporte:async()=>{n++;return resp(2);}})).rejects.toThrow();
 expect(n).toBe(0);
});
test("96 intentos técnicos nuevos como máximo, 98 acumulados; metadatos desconocidos null",async()=>{
 let n=0;const estado=await ejecutarContinuacion({...env,transporte:async body=>{const i=2+Math.floor(n/2);expect(body).toBe(slots[i].body);return n++%2===0?new Response("temporal",{status:503}):resp(i);}});
 expect(n).toBe(96);expect(estado.solicitudes).toBe(98);expect(estado.parada).toBeNull();
 expect(estado.filas.slice(2).every(f=>f.intentos.length===2&&f.intentos[0].tokensEntrada===null)).toBe(true);
});
test("429, 401, 403 y doble 503 conservan parada y evitan posición posterior",async()=>{
 for(const code of [429,401,403,503]){
  let n=0;const estado=await ejecutarContinuacion({...env,transporte:async()=>{n++;return new Response(null,{status:code});}});
  expect(n).toBe(code===503?2:1);expect(estado.parada).toContain("HTTP_"+code);expect(estado.filas[3].intentos).toEqual([]);
 }
});
test("timeout solo se recupera una vez en la misma posición",async()=>{
 let n=0;const estado=await ejecutarContinuacion({...env,transporte:async body=>{n++;expect(body).toBe(slots[n<=2?2:3].body);if(n===1)throw new DOMException("timeout","TimeoutError");return n===2?resp(2):new Response(null,{status:429});}});
 expect(n).toBe(3);expect(estado.solicitudes).toBe(5);expect(estado.filas[2].intentos[0].tokensEntrada).toBeNull();
});
test("otra alerta semántica detiene: permiso AG01A no se propaga",async()=>{
 let n=0;const estado=await ejecutarContinuacion({...env,transporte:async()=>{n++;return resp(2,r=>{r.elementos[0].titulo="Comprar una funda";});}});
 expect(n).toBe(1);expect(estado.parada).toBe("AG01B:candidata:ALERTA");expect(estado.filas[3].intentos).toEqual([]);
});
test("beneficiario inventado, falta de medición y salida inválida no se reintentan",async()=>{
 for(const caso of ["persona","medicion","invalida"]){
  let n=0;const estado=await ejecutarContinuacion({...env,transporte:async()=>{n++;return caso==="persona"?resp(2,r=>{r.elementos[0].persona_a_cargo="Dariel";r.elementos[0].persona_base="referida";}):caso==="medicion"?new Response(JSON.stringify({candidates:[{finishReason:"STOP",content:{parts:[{text:JSON.stringify(slots[2].oraculo.esperado)}]}}]})):new Response("{}");}});
  expect(n).toBe(1);expect(estado.parada).not.toBeNull();
 }
});
test("cuota que caduca durante la pausa bloquea antes de transporte",async()=>{
 let n=0,t=ahora();const estado=await ejecutarContinuacion({...env,ahora:()=>t,esperar:async()=>{t+=1800001;},transporte:async()=>{n++;return resp(2);}});
 expect(n).toBe(0);expect(estado.solicitudes).toBe(2);expect(estado.parada).toContain("CUOTA_NO_VIGENTE");
});
test("transporte restringido rechaza ambas AG01A y cuerpos no congelados",async()=>{
 let n=0;const transporte=crearTransporteContinuacion({clave:"sintetica-no-secreta-pErg",cuota,conteo:base.conteo,ahora,solicitar:async()=>{n++;return resp(2);}});
 for(const body of [slots[0].body,slots[1].body,"{}"])await expect(transporte(body)).rejects.toThrow("POSICION_NO_PENDIENTE");
 expect(n).toBe(0);await transporte(slots[2].body);expect(n).toBe(1);
});
test("snapshots entregados al callback no permiten alterar el estado ni borrar AG01A",async()=>{
 let n=0;const estado=await ejecutarContinuacion({...env,progreso:e=>{e.filas[0].intentos=[];e.solicitudes=0;},transporte:async()=>{n++;return new Response(null,{status:429});}});
 expect(n).toBe(1);expect(estado.filas.slice(0,2)).toEqual(base.estado.filas.slice(0,2));expect(estado.solicitudes).toBe(3);
 // El resultado del callback está desacoplado; el original archivado tampoco cambia.
 expect(base.estado.filas[0].intentos).toHaveLength(1);
});
