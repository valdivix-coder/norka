import {test,expect} from "vitest";
import {readFileSync,writeFileSync} from "node:fs";
import {prepararCompacta,verificarCuota,MODELO} from "./preflight-b-compacta";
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
