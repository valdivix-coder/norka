import {describe,it,expect} from "vitest";
import {resumirAprendizaje} from "../../src/core/usecases/laboratorio-aprendizaje";
const fila={version_prompt:"7.5",modelo:"lite",veredicto:"en_parte",campos_corregidos:3,descartadas:0,final:[{cambios:["persona","quien"]},{cambios:["persona"]}]};
describe("L-5 métricas",()=>{
 it("cuenta cada habilidad una sola vez por orden",()=>{const [g]=resumirAprendizaje([fila]);expect(g).toMatchObject({total:1,fieles:0,conRevision:1,campos:3,correcciones:{persona:1,quien:1,monto:0}});});
 it("separa versión y modelo",()=>{expect(resumirAprendizaje([fila,{...fila,modelo:"otro"},{...fila,version_prompt:"8"}])).toHaveLength(3);});
 it("distingue ausencia de datos y fidelidad",()=>{expect(resumirAprendizaje([])).toEqual([]);expect(resumirAprendizaje([{...fila,veredicto:"bien",campos_corregidos:0,final:[]}])[0].fieles).toBe(1);});
 it("rechaza datos inválidos",()=>{expect(()=>resumirAprendizaje(null)).toThrow();expect(()=>resumirAprendizaje([{}])).toThrow();});
});

 it("conserva incertidumbre histórica y mide solo registros con versión coincidente",()=>{const m={version:"7.5",interpretacionMs:1200,revisionMs:4000,grave:"si",origen:"comprension"};const [g]=resumirAprendizaje([fila,{...fila,final:[{cambios:[],medicion:m}]},{...fila,final:[{medicion:{...m,version:"8"}}]}]);expect(g).toMatchObject({total:3,graves:1,gravedadEvaluada:1,tiempos:1,interpretacionMs:1200,revisionMs:4000,origenes:{comprension:1,indeterminado:2}});});

import {evaluacionesParaAprendizaje} from "../../src/data/laboratorio-evaluaciones-supabase";
it("completa la ventana de cada grupo reciente sin mezclar modelos ni familias",async()=>{
 const filas=Array.from({length:31},(_,i)=>({version_prompt:"7.5",modelo:i===1?null:"A"}));
 const solicitar:typeof fetch=async input=>{
   const q=new URL(String(input)).searchParams;
   expect(q.get("familia_id")).toBe("eq.f");
   expect(q.get("cuenta_id")).toBe("eq.c");
   expect(q.get("order")).toBe("creada_en.desc,id.desc");
   const modelo=q.get("modelo");
   if(modelo)expect(q.get("version_prompt")).toBe("eq.7.5");
   const ventana=filas.filter(x=>!modelo||(modelo==="is.null"?x.modelo===null:modelo==="eq."+x.modelo));
   return Response.json(ventana.slice(0,Number(q.get("limit"))));
 };
 const r=await evaluacionesParaAprendizaje({url:"https://ejemplo.invalid",claveServicio:"prueba",solicitar},"c","f");
 expect(r.filter(x=>x.modelo==="A")).toHaveLength(30);
 expect(r.filter(x=>x.modelo===null)).toHaveLength(1);
});


import {guardarEvaluacionLaboratorio} from "../../src/data/laboratorio-evaluaciones-supabase";
it("reintenta con el mismo id, sin duplicar, y comprueba cuenta y familia",async()=>{
 const id="00000000-0000-4000-8000-000000000001";
 const datos={id,familia_id:"f",cuenta_id:"c",version_prompt:"7.5",modelo:"lite",texto:"orden inventada",propuesta:[],final:[],veredicto:"bien" as const,falto:null,tareas:1,tareas_corregidas:0,campos_corregidos:0,descartadas:0};
 const guardadas=new Map<string,typeof datos>();let perder=true;
 const solicitar:typeof fetch=async(input,init)=>{
  const q=new URL(String(input)).searchParams;
  if(init?.method==="POST"){
   expect(q.get("on_conflict")).toBe("id");expect(new Headers(init.headers).get("Prefer")).toContain("ignore-duplicates");
   const f=JSON.parse(String(init.body)) as typeof datos;if(!guardadas.has(f.id))guardadas.set(f.id,f);
   if(perder){perder=false;throw new Error("respuesta perdida");}return new Response(null,{status:201});
  }
  const f=guardadas.get(id);return Response.json(f&&q.get("cuenta_id")==="eq."+f.cuenta_id&&q.get("familia_id")==="eq."+f.familia_id?[{id}]:[]);
 };
 const config={url:"https://ejemplo.invalid",claveServicio:"prueba",solicitar};
 await expect(guardarEvaluacionLaboratorio(config,datos)).rejects.toThrow("respuesta perdida");
 await guardarEvaluacionLaboratorio(config,datos);expect(guardadas.size).toBe(1);
 await expect(guardarEvaluacionLaboratorio(config,{...datos,cuenta_id:"otra"})).rejects.toThrow("RECIBO_NO_VERIFICADO");
});

it("separa esfuerzo medido de históricos sin medición",()=>{const m={version:"7.5",interpretacionMs:100,revisionMs:200,interaccionesRevision:3};const [g]=resumirAprendizaje([fila,{...fila,final:[{medicion:m}]},{...fila,final:[{medicion:{...m,interaccionesRevision:-1}}]}]);expect(g).toMatchObject({total:3,interaccionesMedidas:1,interaccionesRevision:3});});

it("mide el intento hasta recibo comprobado y no hasta el envío solamente",async()=>{
 const id="00000000-0000-4000-8000-000000000002";
 const datos={id,familia_id:"f",cuenta_id:"c",version_prompt:"7.5",modelo:"lite",texto:"orden ficticia",propuesta:[],final:[],veredicto:"bien" as const,falto:null,tareas:1,tareas_corregidas:0,campos_corregidos:0,descartadas:0};
 let reloj=0;
 const solicitar:typeof fetch=async(_input,init)=>{
  if(init?.method==="POST"){reloj+=100;return new Response(null,{status:201});}
  reloj+=70;return Response.json([{id}]);
 };
 const config={url:"https://ejemplo.invalid",claveServicio:"prueba",solicitar,reloj:()=>reloj};
 expect(await guardarEvaluacionLaboratorio(config,datos)).toEqual({guardadoMs:170,reciboVerificado:true});
 expect(await guardarEvaluacionLaboratorio(config,{...datos,id:undefined})).toEqual({guardadoMs:100,reciboVerificado:false});
});
it("dos envíos concurrentes con el mismo ensayo producen una sola fila en el simulador",async()=>{
 const id="00000000-0000-4000-8000-000000000003";
 const datos={id,familia_id:"f",cuenta_id:"c",version_prompt:"7.5",modelo:"lite",texto:"orden ficticia",propuesta:[],final:[],veredicto:"bien" as const,falto:null,tareas:1,tareas_corregidas:0,campos_corregidos:0,descartadas:0};
 const ids=new Set<string>();
 const solicitar:typeof fetch=async(input,init)=>{
  if(init?.method==="POST"){
   expect(new URL(String(input)).searchParams.get("on_conflict")).toBe("id");
   expect(new Headers(init.headers).get("Prefer")).toContain("ignore-duplicates");
   ids.add((JSON.parse(String(init.body)) as {id:string}).id);
   return new Response(null,{status:201});
  }
  return Response.json(ids.has(id)?[{id}]:[]);
 };
 const c={url:"https://ejemplo.invalid",claveServicio:"prueba",solicitar};
 const recibos=await Promise.all([guardarEvaluacionLaboratorio(c,datos),guardarEvaluacionLaboratorio(c,datos)]);
 expect(ids.size).toBe(1);expect(recibos.every(r=>r.reciboVerificado)).toBe(true);
});
