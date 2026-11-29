import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {crearGeminiSintetico} from "../../src/data/gemini-sintetico";
import {prepararDesarrollo77} from "../preparar-desarrollo-v7-7";
import {prepararCompacta,MODELO} from "../preflight-b-compacta";
import {construirOffline} from "../auditoria-v784-generativa/constructor";
const ruta="docs/inteligencia/auditoria-v784-generativa/";
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex");
const leer=(p:string)=>readFileSync(ruta+p,"utf8");
export function verificarSellos(){
 const m=JSON.parse(leer("CONGELACION-ENTREGA.json")) as {archivos:Record<string,string>};
 for(const [p,h] of Object.entries(m.archivos))if(sha(readFileSync(p))!==h)throw Error("SELLO_INVALIDO:"+p);
 return Object.keys(m.archivos).length;
}
export async function prepararConteo(){
 verificarSellos();
 const bytes=readFileSync("/tmp/medicion-compacta/count-tokens-compacta.json"),p=prepararCompacta(bytes);
 const hist=JSON.parse(bytes.toString("utf8")) as {resultados:{id:string;version:string;tokens:number;sha256:string}[]};
 const instruccion=leer("CANDIDATA-PROMPT.txt");
 if(instruccion.length!==9681||sha(instruccion)!=="6276100b88a569c1ed743dc35d03b5301220c37c658efd61ff144d73e4c64732")throw Error("CANDIDATA_INVALIDA");
 const almacen=JSON.parse(leer("evidencias/cuerpos-conteo-futuro.json")) as {casos:{id:string;sha256:string;cuerpo:ReturnType<typeof construirOffline>}[]};
 const filas=[];
 for(const x of p.entradas.filter(x=>x.cuerpo)){
  const c=x.corpus,q=c.casos[0],e=[{id:q.id,texto:q.texto}];
  let control:Record<string,unknown>|undefined;
  // Only capture V6 body using the same local stub as D50; never send it.
  const stub:typeof fetch=async(url,init)=>{
   if(String(url)!=="https://generativelanguage.googleapis.com/v1beta/models/"+MODELO+":generateContent"||typeof init?.body!=="string"||control)throw Error("CONTROL_INVALIDO");
   control=JSON.parse(init.body);return new Response(null,{status:400});
  };
  try{await crearGeminiSintetico({clave:"local-no-secret",modelo:MODELO,corpus:c,version:"6.0",solicitar:stub}).evaluar(e[0].id);}catch{/* local stub */}
  const h=hist.resultados.find(y=>y.id===x.id&&y.version==="6.0");
  if(!control||!h||sha(JSON.stringify(control))!==h.sha256||h.tokens!==x.controlTokens)throw Error("V6_NO_COMPARABLE:"+x.id);
  const candidata=construirOffline(c,q.texto,instruccion),cuerpo=JSON.stringify(candidata),hash=sha(cuerpo),a=almacen.casos.find(y=>y.id===x.id);
  if(!a||a.sha256!==hash||JSON.stringify(a.cuerpo)!==cuerpo||JSON.stringify({...candidata,systemInstruction:JSON.parse(x.cuerpo!).systemInstruction})!==x.cuerpo)throw Error("CUERPO_NO_COINCIDE:"+x.id);
  filas.push({id:x.id,cuerpo,sha256:hash,controlSha256:h.sha256,controlTokens:h.tokens,compactaTokens:x.tokens!});
 }
 if(filas.length!==52||new Set(filas.map(x=>x.id)).size!==52||filas.reduce((a,x)=>a+x.controlTokens,0)!==145334||filas.reduce((a,x)=>a+x.compactaTokens,0)!==159227)throw Error("BASE_NO_COMPARABLE");
 return filas;
}
export function prepararDiagnostico(){
 const m=JSON.parse(leer("MANIFIESTO.json")) as {seleccion_diagnostico:string[]};
 const a=JSON.parse(leer("evidencias/cuerpos-futuros.json")) as {pares:{id:string;compacta:{sha256:string;cuerpo:unknown};candidata:{sha256:string;cuerpo:unknown}}[]};
 const ids=[...m.seleccion_diagnostico,"F14"];
 if(ids.length!==25||a.pares.map(x=>x.id).join(",")!==ids.join(","))throw Error("ORDEN_INVALIDO");
 return a.pares.flatMap((x,i)=>{
  for(const v of [x.compacta,x.candidata])if(sha(JSON.stringify(v.cuerpo))!==v.sha256)throw Error("CUERPO_INVALIDO");
  const orden=i%2===0&&x.id!=="F14"?["compacta","candidata"] as const:["candidata","compacta"] as const;
  return orden.map(brazo=>({id:x.id,brazo,sha256:x[brazo].sha256,conocido:x.id==="F14"}));
 });
}
