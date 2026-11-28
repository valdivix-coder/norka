import {test,expect} from "vitest";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {solicitudV783,instruccionesCapturaV783} from "../src/data/solicitud-v7-8-3";
import {solicitudV78} from "../src/data/gemini-sintetico-v7-8";
import {prepararDesarrollo77} from "./preparar-desarrollo-v7-7";
import {debeOmitirIAV3} from "../src/core/usecases/prefiltro-ia-v7-8-3";
const blob=(bytes:Buffer)=>createHash("sha1").update(Buffer.from("blob "+bytes.length+"\0")).update(bytes).digest("hex");
test("V7.8.3 candidate and sealed audit unchanged, base request exactly V7.8",()=>{
 const m=JSON.parse(readFileSync("docs/inteligencia/CONGELACION-V7.8.3.json","utf8")) as {estado:string;instruccionSha256:string;archivos:Record<string,string>};
 expect(m.estado).toBe("candidata_offline_no_integrada_sin_autorizacion_generativa");
 expect(Object.keys(m.archivos).length).toBeGreaterThan(20);
 for(const [p,sha] of Object.entries(m.archivos))expect(blob(readFileSync(p)),p).toBe(sha);
 expect(instruccionesCapturaV783.length).toBe(9864);
 expect(createHash("sha256").update(instruccionesCapturaV783).digest("hex")).toBe(m.instruccionSha256);
 const entradas=prepararDesarrollo77().entradas;
 const locales=entradas.filter(x=>x.local||debeOmitirIAV3(x.corpus.casos[0].texto).omitir);
 for(const x of entradas.filter(x=>!locales.includes(x))){
  const e=x.corpus.casos.map(y=>({id:y.id,texto:y.texto}));
  expect(solicitudV783(x.corpus,e)).toEqual(solicitudV78(x.corpus,e));
 }
 console.log("CONGELACION_V783_OK",Object.keys(m.archivos).length);
 console.log("PREFLIGHT_V783",JSON.stringify({total:entradas.length,elegibles:entradas.length-locales.length,locales:locales.map(x=>x.id),solicitudes:0}));
});
