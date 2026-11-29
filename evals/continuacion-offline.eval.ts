import {test,expect} from "vitest";
import {readFileSync,writeFileSync} from "node:fs";
import {ejecutarContinuacion,leerArchivo} from "./ejecutor-b-continuacion";
import {prepararCompacta,MODELO} from "./preflight-b-compacta";
import {pagoPorClausula} from "../src/core/usecases/validar-interpretacion-v7-8-3-finanzas";
const bytes=readFileSync("/tmp/medicion-compacta/count-tokens-compacta.json"),archivo=readFileSync("/tmp/b-anterior/salida-b-compacta.json"),p=prepararCompacta(bytes);
const ahora=()=>Date.parse("2026-11-29T10:15:00Z");
const cuota={modelo:MODELO,nivel:"Free Tier" as const,proyectoCoincideConClave:true as const,sinFacturacionActiva:true as const,verificadaEn:"2026-11-29T10:01:00Z",restantesDia:242,rpmDisponible:4,tpmEntradaDisponible:20000};
const env={bytes,archivo,clave:"SOLO-MOCK",ahora,esperar:async()=>{},progreso:()=>{},cuota};
const nota={descartes:[],elementos:[{tipo:"nota",titulo:"Captura por revisar",persona_base:"ninguna",persona_a_cargo:null,ambito:null,tiempo:[],alcance:"ninguno",plazo_fecha:null,plazo_hora:null,recurrencia:null,dirigida_a:null,confianza:"baja",motivo_nota:"sin_accion"}]};
const respuesta=(tokens=true)=>new Response(JSON.stringify({candidates:[{finishReason:"STOP",content:{parts:[{text:JSON.stringify(nota)}]}}],...(tokens?{usageMetadata:{promptTokenCount:3000,candidatesTokenCount:100,thoughtsTokenCount:0}}:{})}),{status:200});
test("archivo original íntegro y F03 corregido sin regenerar ni alterar V783",()=>{
 const filas=leerArchivo(archivo,p);
 expect(filas[2].datos?.versiones.v783.estricta).toBe(false);
 expect(filas[2].datos?.versiones.fin.estricta).toBe(true);
 expect(filas[2].datos?.versiones.fin.salida.elementos[1]).toMatchObject({ambito:"Pagos y finanzas",confianza:"baja"});
 expect(filas.slice(0,4).every(f=>f.datos?.versiones.fin.estricta)).toBe(true);
 expect(filas[3].intentos[0].tokensEntrada).toBeUndefined();
 writeFileSync("/tmp/continuacion-replay-cuatro.json",JSON.stringify(filas.slice(0,4),null,2));
});
test.each([["Retirar certificados y después pagar la patente del auto","Pagar la patente del auto",true],["Buscar el permiso y luego pagar el arancel","Pagar el arancel",true],["Pagar la cuota del club","Pagar la cuota del club",true],["Renovar la patente del auto","Renovar la patente del auto",false],["Consultar cuánto cuesta pagar la patente","Pagar la patente",false],["No pagar la patente","Pagar la patente",false],["Si hay plata, pagar la patente","Pagar la patente",false],["Ya pagué la patente","Pagar la patente",false],["Pagar la luz y pagar el agua","Pagar la patente",false],["Pagar la patente y pagar la patente","Pagar la patente",false]] as const)("contraste financiero %s",(texto,titulo,esperado)=>expect(pagoPorClausula({titulo,tipo:"tarea",persona_a_cargo:"El hogar",ambito:"Trámites",dirigida_a:null},texto,[])).toBe(esperado));
test("exactamente 48 cuerpos, nunca las cuatro archivadas ni dos locales; 53 intentos acumulados",async()=>{
 const pendientes=p.entradas.filter((x,i)=>i>=4&&x.cuerpo);
 let n=0;const transporte:typeof fetch=async(_u,init)=>{expect(init?.body).toBe(pendientes[n++].cuerpo);return respuesta();};
 const s=await ejecutarContinuacion({...env,transporte});expect(n).toBe(48);expect(s.validas).toBe(52);expect(s.solicitudes).toBe(53);expect(s.parada).toBeNull();
});
test("503 recuperado conserva incertidumbre y continúa; 429 posterior detiene",async()=>{
 let n=0;const transporte:typeof fetch=async()=>{n++;return n===1?new Response("temporal",{status:503}):n===2?respuesta():new Response(null,{status:429});};
 const s=await ejecutarContinuacion({...env,transporte});expect(n).toBe(3);expect(s.validas).toBe(5);expect(s.parada).toBe("F06:HTTP 429");expect(s.filas[4].intentos[0].tokensEntrada).toBeUndefined();expect(s.filas[4].intentos[0].textoBruto).toBe("temporal");
});
test("dos 503 detienen, respuesta 200 sin tokens detiene, cuota o archivo inválidos no contactan",async()=>{
 let n=0;let transporte:typeof fetch=async()=>{n++;return new Response(null,{status:503});};
 let s=await ejecutarContinuacion({...env,transporte});expect(n).toBe(2);expect(s.parada).toBe("F05:HTTP 503");
 n=0;transporte=async()=>{n++;return respuesta(false);};s=await ejecutarContinuacion({...env,transporte});expect(n).toBe(1);expect(s.parada).toBe("F05:medicion_incompleta");
 n=0;await expect(ejecutarContinuacion({...env,cuota:null,transporte})).rejects.toThrow();await expect(ejecutarContinuacion({...env,archivo:Buffer.from("alterado"),transporte})).rejects.toThrow();expect(n).toBe(0);
});
