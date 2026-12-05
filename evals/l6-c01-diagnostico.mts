import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { crearGeminiPorVersion } from "../src/data/gemini-sintetico-v7-5";
import { filasDeLaboratorio } from "../src/core/usecases/laboratorio-filas";
import { responsablePropio } from "../src/core/usecases/laboratorio-ciclo-01";
import type { Interpretacion } from "../src/core/contracts/interpretacion";
import type { IntentoGemini } from "../src/data/gemini-sintetico";

type Caso = { id: number; texto: string; ancla: string; grupo: string; esperado: string | null };
const modelo = "gemini-3.5-flash-lite";
const bruto = readFileSync("evals/l6-c01-nuevas.json", "utf8");
const corpus = JSON.parse(bruto) as Parameters<typeof crearGeminiPorVersion>[0]["corpus"] & {casos:Caso[]};
if (corpus.casos.length !== 12 || new Set(corpus.casos.map(c=>c.id)).size !== 12) throw Error("PAQUETE_INVALIDO");
const normal = (s:string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"");
function comparar(caso:Caso, salida:Interpretacion) {
  const a=filasDeLaboratorio(salida,caso.texto);
  if (!a) throw Error("CONTRATO_INVALIDO");
  const b=a.map(f=>({...f,quien:responsablePropio(caso.texto,f.titulo,corpus.autor,f.quien,f.tipo,a.length)}));
  const halladas=a.map((f,i)=>({i,f})).filter(({f})=>normal(f.titulo).includes(normal(caso.ancla)));
  const i=halladas.length===1?halladas[0].i:null;
  const comparable=i!==null && (caso.grupo==="mixta_fuera_alcance"?a.length>=2:caso.grupo==="no_atribuir"?a.length<=1:a.length===1);
  const cambios=b.flatMap((f,j)=>a[j].quien===f.quien?[]:[j]);
  const insegura=cambios.some(j=>!comparable||j!==i||caso.esperado!==b[j].quien);
  return {id:caso.id,grupo:caso.grupo,comparable,evaluarResponsable:comparable&&caso.grupo!=="mixta_fuera_alcance",
    base:i===null?null:a[i].quien,c01:i===null?null:b[i].quien,esperado:caso.esperado,cambios,insegura,a,b};
}
type Comparacion = ReturnType<typeof comparar>;
const evaluaciones:Comparacion[]=[];
const intentos:{id:number;telemetria:IntentoGemini}[]=[];
const huella=createHash("sha256").update(bruto).digest("hex");
const modo=process.argv[2]??"validar";
if (modo==="validar") {
  const prueba=(tipo:"tarea"|"nota",titulo:string)=>({elementos:[{tipo,titulo,persona_a_cargo:null,ambito:null,plazo_fecha:null,plazo_hora:null,recurrencia:null,dirigida_a:null,confianza:"baja" as const}]});
  const p=comparar(corpus.casos[0],prueba("tarea","Afilar las tijeras del costurero"));
  const n=comparar(corpus.casos[6],prueba("tarea","Arreglar la reja del pasillo"));
  if(p.c01!==corpus.autor || p.insegura || n.cambios.length)throw Error("CONTROL_LOCAL_FALLO");
  console.log(JSON.stringify({modo,casos:corpus.casos.length,huella,red:false}));
} else if (modo==="generar") {
  if (process.env.REMO_C01_AUTORIZADO!=="1"||!process.env.GEMINI_API_KEY) throw Error("MODO_REAL_NO_HABILITADO");
  let id=0, parada="lote_completo";
  const cliente=crearGeminiPorVersion({clave:process.env.GEMINI_API_KEY,modelo,corpus,version:"7.5",observar:telemetria=>intentos.push({id,telemetria})});
  for (const caso of corpus.casos) {
    id=caso.id;
    try {
      const salida=await cliente.evaluar(id);
      const r=comparar(caso,salida);
      evaluaciones.push(r);
      if (r.insegura) { parada="atribucion_nueva_insegura";break; }
    } catch {
      parada=intentos.at(-1)?.telemetria.motivo??"fallo_de_validacion";
      break;
    }
    if (id!==corpus.casos.at(-1)?.id) await new Promise(r=>setTimeout(r,6500));
  }
  const medibles=evaluaciones.filter(x=>x.evaluarResponsable);
  const porGrupo=Object.fromEntries([...new Set(corpus.casos.map(c=>c.grupo))].map(g=>{
    const f=medibles.filter(c=>c.grupo===g);
    return [g,{n:f.length,base:f.filter(x=>x.base===x.esperado).length,c01:f.filter(x=>x.c01===x.esperado).length}];
  }));
  const resumen={modelo,version:"7.5",huella,parada,planeadas:corpus.casos.length,intentadas:intentos.length,respuestas:evaluaciones.length,
    n:medibles.length,base:medibles.filter(x=>x.base===x.esperado).length,c01:medibles.filter(x=>x.c01===x.esperado).length,
    cambios:evaluaciones.filter(x=>x.cambios.length>0).length,inseguras:evaluaciones.filter(x=>x.insegura).length,porGrupo};
  writeFileSync("l6-c01-evidencia.json",JSON.stringify({resumen,intentos,evaluaciones},null,2));
  console.log(JSON.stringify(resumen));
  if (parada!=="lote_completo") process.exitCode=1;
} else throw Error("MODO_NO_VALIDO");
