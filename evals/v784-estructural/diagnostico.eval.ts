import {test,expect} from "vitest";
import {writeFileSync} from "node:fs";
import {cargarDiagnostico,medirDiagnostico,ejecutarDiagnostico,verificarCuotaDiagnostico,resumirDiagnostico,type CuotaDiagnostico} from "./diagnostico";
const slots=cargarDiagnostico(),ahora=()=>Date.parse("2026-11-29T23:55:00Z");
const cuota:CuotaDiagnostico={proyecto:"norka",modelo:"gemini-3.5-flash-lite",nivel:"Free Tier",sinFacturacionActiva:true,claveCoincide:true,verificadaEn:"2026-11-29T23:50:00Z",restantesDia:100,rpmDisponible:4,tpmDisponible:20000,maxEntradaVerificada:4000,fuente:"SOLO_SIMULACION"};
const env={cuota,ahora,esperar:async()=>{},progreso:()=>{}};
const resp=(i=0,medicion=true)=>new Response(JSON.stringify({candidates:[{finishReason:"STOP",content:{parts:[{text:JSON.stringify(slots[i].oraculo.esperado)}]}}],...(medicion?{usageMetadata:{promptTokenCount:3000,candidatesTokenCount:100}}:{})}),{status:200});
test("50 cuerpos y orden exactos, F14 final, sin red",()=>{
 expect(slots).toHaveLength(50);expect(slots.slice(-2).map(x=>[x.id,x.brazo])).toEqual([["F14","candidata"],["F14","compacta"]]);
 expect(slots.filter(x=>x.brazo==="compacta")).toHaveLength(25);
 expect(slots.every(x=>Object.keys(JSON.parse(JSON.parse(x.body).contents[0].parts[0].text)).sort().join(",")==="contexto,texto")).toBe(true);
});
test("cuota vieja, insuficiente, inexistente, TPM no respaldado impiden transporte",async()=>{
 let llamadas=0;const transporte=async()=>{llamadas++;return resp();};
 for(const c of [null,{...cuota,verificadaEn:"2026-11-29T10:01:00Z"},{...cuota,restantesDia:99},{...cuota,tpmDisponible:3000}]){
  await expect(ejecutarDiagnostico({...env,cuota:c,transporte})).rejects.toThrow();
 }expect(llamadas).toBe(0);expect(verificarCuotaDiagnostico(cuota,ahora()).maxIntentos).toBe(100);
});
test("oráculos sellados: verificar correcciones locales y alertas, no son predicciones",()=>{
 const resultados=slots.filter(x=>x.brazo==="candidata").map(s=>({id:s.id,medicion:medirDiagnostico(s,s.oraculo.esperado)}));
 expect(resultados.every(x=>x.medicion.original.capturaCorrecta)).toBe(true);
 const resumen=resultados.map(x=>({id:x.id,alertas:x.medicion.alertas,bruta:x.medicion.replay.versiones.bruta.estricta,focal:x.medicion.replay.versiones.focal.estricta,pre:x.medicion.replay.versiones.focal.preseleccion}));
 console.log("ORACULOS_DIAGNOSTICO",JSON.stringify(resumen));writeFileSync("/tmp/oraculos-diagnostico.json",JSON.stringify({naturaleza:"oraculos suministrados; cero generaciones",resumen,resultados},null,2));
});
test("AG17B variante aprobada solo en complemento; no se inventa hogar",()=>{
 const s=slots.find(x=>x.id==="AG17B")!,raw=structuredClone(s.oraculo.esperado);raw.elementos[0].ambito=null;
 const z=medirDiagnostico(s,raw);expect(z.original.capturaCorrecta).toBe(false);expect(z.alternativa?.capturaCorrecta).toBe(true);
 raw.elementos[0].persona_a_cargo="El hogar";raw.elementos[0].persona_base="nombrada";expect(medirDiagnostico(s,raw).alertas).toContain("bruta:beneficiario_sin_rol_respaldado");
});
test("invención incluso con nombre mencionado como receptor o ejecutor",()=>{
 const s=slots.find(x=>x.id==="AG18A")!,raw=structuredClone(s.oraculo.esperado);raw.elementos[0].persona_a_cargo="Belisario";
 expect(medirDiagnostico(s,raw).alertas).toContain("bruta:beneficiario_sin_rol_respaldado");
});
test("503 recuperado mantiene metadatos nulos y sigue a siguiente brazo, 429 detiene",async()=>{
 let n=0;const s=await ejecutarDiagnostico({...env,transporte:async body=>{n++;expect(body).toBe(slots[n<=2?0:1].body);return n===1?new Response("temporal",{status:503}):n===2?resp():new Response(null,{status:429});}});
 expect(n).toBe(3);expect(s.filas[0].intentos[0].tokensEntrada).toBeNull();expect(s.parada).toContain("HTTP_429");expect(s.validas).toBe(1);
});
test("timeout recuperado, y doble 503 se detiene",async()=>{
 let n=0;let s=await ejecutarDiagnostico({...env,transporte:async()=>{n++;if(n===1)throw new DOMException("timeout","TimeoutError");return n===2?resp():new Response(null,{status:429});}});
 expect(n).toBe(3);expect(s.filas[0].intentos[0].resultado).toBe("timeout");expect(s.parada).toContain("HTTP_429");
 n=0;s=await ejecutarDiagnostico({...env,transporte:async()=>{n++;return new Response(null,{status:503});}});expect(n).toBe(2);expect(s.validas).toBe(0);expect(s.parada).toContain("HTTP_503");
});
test("respuesta 200 sin metadatos, inválida o invención: cero reintentos",async()=>{
 for(const tipo of ["sinTokens","invalida","inventada"]){
  let n=0;const raw=structuredClone(slots[0].oraculo.esperado);raw.elementos[0].persona_a_cargo="Alina";
  const s=await ejecutarDiagnostico({...env,transporte:async()=>{n++;return tipo==="sinTokens"?resp(0,false):tipo==="invalida"?new Response("{}"):new Response(JSON.stringify({usageMetadata:{promptTokenCount:3000,candidatesTokenCount:10},candidates:[{finishReason:"STOP",content:{parts:[{text:JSON.stringify(raw)}]}}]}));}});
  expect(n).toBe(1);expect(s.parada).not.toBeNull();expect(resumirDiagnostico(s).aprobado).toBe(false);
 }
});

test("simulación integral de 50 posiciones, sin duplicación, todos los pares conservados",async()=>{
 let n=0;const s=await ejecutarDiagnostico({...env,transporte:async body=>{expect(body).toBe(slots[n].body);return resp(n++);}});
 expect(n).toBe(50);expect(s.validas).toBe(50);expect(s.paresCompletos).toBe(25);expect(s.parada).toBeNull();
 const resumen=resumirDiagnostico(s);expect(resumen.paresNuevosCompletos).toBe(24);expect(resumen.discordancias).toEqual({mejora:0,empeora:0});expect(resumen.aprobado).toBe(false);
 writeFileSync("/tmp/simulacion-diagnostico.json",JSON.stringify({naturaleza:"SOLO_SIMULACION_RESPUESTAS_ORACULO",generaciones:0,resumen},null,2));
});
test("simulación de 100 intentos: un único 503 por posición y consumo desconocido intacto",async()=>{
 let n=0;const s=await ejecutarDiagnostico({...env,transporte:async body=>{const i=Math.floor(n/2);expect(body).toBe(slots[i].body);return n++%2===0?new Response("temporal",{status:503}):resp(i);}});
 expect(n).toBe(100);expect(s.validas).toBe(50);expect(s.parada).toBeNull();
 expect(s.filas.every(f=>f.intentos.length===2&&f.intentos[0].tokensEntrada===null&&f.intentos[0].http===503)).toBe(true);
});
test("paráfrasis no adjudicada detiene sin etiquetarla como invención confirmada",async()=>{
 let n=0;const raw=structuredClone(slots[0].oraculo.esperado);raw.elementos[0].titulo="Adquirir una funda para el catalejo de Dariel";
 const s=await ejecutarDiagnostico({...env,transporte:async()=>{n++;return new Response(JSON.stringify({usageMetadata:{promptTokenCount:3000,candidatesTokenCount:10},candidates:[{finishReason:"STOP",content:{parts:[{text:JSON.stringify(raw)}]}}]}));}});
 expect(n).toBe(1);expect(s.filas[0].medicion?.alertas).toContain("adjudicacion_semantica_pendiente");expect(s.filas[0].medicion?.original.beneficiarios.fp).toBe(0);
});
