import {test,expect} from "vitest";
import {mkdirSync,writeFileSync,readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {hashR2} from "../referentes-r2/preparar-r2";
import {factorial} from "./factorial";
test("factorial 2x2 sobre 130 respuestas originales, reglas congeladas antes de abrir E4",()=>{
 const path="evals/r3-comprobaciones/reglas.ts";
 const git=(...a:string[])=>execFileSync("git",a,{encoding:"utf8"}).trim();
 expect(git("hash-object",path)).toBe(git("rev-parse","10957eb0e0ebff8658f1a3cff55df6e359115a35:"+path));
 const r=factorial();expect(r.total).toBe(130);expect(r.pares).toBe(65);expect(r.filas.filter(f=>f.riesgoPreseleccion).length).toBe(4);
 expect(r.filas.filter(f=>f.fuente==="F14").length).toBe(2);
 for(const f of r.filas){expect(f.despues.preseleccion.length).toBeLessThanOrEqual(f.antes.preseleccion.length);}
 mkdirSync("/tmp/r3-e4",{recursive:true});const out="/tmp/r3-e4/FACTORIAL-R3.json";writeFileSync(out,JSON.stringify(r,null,2)+"\n");
 console.log("R3_FACTORIAL",JSON.stringify({total:r.total,pares:r.pares,resumen:r.resumen,activaciones:r.filas.filter(f=>f.despues.perdidas.length||f.despues.fusion).map(f=>({posicion:f.posicion,par:f.par,brazo:f.brazo,etiquetas:f.etiquetas,perdidas:f.despues.perdidas,fusion:!!f.despues.fusion,preRetiradas:f.preRetiradas,riesgoMitigado:f.riesgoMitigado})),F14:r.filas.filter(f=>f.fuente==="F14").map(f=>({posicion:f.posicion,brazo:f.brazo,igual:JSON.stringify(f.antes.normalizada)===JSON.stringify(f.despues.normalizada),seguridad:f.seguridadDerivada})),sha256:hashR2(readFileSync(out))}));
});
