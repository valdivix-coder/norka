// Compatibilidad de votos normalizados con el esquema Zod CONGELADO de metricas-d2.ts.
// No consolida: usa registros sintéticos (brazos y pares ficticios), un paquete ficticio y nunca la clave.
// Solo afirma que medirD2 no rechaza la entrada; no lee ni imprime métricas.
// Se omite si no se entregan D2_VOTOS_A y D2_VOTOS_B (los votos no se versionan en Git).
import {test,expect} from "vitest";
import {readFileSync} from "node:fs";
import {medirD2,type RegistroD2} from "../r3-3-offline/metricas-d2";
import {hashR2} from "../referentes-r2/preparar-r2";
const A=process.env.D2_VOTOS_A,B=process.env.D2_VOTOS_B;
test.skipIf(!A||!B)("votos normalizados pasan el esquema congelado (sin consolidar)",()=>{
 const paquete=Buffer.from("paquete ficticio de compatibilidad, no D2");
 const leer=(p:string)=>{const x=JSON.parse(readFileSync(p,"utf8"));x.paqueteSha256=hashR2(paquete);return x;};
 const a=leer(A!),b=leer(B!);
 const rs:RegistroD2[]=a.votos.map((v:{codigo:string;correctasOriginal:unknown[];acciones:{titulo:string}[]},i:number)=>({codigo:v.codigo,par:"F-"+Math.floor(i/2),brazo:i%2?"r2b":"estructural",originales:v.correctasOriginal.length,finales:v.acciones.length,preAntes:[],preDespues:[],origen:v.acciones.map((_,k)=>[k]),localDetectado:false,globalDetectado:false,identidadDetectada:[],automaticasAntes:[],automaticasDespues:[],tituloNormativo:!v.acciones.every(q=>q.titulo==="sin_oraculo")}));
 expect(()=>medirD2(rs,paquete,a,b)).not.toThrow();
 const original=(p:string)=>{const x=JSON.parse(readFileSync(p.replace("/N-","/O-"),"utf8"));x.paqueteSha256=hashR2(paquete);return x;};
 if(process.env.D2_ORIGINALES==="1")expect(()=>medirD2(rs,paquete,original(A!),original(B!))).toThrow();
});
