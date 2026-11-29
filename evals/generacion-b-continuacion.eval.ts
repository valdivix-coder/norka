import {test,expect} from "vitest";
import {readFileSync,writeFileSync,renameSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {ejecutarContinuacion} from "./ejecutor-b-continuacion";
import {prepararCompacta,verificarCuota,MODELO,type Cuota} from "./preflight-b-compacta";
test("B compacta: una sola corrida autorizada y sintética",async()=>{
 const a=JSON.parse(readFileSync("evals/autorizacion-b-continuacion.json","utf8")) as {modo:string;autorizada:boolean;modelo:string;presupuestoAdicional:number;revisionEjecutor:string;cuota:Cuota};
 if(process.env.NORKA_B_CONTINUACION_AUTORIZADA!=="1"||process.env.GITHUB_RUN_ATTEMPT!=="1"||process.env.GITHUB_REF!=="refs/heads/desarrollo-b-continuacion")throw Error("B_NO_AUTORIZADA");
 expect(a).toMatchObject({modo:"desarrollo-B",autorizada:true,modelo:MODELO,presupuestoAdicional:0});
 expect(execFileSync("git",["rev-parse","HEAD^"],{encoding:"utf8"}).trim()).toBe(a.revisionEjecutor);
 const clave=process.env.GEMINI_API_KEY;
 if(!clave||!clave.endsWith("pErg"))throw Error("CLAVE_NO_COINCIDE");
 const bytes=readFileSync("/tmp/medicion-compacta/count-tokens-compacta.json");
 const p=prepararCompacta(bytes),lim=verificarCuota(a.cuota,Date.now(),p.maxTokens);
 expect(lim.maxSolicitudes).toBe(104);expect(lim.pausaMs).toBeGreaterThanOrEqual(15000);
 const archivo=readFileSync("/tmp/b-anterior/salida-b-compacta.json");
 const cuerpos=new Set(p.entradas.slice(4).flatMap(x=>x.cuerpo?[x.cuerpo]:[]));
 let anterior="",llamadas=0;
 const transporte:typeof fetch=async(url,init)=>{
  if(String(url)!=="https://generativelanguage.googleapis.com/v1beta/models/"+MODELO+":generateContent"||init?.method!=="POST"||typeof init.body!=="string"||!cuerpos.has(init.body)||llamadas>=Math.min(99,lim.maxSolicitudes))throw Error("TRANSPORTE_NO_AUTORIZADO");
  llamadas++;return fetch(url,init);
 };
 const salida=await ejecutarContinuacion({archivo,bytes,cuota:a.cuota,clave,transporte,ahora:Date.now,esperar:ms=>new Promise(r=>setTimeout(r,ms)),progreso:x=>{
  writeFileSync("/tmp/salida-b-continuacion.tmp",JSON.stringify({modo:a.modo,modelo:MODELO,revision:process.env.GITHUB_SHA,limites:lim,...x},null,2));renameSync("/tmp/salida-b-continuacion.tmp","/tmp/salida-b-continuacion.json");
  const msg=JSON.stringify({solicitudes:x.solicitudes,validas:x.validas,fallidas:x.fallidas,parada:x.parada});
  if(msg!==anterior){console.log("PROGRESO_B_CONTINUACION",msg);anterior=msg;}
 }});
 const validas=salida.filas.flatMap(f=>f.estado==="valida"&&f.datos?[f.datos]:[]);
 const versiones=Object.fromEntries(["bruta","v76","v77","v78","v781","v782","v783","fin"].map(k=>{
  const xs=validas.map(v=>v.versiones[k as keyof typeof v.versiones]);
  return [k,{n:xs.length,estricta:xs.filter(x=>x.estricta).length,principal:xs.filter(x=>x.principal).length,correctas:xs.reduce((n,x)=>n+x.acciones.correctas,0),esperadas:xs.reduce((n,x)=>n+x.acciones.esperadas,0),entregadas:xs.reduce((n,x)=>n+x.acciones.entregadas,0),listas:xs.reduce((n,x)=>n+x.listas,0),preselecciones:xs.reduce((n,x)=>n+x.preseleccion.length,0),preErrores:xs.reduce((n,x)=>n+x.preErrores.length,0),alertasSemanticas:xs.reduce((n,x)=>n+x.alertasSemanticas.length,0),prohibidos:xs.reduce((n,x)=>n+x.prohibidos.length,0)}];
 }));
 const intentos=salida.filas.flatMap(f=>f.intentos),lat=intentos.filter(i=>i.resultado==="valida").map(i=>i.ms).sort((a,b)=>a-b);
 const resumen={solicitudes:salida.solicitudes,solicitudesNuevas:salida.solicitudes-5,validasNuevas:salida.validas-4,validas:salida.validas,locales:salida.locales,fallidas:salida.fallidas,noEjecutadas:salida.noEjecutadas,parada:salida.parada,versiones,alertas:salida.filas.flatMap(f=>(f.datos?.alertas??[]).map(a=>f.id+":"+a)),tokens:{entrada:intentos.reduce((n,x)=>n+(x.tokensEntrada??0),0),salida:intentos.reduce((n,x)=>n+(x.tokensSalida??0),0),razonamiento:intentos.reduce((n,x)=>n+(x.tokensRazonamiento??0),0),sinMedicion:intentos.filter(x=>x.tokensEntrada===undefined||x.tokensSalida===undefined).length,fallos503SinMedicion:intentos.filter(x=>x.http===503&&(x.tokensEntrada===undefined||x.tokensSalida===undefined)).length,exitosSinMedicion:intentos.filter(x=>x.resultado==='valida'&&(x.tokensEntrada===undefined||x.tokensSalida===undefined)).length,controlCountTokens:salida.filas.filter(f=>f.estado==="valida").reduce((n,f)=>n+(f.controlTokens??0),0)},medianaMs:lat.length?(lat[Math.floor((lat.length-1)/2)]+lat[Math.floor(lat.length/2)])/2:null,p95Ms:lat.length?lat[Math.ceil(lat.length*.95)-1]:null};
 writeFileSync("/tmp/resumen-b-continuacion.json",JSON.stringify(resumen,null,2));console.log("RESUMEN_B_CONTINUACION",JSON.stringify(resumen));
 expect(salida.parada).toBeNull();expect(salida.validas).toBe(52);
},3900000);
