import {test,expect} from "vitest";
import {cargarDiagnostico,type CuotaDiagnostico} from "./diagnostico";
import {crearTransporteDiagnostico,validarConteoDiagnostico,type ConteoDiagnostico} from "./transporte-diagnostico";
const slots=cargarDiagnostico(),ahora=()=>Date.parse("2026-11-29T23:55:00Z");
const cuota:CuotaDiagnostico={proyecto:"norka",modelo:"gemini-3.5-flash-lite",nivel:"Free Tier",sinFacturacionActiva:true,claveCoincide:true,verificadaEn:"2026-11-29T23:50:00Z",restantesDia:100,rpmDisponible:4,tpmDisponible:100000,maxEntradaVerificada:3200,fuente:"SIMULACION"};
const conteo:ConteoDiagnostico={modelo:cuota.modelo,endpoint:"countTokens",filas:slots.map(s=>({id:s.id,brazo:s.brazo,sha256:s.sha256,tokens:3200}))};
test("conteo exacto por cuerpo; falta, duplicado o huella distinta bloquean",()=>{
 expect(validarConteoDiagnostico(conteo)).toBe(3200);
 for(const filas of [conteo.filas.slice(1),[conteo.filas[1],...conteo.filas.slice(1)],conteo.filas.map((x,i)=>i?x:{...x,sha256:"otra"})])expect(()=>validarConteoDiagnostico({...conteo,filas})).toThrow();
});
test("transporte solo URL y payload congelados, sin red real ni redirecciones",async()=>{
 let llamadas=0;const solicitar:typeof fetch=async(url,init)=>{llamadas++;expect(url).toBe("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent");expect(init?.body).toBe(slots[0].body);expect(init?.redirect).toBe("error");expect(init?.signal).toBeDefined();return new Response("simulado",{status:503});};
 const t=crearTransporteDiagnostico({clave:"solo-simulacion-pErg",cuota,conteo,ahora,solicitar});
 await expect(t("{}")).rejects.toThrow("CUERPO_NO_AUTORIZADO");expect(llamadas).toBe(0);
 for(let i=0;i<100;i++)expect((await t(slots[0].body)).status).toBe(503);
 await expect(t(slots[0].body)).rejects.toThrow("LIMITE_INTENTOS");expect(llamadas).toBe(100);
});
test("no se transmite sin clave correcta, cuota actual, conteo o margen TPM",()=>{
 const solicitar:typeof fetch=async()=>{throw Error("NO_DEBE_LLAMAR");};
 const base={clave:"solo-simulacion-pErg",cuota,conteo,ahora,solicitar};
 for(const x of [{...base,clave:"otra"},{...base,cuota:{...cuota,maxEntradaVerificada:3199}},{...base,cuota:{...cuota,tpmDisponible:20000}},{...base,cuota:{...cuota,verificadaEn:"2026-11-29T08:00:00Z"}},{...base,conteo:{...conteo,filas:[]}}])expect(()=>crearTransporteDiagnostico(x)).toThrow();
});
