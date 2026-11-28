import {test,expect} from "vitest";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {instruccionesCapturaV782,solicitudV782} from "../src/data/solicitud-v7-8-2";
import {solicitudV78} from "../src/data/gemini-sintetico-v7-8";
import {prepararDesarrollo77} from "./preparar-desarrollo-v7-7";
import {debeOmitirIAV2} from "../src/core/usecases/prefiltro-ia-v7-8-2";
const shaBlob=(bytes:Buffer)=>createHash("sha1").update(Buffer.from("blob "+bytes.length+"\0")).update(bytes).digest("hex");
test("V7.8.2 frozen offline snapshot and previous audit bytes preserved",()=>{
 const m=JSON.parse(readFileSync("docs/inteligencia/CONGELACION-V7.8.2.json","utf8")) as {estado:string;instruccionSha256:string;archivos:Record<string,string>};
 expect(m.estado).toBe("instantanea_offline_sin_autorizacion_proveedor");
 expect(Object.keys(m.archivos).length).toBeGreaterThanOrEqual(20);
 for(const [ruta,sha] of Object.entries(m.archivos))expect(shaBlob(readFileSync(ruta)),ruta).toBe(sha);
 expect(instruccionesCapturaV782.length).toBe(9864);
 expect(createHash("sha256").update(instruccionesCapturaV782).digest("hex")).toBe(m.instruccionSha256);
 const entradas=prepararDesarrollo77().entradas;
 const preflight=entradas.map(x=>({id:x.id,localAnterior:x.local,localV2:x.capa==="prefiltro"||debeOmitirIAV2(x.corpus.casos[0].texto).omitir,motivo:debeOmitirIAV2(x.corpus.casos[0].texto).motivo}));
 // Construct only eligible requests in memory. No transport is ever created.
 for(const x of entradas.filter((_,i)=>!preflight[i].localV2)){
  const e=x.corpus.casos.map(y=>({id:y.id,texto:y.texto}));
  expect(solicitudV782(x.corpus,e)).toEqual(solicitudV78(x.corpus,e));
 }
 console.log("CONGELACION_V782_OK",Object.keys(m.archivos).length);
 console.log("PREFLIGHT_D40",JSON.stringify({total:preflight.length,enviables:preflight.filter(x=>!x.localV2).length,locales:preflight.filter(x=>x.localV2).map(x=>x.id),cambios:preflight.filter(x=>x.localV2!==x.localAnterior),solicitudes:0}));
});
