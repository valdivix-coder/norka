import assert from "node:assert/strict";
import { guardarEvaluacionLaboratorio, registrarLatenciaRecibo, evaluacionesParaAprendizaje } from "../../src/data/laboratorio-evaluaciones-supabase.ts";
// Solo Docker local del runner. No aceptar URL ni claves de entorno.
const endpoint="http://127.0.0.1:3009";
const solicitar=(input,init)=>{
 const u=new URL(input);
 assert.equal(u.origin,"https://qa.invalid");
 assert.equal(u.pathname,"/rest/v1/laboratorio_evaluaciones");
 return fetch(endpoint+"/laboratorio_evaluaciones"+u.search,init);
};
const c={url:"https://qa.invalid",claveServicio:"qa-ficticia",solicitar};
const id="00000000-0000-4000-8000-000000000010";
const identidad={id,cuenta_id:"c",familia_id:"f"};
const fila={...identidad,version_prompt:"7.5",modelo:"lite",texto:"orden sintética",propuesta:[],final:[{titulo:"original",medicion:{version:"7.5",intentosEnvio:1}}],veredicto:"bien",falto:null,tareas:1,tareas_corregidas:0,campos_corregidos:0,descartadas:0};
await Promise.all([guardarEvaluacionLaboratorio(c,fila),guardarEvaluacionLaboratorio(c,fila)]);
const r=await Promise.all([registrarLatenciaRecibo(c,identidad,171),registrarLatenciaRecibo(c,identidad,172)]);
assert.equal(r.filter(Boolean).length,1);
assert.equal(await registrarLatenciaRecibo(c,identidad,999),false);
assert.equal(await registrarLatenciaRecibo(c,{...identidad,familia_id:"otra"},100),false);
assert.equal(await registrarLatenciaRecibo(c,{...identidad,cuenta_id:"otra"},100),false);
await guardarEvaluacionLaboratorio(c,{...fila,final:[{titulo:"no sobrescribir",medicion:{version:"7.5"}}]});
const registros=await evaluacionesParaAprendizaje(c,"c","f");
assert.equal(registros.length,1);
assert.equal(registros[0].final[0].titulo,"original");
assert.ok([171,172].includes(registros[0].final[0].medicion.guardadoMs));
assert.equal(registros[0].final[0].medicion.intentosEnvio,1);
assert.deepEqual(await evaluacionesParaAprendizaje(c,"c","otra"),[]);
console.log("PostgREST/PostgreSQL efímeros: inserción idempotente, concurrencia, primera medida, filtros de identidad y preservación aprobados.");
