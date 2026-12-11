import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import {test,expect} from "vitest";
import {MODELO_AB,type CorpusEvaluable} from "./comparacion-v7";
import {continuarV6,EXAMEN_ORIGINAL_V6,FRASE_CONTINUACION_V6,type FuenteV6} from "./continuacion-v6";
// Solo corre desde .github/workflows/continuacion-v6-oficial.yml, con la frase exacta de la propietaria.
const ORIGINAL="evals/fuentes-v6/original/salida-eval.json",PREVIA="evals/fuentes-v6/previa/salida-continuacion-v6.json";
const SHA_ORIGINAL="5f815f0155c4afbe280bd04f5c8302177030bef81bdbb425635749e97bb03ba3";
const sha=(p:string)=>createHash("sha256").update(readFileSync(p)).digest("hex");
const K=["tipo","persona_a_cargo","ambito","dirigida_a","plazo_fecha","plazo_hora","recurrencia"] as const;
test("Continuación V6: solo casos pendientes, configuración congelada",async()=>{
  const clave=process.env.GEMINI_API_KEY;
  if(process.env.GEMINI_EVAL_ACTIVA!=="1"||!clave||process.env.GEMINI_MODELO!==MODELO_AB)throw new Error("CONTINUACION_NO_CONFIGURADA");
  const s=JSON.parse(readFileSync("evals/solicitud-v6-continuacion.json","utf8")) as {autorizacion:string;examenOriginal:number;ids:number[];continuacionPrevia:number|null};
  if(s.autorizacion!==FRASE_CONTINUACION_V6||s.examenOriginal!==EXAMEN_ORIGINAL_V6)throw new Error("SOLICITUD_INVALIDA");
  if(sha(ORIGINAL)!==SHA_ORIGINAL)throw new Error("ARTEFACTO_ORIGINAL_ALTERADO");
  const original=JSON.parse(readFileSync(ORIGINAL,"utf8")) as FuenteV6&{resumen:{huellas:Record<string,unknown>}};
  const fuentes:FuenteV6[]=[original];
  if(s.continuacionPrevia!==null){if(!existsSync(PREVIA))throw new Error("FALTA_CONTINUACION_PREVIA");fuentes.push(JSON.parse(readFileSync(PREVIA,"utf8")) as FuenteV6);}
  const corpus=JSON.parse(readFileSync("evals/captura-cl.json","utf8")) as CorpusEvaluable;
  const r=await continuarV6({clave,corpus,fuentes,ids:s.ids});
  // Las huellas de V6 (instrucción y validador) deben ser idénticas a las del examen original.
  const mismas=JSON.stringify(r.huellas["6.0"])===JSON.stringify(original.resumen.huellas["6.0"]);
  writeFileSync("evals/salida-continuacion-v6.json",JSON.stringify({resumen:{parada:r.parada,huellasIguales:mismas,fuentes:{original:SHA_ORIGINAL,previa:s.continuacionPrevia!==null?sha(PREVIA):null},nueva:r.nueva.resumen.brazos["6.0"],combinado:r.combinado},detalle:r.nueva.detalle,solicitudes:r.nueva.solicitudes},null,2));
  const c=r.combinado;
  console.log("PUERTA_FASE2_IA_COMBINADA",JSON.stringify({parada:r.parada,huellasIguales:mismas,validas:c.validas,total:c.total,principalNormalizada:c.principalNormalizada,principalBruta:c.principalBruta,camposInventados:c.camposInventados,camposBrutosDiscrepantes:c.camposBrutosDiscrepantes,fallidas:c.fallidas,noEjecutadas:c.noEjecutadas,meta:"50 válidas, principalNormalizada>=45 y 0 datos inventados tras revisión del auditor"}));
  // Solo campos categóricos de los casos nuevos, para la revisión humana; nunca frases ni títulos.
  for(const d of r.nueva.detalle){
    if(d.estado!=="valida"){console.log("CASO_NUEVO",JSON.stringify({id:d.id,estado:d.estado,causa:d.causa}));continue;}
    const m=d.metricas!;
    console.log("CASO_NUEVO",JSON.stringify({id:d.id,principal:{bruta:m.bruta.principal,norm:m.normalizada.principal},globales:{bruta:m.bruta.discrepanciasGlobales,norm:m.normalizada.discrepanciasGlobales},ajustes:(d.ajustes??[]).map(a=>a.motivo),bruta:d.bruta!.elementos.map(e=>Object.fromEntries(K.map(k=>[k,e[k]]))),normalizada:d.resultado!.elementos.map(e=>Object.fromEntries(K.map(k=>[k,e[k]])))}));
  }
  expect(mismas).toBe(true);
  expect(r.parada).toBeNull();
});
