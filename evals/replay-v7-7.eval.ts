// C5: misma salida histórica en ambos validadores. Sin cliente de proveedor ni red.
import {readFileSync,writeFileSync} from "node:fs";
import {test,expect} from "vitest";
import {cargarFixtures} from "./replay-validadores";
import {validarV76} from "../src/core/usecases/validar-interpretacion-v7-6";
import {validarV77} from "../src/core/usecases/validar-interpretacion-v7-7";
import {capa} from "./comparacion-v7-2";
import type {SalidaInternaV71} from "../src/core/contracts/interpretacion-interna-v7-1";
import {contratoInterpretacion,type Interpretacion} from "../src/core/contracts/interpretacion";
type Contexto=Parameters<typeof validarV76>[1];
type Caso={fuente:string;id:number;version:string;ctx:Contexto;interna:SalidaInternaV71;esperado:Interpretacion};

test("C5 V7.7: cero casos o campos empeorados en 173 respuestas archivadas",()=>{
 const casos:Caso[]=[];
 for(const f of cargarFixtures())for(const c of f.casos)for(const [version,b] of Object.entries(c.brazos)){
   if(version==="6.0"||b.estado!=="valida"||!b.brutaInterna)continue;
   casos.push({fuente:f.fuente.run,id:c.id,version,interna:b.brutaInterna,esperado:c.esperado,
     ctx:{fecha:f.contexto.fecha,texto:c.texto,personas:f.contexto.personas_a_cargo,integrantes:f.contexto.integrantes,ambitos:f.contexto.ambitos,autor:f.contexto.autor}});
 }
 for(const [carpeta,archivo,corpus,fuente] of [
   ["v73","salida-eval-v7-3.json","desarrollo-v7-3","45994191002"],
   ["v74","salida-eval-v7-4.json","desarrollo-v7-4","46034647175"],
   ["v75","salida-eval-v7-5.json","desarrollo-v7-5","46037265864"],
   ["resistencia","salida-eval-v7-5.json","desarrollo-v7-4","46039721333"]]){
   const j=JSON.parse(readFileSync("/tmp/replay-"+carpeta+"/"+archivo,"utf8"));
   const desarrollo=JSON.parse(readFileSync("evals/"+corpus+".json","utf8"));
   expect(j.corpus).toBe(corpus);expect(j.resumen.modo).toBe("desarrollo");
   for(const b of j.detalle){
     if(b.version==="6.0"||b.estado!=="valida"||!b.brutaInterna)continue;
     const c=desarrollo.casos.find((x:{id:number})=>x.id===b.id);
     expect(c).toBeDefined();
     casos.push({fuente,id:b.id,version:b.version,interna:b.brutaInterna,esperado:c.esperado,
       ctx:{fecha:desarrollo.fecha,texto:c.texto,personas:desarrollo.personas_a_cargo,integrantes:desarrollo.integrantes,ambitos:desarrollo.ambitos,autor:desarrollo.autor}});
   }
 }
 expect(casos).toHaveLength(173);
 const filas=casos.map(c=>{
   const antes=validarV76(structuredClone(c.interna),c.ctx);
   const despues=validarV77(structuredClone(c.interna),c.ctx);
   expect(despues.publica.elementos).toHaveLength(antes.publica.elementos.length);
   const a=capa(contratoInterpretacion.parse(antes.publica),c.esperado),b=capa(contratoInterpretacion.parse(despues.publica),c.esperado);
   const regresiones=a.audit.pares.filter(p=>antes.publica.elementos[p.actual].plazo_fecha===c.esperado.elementos[p.esperado].plazo_fecha&&despues.publica.elementos[p.actual].plazo_fecha!==c.esperado.elementos[p.esperado].plazo_fecha).length;
   for(const [i,e] of despues.publica.elementos.entries()){
     expect({...e,plazo_fecha:antes.publica.elementos[i].plazo_fecha,confianza:antes.publica.elementos[i].confianza}).toEqual(antes.publica.elementos[i]);
   }
   return {fuente:c.fuente,id:c.id,version:c.version,v76:a.estricta,v77:b.estricta,regresiones,ajustes:despues.ajustes.filter(x=>x.motivo==="fecha_sin_evidencia_en_recurrencia")};
 });
 const resumen={n:filas.length,v76:filas.filter(x=>x.v76).length,v77:filas.filter(x=>x.v77).length,
   mejoran:filas.filter(x=>!x.v76&&x.v77).length,
   empeoran:filas.filter(x=>x.v76&&!x.v77||x.regresiones>0),
   respuestasConAjustes:filas.filter(x=>x.ajustes.length).length};
 console.log("REPLAY_V77",JSON.stringify(resumen));
 writeFileSync("/tmp/replay-v77-resultado.json",JSON.stringify({resumen,filas},null,2)+"\n");
 expect(resumen.empeoran).toHaveLength(0);
});
