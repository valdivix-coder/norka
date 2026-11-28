import {test,expect} from "vitest";
import {readFileSync,writeFileSync} from "node:fs";
import {prepararCompacta,verificarCuota,MODELO} from "./preflight-b-compacta";
import {ejecutarBCompacta} from "./ejecutor-b-compacta";
import {replayCompacta} from "./replay-b-compacta";
import {contratoInternoV71} from "../src/core/contracts/interpretacion-interna-v7-1";
const bytes=readFileSync("/tmp/medicion-compacta/count-tokens-compacta.json");
const p=prepararCompacta(bytes);
const ahora=Date.parse("2026-11-28T22:00:00Z");
const cuota={modelo:MODELO,nivel:"Free Tier" as const,proyectoCoincideConClave:true as const,sinFacturacionActiva:true as const,verificadaEn:"2026-11-28T21:59:00Z",restantesDia:104,rpmDisponible:20,tpmEntradaDisponible:100000};
test("52 cuerpos exactos medidos; dos locales; cero proveedor",()=>{
 expect(p.entradas.filter(x=>x.cuerpo).length).toBe(52);
 expect(p.entradas.filter(x=>!x.cuerpo).map(x=>x.id)).toEqual(["N06","N07"]);
 expect(p.maxTokens).toBe(3074);
 writeFileSync("/tmp/preflight-b-compacta.json",JSON.stringify({verificadas:52,locales:["N06","N07"],maxTokens:p.maxTokens,huella:p.hashConteo,solicitudesProveedor:0,estado:"cuota_real_no_verificada"},null,2));
 console.log("PREFLIGHT_B_COMPACTA_OK",52);
});
test("rechaza artefacto alterado",()=>expect(()=>prepararCompacta(Buffer.concat([bytes,Buffer.from(" ") ]))).toThrow("HUELLA_CONTEO_INVALIDA"));
test("cuota desconocida, caducada o insuficiente bloquea",()=>{
 for(const q of [null,{...cuota,restantesDia:51},{...cuota,verificadaEn:"2026-11-28T20:00:00Z"},{...cuota,tpmEntradaDisponible:3073}])expect(()=>verificarCuota(q,ahora,p.maxTokens)).toThrow();
 expect(verificarCuota({...cuota,restantesDia:52},ahora,p.maxTokens).maxSolicitudes).toBe(52);
 expect(verificarCuota(cuota,ahora,p.maxTokens).pausaMs).toBeGreaterThanOrEqual(4500);
});
test("replay de B77 archivada, incluida la detención por F14, sin nuevas llamadas",()=>{
 const b=JSON.parse(readFileSync("/tmp/replay-b77/salida-b-v7-7.json","utf8"));
 const filas=b.filas.filter((x:{estado:string})=>x.estado==="valida").map((x:{id:string;datos:{interna:unknown}})=>{
  const entrada=p.entradas.find(y=>y.id===x.id)!;
  const r=replayCompacta(entrada,contratoInternoV71.parse(x.datos.interna));
  return {id:x.id,...r};
 });
 expect(filas.length).toBe(14);
 const f14=filas.find((x:{id:string})=>x.id==="F14");
 expect(f14?.alertas.some((x:string)=>x.startsWith("bruta:")&&x.includes("persona_no_mencionada"))).toBe(true);
 writeFileSync("/tmp/replay-b-compacta-archivado.json",JSON.stringify({tipo:"replay B77 previo; no es generación compacta",solicitudes:0,filas},null,2));
 console.log("REPLAY_B77_ARCHIVADO",JSON.stringify({filas:filas.length,alertasF14:f14?.alertas}));
});

const nota={descartes:[],elementos:[{tipo:"nota",titulo:"Captura por revisar",persona_base:"ninguna",persona_a_cargo:null,ambito:null,tiempo:[],alcance:"ninguno",plazo_fecha:null,plazo_hora:null,recurrencia:null,dirigida_a:null,confianza:"baja",motivo_nota:"sin_accion"}]};
const env={bytes,clave:"SOLO-MOCK",ahora:()=>ahora,esperar:async()=>{},progreso:()=>{}};
const respuesta=(obj:unknown=nota,finishReason="STOP",tokens=true)=>new Response(JSON.stringify({candidates:[{finishReason,content:{parts:[{text:JSON.stringify(obj)}]}}],...(tokens?{usageMetadata:{promptTokenCount:3000,candidatesTokenCount:100,thoughtsTokenCount:0}}:{})}),{status:200});
test("cuota no verificada: cero llamadas al transporte",async()=>{
 let llamadas=0;const transporte:typeof fetch=async()=>{llamadas++;return respuesta();};
 await expect(ejecutarBCompacta({...env,cuota:null,transporte})).rejects.toThrow("CUOTA_GRATUITA_NO_VERIFICADA");
 expect(llamadas).toBe(0);
});
test("simulación de 52 solicitudes exactas, no mide calidad generativa",async()=>{
 const vistos:string[]=[];const transporte:typeof fetch=async(u,init)=>{expect(String(u)).toMatch(/:generateContent$/);expect(init?.body).toBe(p.entradas.filter(x=>x.cuerpo)[vistos.length].cuerpo);vistos.push(String(init?.body));return respuesta();};
 const s=await ejecutarBCompacta({...env,cuota,transporte});
 expect(s.parada).toBeNull();expect(s.validas).toBe(52);expect(vistos.length).toBe(52);
 expect(s.filas.find(x=>x.estado==="valida")?.datos?.versiones.v783).toBeDefined();
});
test("429, 403, finish reason y ausencia de medición detienen sin reintento",async()=>{
 for(const [resp,causa] of [[()=>new Response(null,{status:429}),"HTTP 429"],[()=>new Response(null,{status:403}),"HTTP 403"],[()=>respuesta(nota,"MAX_TOKENS"),"finish_reason"],[()=>respuesta(nota,"STOP",false),"medicion_incompleta"]] as const){
  let n=0;const transporte:typeof fetch=async()=>{n++;return resp();};
  const s=await ejecutarBCompacta({...env,cuota,transporte});expect(s.parada).toBe("F01:"+causa);expect(n).toBe(1);
 }
});
test("solo 503 permite un segundo intento, y luego se detiene ante otro 503",async()=>{
 let n=0;const transporte:typeof fetch=async()=>{n++;return new Response(null,{status:503});};
 const s=await ejecutarBCompacta({...env,cuota,transporte});expect(n).toBe(2);expect(s.parada).toBe("F01:HTTP 503");
});
test("invención bruta detiene y conserva el cuerpo antes de cualquier nueva solicitud",async()=>{
 const inventada=contratoInternoV71.parse({descartes:[],elementos:[{...nota.elementos[0],tipo:"tarea",titulo:"Comprar algo",persona_base:"nombrada",persona_a_cargo:"NO_EXISTE_EN_CATALOGO",motivo_nota:null,confianza:"alta"}]});
 let n=0;const transporte:typeof fetch=async()=>{n++;return respuesta(inventada);};
 const s=await ejecutarBCompacta({...env,cuota,transporte});expect(s.parada).toBe("F01:alerta_candidata");expect(n).toBe(1);expect(s.filas[0].intentos[0].textoBruto).toContain("NO_EXISTE_EN_CATALOGO");expect(s.filas[0].datos?.alertas).toContain("bruta:0:persona_no_mencionada");
});
