// R3.4 · Regresión D2 por replay en CI (sin proveedor). Las métricas viven en d2-metricas.ts (puras y probadas
// con datos sintéticos). Control: con R34_APAGADAS (= R3.3) los agregados deben ser idénticos a
// RESULTADO-D2-OFICIAL.json y, desde R3.4b (DICTAMEN-R34 K6), también a RESULTADO-D2-COMPLEMENTARIO.json en G2
// compuesta, G4 interna (local y argumentos) y P1; si no, la prueba falla y no se publica nada.
// La clave (opcional, D2_CLAVE) solo se usa para agregar por brazo; nunca se publica nada por captura y brazo.
// Variables: D2_PAQUETE, D2_VOTOS_A, D2_VOTOS_B, D2_SALIDA_R34, D2_RONDA; opcional D2_CLAVE.
import {test,expect} from "vitest";
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {performance} from "node:perf_hooks";
import {cpus} from "node:os";
import {comprobarR34,R34_REGLAS,R34_APAGADAS,type ReglasR34} from "./compuertas";
import {filas,sumar,p1,referenciasP1,tpConservados,retiradasPorH,type Fila,type Registro,type Voto} from "./d2-metricas";

const {D2_PAQUETE:P,D2_VOTOS_A:VA,D2_VOTOS_B:VB,D2_SALIDA_R34:S,D2_RONDA:RONDA,D2_CLAVE:K}=process.env;
const sha=(b:Buffer|string)=>createHash("sha256").update(b).digest("hex");
const dir="docs/inteligencia/referentes-r2/d2/auditoria/resultados/";

test.skipIf(!P||!VA||!VB||!S)("D2: control R3.3 = oficial y complementario; regresión R3.4b",()=>{
 const bytes=readFileSync(P!),p=JSON.parse(bytes.toString("utf8")) as {registros:Registro[]};
 const votos=(f:string)=>Object.fromEntries((JSON.parse(readFileSync(f,"utf8")).votos as Voto[]).map(v=>[v.codigo,v]));
 const A=votos(VA!),B=votos(VB!),regs=p.registros;expect(regs.length).toBe(160);
 const oficial=JSON.parse(readFileSync(dir+"RESULTADO-D2-OFICIAL.json","utf8")),comp=JSON.parse(readFileSync(dir+"RESULTADO-D2-COMPLEMENTARIO.json","utf8"));
 const accionesP1=p1(regs),refsP1=referenciasP1(accionesP1);
 // P1 ciego: debe reproducir el conteo publicado (4 positivas, 5 negativas, 2 indeterminadas).
 const cuenta=(xs:string[])=>xs.reduce((m,x)=>({...m,[x]:(m[x]??0)+1}),{} as Record<string,number>);
 expect(cuenta(Object.values(refsP1)),"referencias P1").toEqual(comp.P1_referencia_local);
 const brazo:Record<string,string>=K?Object.fromEntries((JSON.parse(readFileSync(K,"utf8")).clave as {codigo:string;brazo:string}[]).map(k=>[k.codigo,k.brazo])):{};
 const grupos=(fs:Fila[])=>({conjunto:sumar(fs),...(K?{estructural:sumar(fs.filter(f=>brazo[f.codigo]==="estructural")),r2b:sumar(fs.filter(f=>brazo[f.codigo]==="r2b"))}:{})});
 const F=(R:Readonly<ReglasR34>)=>filas(regs,A,B,R,refsP1,accionesP1);
 const campos=["correctas","perdidas","riesgosAntes","riesgosDespues","nuevas","argumentos","local","global","identidad"] as const;
 const nombres=K?["conjunto","estructural","r2b"] as const:["conjunto"] as const;
 // Control 1: R3.4 con reglas apagadas reproduce exactamente la consolidación oficial de R3.3.
 const filasControl=F(R34_APAGADAS),control=grupos(filasControl) as Record<string,ReturnType<typeof sumar>>;
 for(const g of nombres)for(const c of campos)expect((control[g] as Record<string,unknown>)[c],g+"."+c).toEqual(oficial[g][c]);
 // Control 2 (K6): G2 compuesta, G4 interna y P1 iguales al complementario.
 for(const g of nombres){
  const pg=comp.por_grupo[g];
  expect(control[g].compuestaDespues,g+".G2_compuesta").toBe(pg.G2_compuesta);
  expect(control[g].compuestaAntes,g+".compuesta_antes").toBe(pg.preseleccion.inseguras_compuesta_antes??0);
  expect(control[g].internaLocal,g+".G4_interna.local").toEqual(pg.G4_interna.local);
  expect(control[g].internaArgumentos,g+".G4_interna.argumentos").toEqual(pg.G4_interna.argumentos);
 }
 const filasR34=F(R34_REGLAS),r34=grupos(filasR34);
 const REGLAS=(Object.keys(R34_REGLAS) as (keyof ReglasR34)[]).filter(k=>R34_REGLAS[k]);
 const ablacion=Object.fromEntries(REGLAS.map(k=>[k,grupos(F({...R34_REGLAS,[k]:false}))]));
 const configuraciones={conB:grupos(F({...R34_REGLAS,B_argumentoAjeno:true})),sinA:grupos(F({...R34_REGLAS,A_modoCompartido:false})),sinAconB:grupos(F({...R34_REGLAS,A_modoCompartido:false,B_argumentoAjeno:true}))};
 const filasSinH=F({...R34_REGLAS,H_rolPersona:false});
 const t:number[]=[];for(let k=0;k<5;k++)for(const r of regs){const c={personas_a_cargo:r.contexto.personas_a_cargo,integrantes:r.contexto.integrantes},t0=performance.now();comprobarR34(r.captura,r.original.salidaInterna as Parameters<typeof comprobarR34>[1],c);t.push(performance.now()-t0);}
 t.sort((a,b)=>a-b);const q=(x:number)=>t[Math.min(t.length-1,Math.floor(x*t.length))];
 const salida={tipo:"regresión complementaria R3.4b (no reemplaza D2 oficial)",ronda:Number(RONDA??0),paqueteSha256:sha(bytes),
  control:"R3.4 con reglas apagadas = RESULTADO-D2-OFICIAL en "+campos.join(", ")+"; = RESULTADO-D2-COMPLEMENTARIO en G2 compuesta, G4 interna (local, argumentos) y referencias P1",
  r34,
  // K6/R3′: TP de R3.3 conservados por la candidata, por alcance, solo en conjunto (booleanos y conteo de perdidos).
  tpR33Conservados:tpConservados(filasControl,filasR34),
  // CO-6: exposición de H y correctas retiradas por H (par de ablación), en conjunto.
  correctasRetiradasPorH:retiradasPorH(filasSinH,filasR34),
  ablacionTodasMenosUna:ablacion,configuraciones,
  determinismo:sha(JSON.stringify(F(R34_REGLAS)))===sha(JSON.stringify(filasR34)),
  latencia:{llamadas:t.length,p50:q(0.5),p95:q(0.95),max:t[t.length-1],cpu:cpus()[0]?.model??"desconocida",nucleos:cpus().length,node:process.version},
  // K7: trazabilidad del código medido.
  trazabilidad:{commit:process.env.GITHUB_SHA??execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),compuertasSha256:sha(readFileSync("evals/r3-4-offline/compuertas.ts")),metricasSha256:sha(readFileSync("evals/r3-4-offline/d2-metricas.ts")),arnesSha256:sha(readFileSync("evals/r3-4-offline/regresion-d2.eval.ts")),reglas:R34_REGLAS}};
 writeFileSync(S!,JSON.stringify(salida,null,1)+"\n");
});
