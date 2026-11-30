// E3: adaptación del conteo R1-A1, sin generación. Transporte inyectado y plan sellado.
import {readFileSync} from "node:fs";
import {hashR2,prepararCostoHistoricoR2,cargarR2} from "../referentes-r2/preparar-r2";
import {ENDPOINT,verificarCuotaConteo,type PoliticaConteo} from "../referentes-r1/conteo-a1";
export {ENDPOINT};
export const MODELO="gemini-3.5-flash-lite",AUTORIZACION="R2-CONTEO-52",MAX=52,PUERTA=159867,V6=145334,ESTIMADO=159237;
export const PLAN="docs/inteligencia/referentes-r2/preparacion-ejecutor/PLAN-DIAGNOSTICO-R2-v3.json";
export const ACTIVACION="docs/inteligencia/referentes-r2/preparacion-ejecutor/AUTORIZACION-CONTEO-R2-v3.json";
export const SELLO="66101db6d133507d6c30c02d2d55e0c7ff3deb24793ac53c5acb482e4cc1b586";
export const CANDIDATA="af49db02c47c8ab3a2d7cb18b414fcd874aaf3c897ca9a40e9ad48a7a6d54a47";
type Slot={id:string;sha256:string;body:string;controlV6Sha256:string;controlV6Tokens:number};
export async function prepararPlanE3():Promise<Slot[]>{
 const bytes=readFileSync(PLAN);if(hashR2(bytes)!==SELLO||hashR2(cargarR2().b)!==CANDIDATA)throw Error("SELLO_INVALIDO");
 const p=JSON.parse(bytes.toString("utf8")) as {modelo:string;costoHistorico:Omit<Slot,"body">[];limites:{conteos:number}};
 const slots=(await prepararCostoHistoricoR2()).map(x=>({id:x.id,sha256:x.sha256,body:JSON.stringify(x.cuerpo),controlV6Sha256:x.controlV6Sha256,controlV6Tokens:x.controlV6Tokens}));
 if(p.modelo!==MODELO||p.limites.conteos!==MAX||slots.length!==MAX||new Set(slots.map(x=>x.sha256)).size!==MAX||slots.reduce((n,x)=>n+x.controlV6Tokens,0)!==V6)throw Error("PLAN_INVALIDO");
 for(const [i,x] of slots.entries()){const q=p.costoHistorico[i];if(!q||q.id!==x.id||q.sha256!==x.sha256||q.controlV6Sha256!==x.controlV6Sha256||q.controlV6Tokens!==x.controlV6Tokens||hashR2(x.body)!==x.sha256)throw Error("CUERPO_NO_CONGELADO");}
 return slots;
}
export type Activacion={activa:boolean;modelo:string;autorizacion:string;fraseDelPropietario:string;planSha256:string;candidataSha256:string;presupuestoAdicional:number;maxSolicitudes:number;reintentos:number;generaciones:number;pausaMs:number;commitCongelacion:string;cuotaVerificada:string;politica:string;facturacion:string;puerta:{controlV6:number;maximo:number;regla:string};paradas:string[];cuota:PoliticaConteo;ciOffline:{run:number;commit:string;conclusion:string}};
export function validarActivacion(m:Activacion,c:{ref:string|undefined;intento:string|undefined;parent:string;diff:string[];existia:boolean;ahora:number}){
 if(c.ref!=="refs/heads/diagnostico-r2-real"||c.intento!=="1"||c.existia||c.diff.length!==1||c.diff[0]!==ACTIVACION||m.commitCongelacion!==c.parent||m.ciOffline.commit!==c.parent||m.ciOffline.conclusion!=="success"||!Number.isSafeInteger(m.ciOffline.run))throw Error("ACTIVACION_NO_UNICA");
 if(!m.activa||m.modelo!==MODELO||m.autorizacion!==AUTORIZACION||m.fraseDelPropietario!=="Autorizo R2-CONTEO-52"||m.planSha256!==SELLO||m.candidataSha256!==CANDIDATA||m.presupuestoAdicional!==0||m.maxSolicitudes!==MAX||m.reintentos!==0||m.generaciones!==0||m.pausaMs!==1000||m.puerta.controlV6!==V6||m.puerta.maximo!==PUERTA||m.politica!=="FREE-TIER-PERMANENTE"||m.facturacion!=="no activar"||!m.cuotaVerificada.trim()||m.cuotaVerificada.includes("COMPLETAR")||JSON.stringify(m.paradas)!==JSON.stringify(["cualquier HTTP distinto de 200","huella de cuerpo distinta","tokens no enteros"]))throw Error("ACTIVACION_INVALIDA");
 verificarCuotaConteo(m.cuota,c.ahora,MAX);
}
type Fila=Omit<Slot,"body">&{estado:"pendiente"|"iniciada"|"valida"|"fallida";http:number|null;tokens:number|null;ms:number|null;respuesta:string|null};
export type Estado={modelo:string;planSha256:string;solicitudes:number;validas:number;generaciones:0;reintentos:0;parada:string|null;filas:Fila[];resumen:null|{v6:number;r2b:number;variacionPct:number;maximo:number;margen:number;puerta:boolean;desviacionEstimacionPct:number;consultaAuditor:boolean}};
export async function ejecutarE3(o:{autorizacion:string;cuota:PoliticaConteo;ahora:()=>number;esperar:(ms:number)=>Promise<void>;transporte:(body:string)=>Promise<Response>;guardar:(e:Estado)=>void}){
 if(o.autorizacion!==AUTORIZACION)throw Error("NO_AUTORIZADO");
 const cuota=structuredClone(o.cuota);verificarCuotaConteo(cuota,o.ahora(),MAX);
 const plan=await prepararPlanE3();
 const filas:Fila[]=plan.map(({id,sha256,controlV6Sha256,controlV6Tokens})=>({id,sha256,controlV6Sha256,controlV6Tokens,estado:"pendiente",http:null,tokens:null,ms:null,respuesta:null}));
 let solicitudes=0,parada:string|null=null,resumen:Estado["resumen"]=null;
 const estado=():Estado=>({modelo:MODELO,planSha256:SELLO,solicitudes,validas:filas.filter(f=>f.estado==="valida").length,generaciones:0,reintentos:0,parada,filas:structuredClone(filas),resumen:structuredClone(resumen)});
 const guardar=()=>o.guardar(estado());guardar();
 for(const [i,x] of plan.entries()){
  try{if(i)await o.esperar(1000);verificarCuotaConteo(cuota,o.ahora(),MAX-i);}catch{parada="CUOTA_NO_VIGENTE";break;}
  if(solicitudes>=MAX||hashR2(x.body)!==x.sha256){parada="LIMITE_O_HUELLA";break;}
  const f=filas[i],inicio=o.ahora();f.estado="iniciada";solicitudes++;guardar();
  try{
   const r=await o.transporte(x.body);f.http=r.status;f.respuesta=await r.text();
   if(r.status!==200)throw Error("HTTP_"+r.status);
   const j=JSON.parse(f.respuesta);
   if(!Number.isSafeInteger(j.totalTokens)||j.totalTokens<1||j.candidates!==undefined)throw Error("CONTEO_INVALIDO");
   f.tokens=j.totalTokens;f.estado="valida";
   if(j.totalTokens>8192){parada="MARGEN_TPM_SUPERADO";break;}
   if(filas.reduce((n,y)=>n+(y.tokens??0),0)>PUERTA){parada="PUERTA_COSTO_SUPERADA";break;}
  }catch(e){f.estado="fallida";parada=e instanceof Error&&/^(HTTP_\d+|CONTEO_INVALIDO)$/.test(e.message)?e.message:"TRANSPORTE_O_RESPUESTA_INVALIDA";break;}
  finally{f.ms=o.ahora()-inicio;guardar();}
 }
 if(filas.every(f=>f.estado==="valida")){
  const r2b=filas.reduce((n,f)=>n+f.tokens!,0),desviacionEstimacionPct=100*(r2b-ESTIMADO)/ESTIMADO;
  resumen={v6:V6,r2b,variacionPct:100*(r2b-V6)/V6,maximo:PUERTA,margen:PUERTA-r2b,puerta:r2b<=PUERTA,desviacionEstimacionPct,consultaAuditor:r2b>PUERTA||Math.abs(desviacionEstimacionPct)>3};
  if(resumen.consultaAuditor&&!parada)parada="DESVIACION_ESTIMACION";
 }
 guardar();return estado();
}
export async function crearTransporteE3(o:{clave:string;cuota:PoliticaConteo;ahora:()=>number;solicitar:typeof fetch}){
 if(!o.clave||!o.clave.endsWith("pErg"))throw Error("CLAVE_NO_COINCIDE");
 const q=structuredClone(o.cuota);verificarCuotaConteo(q,o.ahora(),MAX);
 const plan=await prepararPlanE3();let n=0;
 return async(body:string)=>{
  if(n>=MAX||hashR2(body)!==plan[n].sha256)throw Error("CUERPO_FUERA_DE_ORDEN_O_DUPLICADO");
  verificarCuotaConteo(q,o.ahora(),MAX-n);n++;
  const r=await o.solicitar(ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":o.clave},body:JSON.stringify({generateContentRequest:{model:"models/"+MODELO,...JSON.parse(body)}}),redirect:"error",cache:"no-store",signal:AbortSignal.timeout(20000)});
  const t=await r.text();if(t.includes(o.clave))return new Response("RESPUESTA_REDACTADA_POR_SECRETO",{status:502});
  return new Response(t,{status:r.status});
 };
}
