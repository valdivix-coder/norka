// Solo el workflow de activación sellado puede ejecutar este archivo.
import {test,expect} from "vitest";
import {readFileSync,writeFileSync,renameSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {AUTORIZACION_CONTINUIDAD,leerCheckpointOriginal,validarCheckpoint,crearTransporteContinuacion,ejecutarContinuacion} from "./continuacion-ag01a";
import {resumirDiagnostico,verificarCuotaDiagnostico,type CuotaDiagnostico} from "./diagnostico";
const git=(...args:string[])=>execFileSync("git",args,{encoding:"utf8"}).trim();
const destino="/tmp/continuacion-ag01a-real.json";
const guardar=(x:unknown)=>{writeFileSync(destino+".tmp",JSON.stringify(x,null,2)+"\n");renameSync(destino+".tmp",destino);};
test("continuación real exclusiva AG01A-CONT-01, sin repetir conteos o respuestas",async()=>{
 const m=JSON.parse(readFileSync("evals/v784-estructural/autorizacion-continuacion-ag01a.json","utf8")) as {parent:string;autorizacion:string;blobs:Record<string,string>;cuota:CuotaDiagnostico|null;maxConteos:number;maxAcumulado:number;posiciones:number};
 if(process.env.GITHUB_REF!=="refs/heads/continuacion-ag01a-v784"||process.env.GITHUB_RUN_ATTEMPT!=="1"||process.env.NORKA_CONT_AUTH!==AUTORIZACION_CONTINUIDAD||m.autorizacion!==AUTORIZACION_CONTINUIDAD||git("rev-parse","HEAD^")!==m.parent||m.maxConteos!==0||m.maxAcumulado!==100||m.posiciones!==48)throw Error("AUTORIZACION_NO_VALIDA");
 for(const [p,h] of Object.entries(m.blobs))if(git("hash-object",p)!==h)throw Error("HUELLA_ALTERADA:"+p);
 const checkpoint=leerCheckpointOriginal(),base=validarCheckpoint(checkpoint);
 const registro={revision:git("rev-parse","HEAD"),autorizacion:AUTORIZACION_CONTINUIDAD,paradaOriginal:base.estado.parada,dictamenAG01A:"error_confirmado_omision_referente; conservar",presupuestoAdicional:0,conteosNuevos:0,cuota:m.cuota};
 try{
  verificarCuotaDiagnostico(m.cuota,Date.now());
  if(m.cuota!.maxEntradaVerificada!==base.max)throw Error("MAXIMO_ENTRADA_NO_COINCIDE");
 }catch{
  guardar({...registro,estado:base.estado,situacion:"BLOQUEADO_CUOTA_NO_VIGENTE",generacionesNuevas:0});
  throw Error("CUOTA_GRATUITA_VIGENTE_NO_ACREDITADA");
 }
 const clave=process.env.GEMINI_API_KEY;
 if(!clave)throw Error("CLAVE_NO_DISPONIBLE");
 const transporte=crearTransporteContinuacion({clave,cuota:m.cuota!,conteo:base.conteo,ahora:Date.now,solicitar:fetch});
 const estado=await ejecutarContinuacion({checkpoint,autorizacion:m.autorizacion,cuota:m.cuota,ahora:Date.now,esperar:ms=>new Promise<void>(r=>setTimeout(r,ms)),transporte,progreso:e=>{
  const resumen=resumirDiagnostico(e);
  // El cero del sumador histórico no equivale a razonamiento medido. Se reporta aparte.
  const razonamiento=Object.fromEntries((["compacta","candidata"] as const).map(b=>{
   const a=e.filas.filter(f=>f.brazo===b).flatMap(f=>f.intentos),medidos=a.filter(x=>x.tokensRazonamiento!==null);
   return [b,{tokensMedidos:medidos.length?medidos.reduce((s,x)=>s+x.tokensRazonamiento!,0):null,intentosSinDesglose:a.length-medidos.length}];
  }));
  guardar({...registro,estado:e,resumen,razonamiento,AG01AConservado:JSON.stringify(e.filas.slice(0,2))===JSON.stringify(base.estado.filas.slice(0,2)),generacionesNuevas:e.solicitudes-2});
  console.log("CONTINUIDAD_AG01A",JSON.stringify({acumuladas:e.solicitudes,nuevas:e.solicitudes-2,validas:e.validas,pares:e.paresCompletos,parada:e.parada}));
 }});
 expect(estado.filas.slice(0,2)).toEqual(base.estado.filas.slice(0,2));
 expect(estado.parada).toBeNull();expect(estado.validas).toBe(50);
},2700000);
