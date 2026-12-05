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
