// Conteo R1-A1: único endpoint permitido, sin generación. No se ejecuta al importar.
import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {hashR1,prepararCuerposR1,prepararF14R1,prepararCostoHistoricoR1,rutaR1} from "./preparar";
import {MODELO} from "../preflight-b-compacta";
import {validarCheckpoint,leerCheckpointOriginal} from "../v784-estructural/continuacion-ag01a";
export const BASE="17f9ae0ee4906367f2d9e69d6071ac298dc0aeb3";
export const AUTORIZACION="R1-A1-100-countTokens-solo-sinteticos";
export const ENDPOINT="https://generativelanguage.googleapis.com/v1beta/models/"+MODELO+":countTokens";
const ruta=rutaR1+"preparacion-a1/MANIFIESTO-EXPERIMENTAL.json";
type Slot={id:string;brazo:string;sha256:string};
export type CuotaHistorica={proyecto:"norka";modelo:string;nivel:"Free Tier";sinFacturacionActiva:true;claveCoincide:true;verificadaEn:string;restantesDia:number;rpmDisponible:number;tpmDisponible:number;fuente:string};
export type PoliticaConteo={politica:"FREE-TIER-PERMANENTE-COUNT-V1";proyecto:"norka";modelo:string;nivel:"Free Tier";sinFacturacionActiva:true;declaradaEn:string;fuente:string;presupuestoAdicional:0};
export type Cuota=CuotaHistorica|PoliticaConteo;
export function verificarCuotaConteo(c:Cuota|null,ahora:number,pendientes=100){
 // countTokens is not inference and is not billed; do not invent a remaining inference quota.
 // Permanent owner policy, actual API rate-limit errors still stop the run.
 if(c&&"politica" in c){
  const t=Date.parse(c.declaradaEn);
  if(c.politica!=="FREE-TIER-PERMANENTE-COUNT-V1"||c.proyecto!=="norka"||c.modelo!==MODELO||c.nivel!=="Free Tier"||c.sinFacturacionActiva!==true||c.presupuestoAdicional!==0||!c.fuente.trim()||!Number.isFinite(t)||t>ahora||!Number.isSafeInteger(pendientes)||pendientes<1||pendientes>100)throw Error("POLITICA_CONTEO_INVALIDA");
  return 1000;
 }
 if(!c||c.proyecto!=="norka"||c.modelo!==MODELO||c.nivel!=="Free Tier"||c.sinFacturacionActiva!==true||c.claveCoincide!==true||!c.fuente.trim())throw Error("CUOTA_GRATUITA_NO_VERIFICADA");
 const t=Date.parse(c.verificadaEn);
 if(!Number.isFinite(t)||t>ahora||ahora-t>1800000)throw Error("CUOTA_CADUCADA");
 if(![c.restantesDia,c.rpmDisponible,c.tpmDisponible,pendientes].every(Number.isSafeInteger)||pendientes<1||pendientes>100||c.restantesDia<pendientes||c.rpmDisponible<1||c.tpmDisponible<8192)throw Error("CUOTA_INSUFICIENTE");
 return Math.max(15100,Math.ceil(60000/c.rpmDisponible)+100,Math.ceil(60000*8192/c.tpmDisponible)+100);
}
export async function prepararPlanConteo(){
 const m=JSON.parse(readFileSync(ruta,"utf8")) as {modelo:string;proveedorAutorizado:boolean;presupuestoAdicional:number;archivosVinculados:string[];ordenGenerativo:Slot[];conteosNuevos:Slot[];reutilizacionF14:{sha256:string;tokens:number};controlV6:{tokens:number}};
 const blob=(p:string)=>execFileSync("git",["rev-parse",BASE+":"+p],{encoding:"utf8"}).trim();
 for(const p of [ruta,...m.archivosVinculados]){
  if(execFileSync("git",["hash-object",p],{encoding:"utf8"}).trim()!==blob(p))throw Error("SELLO_INVALIDO:"+p);
 }
 if(m.modelo!==MODELO||m.proveedorAutorizado!==false||m.presupuestoAdicional!==0||m.ordenGenerativo.length!==50||m.conteosNuevos.length!==100||m.controlV6.tokens!==145334)throw Error("MANIFIESTO_INVALIDO");
 const focal=prepararCuerposR1(),f14=prepararF14R1(),hist=await prepararCostoHistoricoR1();
 const todos=[...focal,...f14,...hist].map(x=>({id:x.id,brazo:x.brazo,sha256:x.sha256,body:JSON.stringify(x.cuerpo)}));
 for(const x of todos)if(hashR1(x.body)!==x.sha256)throw Error("CUERPO_INVALIDO");
 const viejo=validarCheckpoint(leerCheckpointOriginal()).conteo.filas.find(x=>x.id==="F14"&&x.brazo==="candidata");
 if(!viejo||viejo.tokens!==3018||viejo.tokens!==m.reutilizacionF14.tokens||viejo.sha256!==f14[0].sha256||viejo.sha256!==m.reutilizacionF14.sha256)throw Error("F14_NO_COMPARABLE");
 if(hist.length!==52||hist.reduce((n,x)=>n+x.controlV6Tokens,0)!==145334)throw Error("V6_NO_COMPARABLE");
 const plan=m.conteosNuevos.map(s=>{const x=todos.find(x=>x.sha256===s.sha256&&x.id===s.id&&x.brazo===s.brazo);if(!x)throw Error("CUERPO_NO_CONGELADO:"+s.id);return x;});
 if(new Set(plan.map(x=>x.sha256)).size!==100||plan.some(x=>x.sha256===viejo.sha256))throw Error("DUPLICADO");
 for(const s of m.ordenGenerativo)if(!todos.some(x=>x.id===s.id&&x.brazo===s.brazo&&x.sha256===s.sha256))throw Error("ORDEN_NO_CONGELADO");
 return {plan,historicos:hist.map(x=>({id:x.id,sha256:x.sha256,controlV6Tokens:x.controlV6Tokens,controlV6Sha256:x.controlV6Sha256})),f14:{sha256:viejo.sha256,tokens:viejo.tokens},orden:m.ordenGenerativo,hashManifiesto:hashR1(readFileSync(ruta))};
}
type Plan=Awaited<ReturnType<typeof prepararPlanConteo>>;
type Fila=Slot&{estado:"pendiente"|"iniciada"|"valida"|"fallida";http:number|null;tokens:number|null;ms:number|null;respuesta:string|null};
export type EstadoConteo={modelo:string;endpoint:string;solicitudes:number;validas:number;generaciones:0;parada:string|null;filas:Fila[];resumen:null|{v6:number;r1:number;variacionPct:number;puerta:boolean;estructuralFocal:number;r1Focal:number;maxEntrada:number}};
export async function ejecutarConteo(o:{autorizacion:string;cuota:Cuota|null;ahora:()=>number;esperar:(ms:number)=>Promise<void>;transporte:(cuerpo:string)=>Promise<Response>;guardar:(e:EstadoConteo)=>void}){
 if(o.autorizacion!==AUTORIZACION)throw Error("NO_AUTORIZADO");
 const q=o.cuota?structuredClone(o.cuota):null;
 verificarCuotaConteo(q,o.ahora());
 const p=await prepararPlanConteo();
 return contarPlan(p,{...o,cuota:q});
}
async function contarPlan(p:Plan,o:{cuota:Cuota|null;ahora:()=>number;esperar:(ms:number)=>Promise<void>;transporte:(cuerpo:string)=>Promise<Response>;guardar:(e:EstadoConteo)=>void}){
 const filas:Fila[]=p.plan.map(({id,brazo,sha256})=>({id,brazo,sha256,estado:"pendiente",http:null,tokens:null,ms:null,respuesta:null}));
 let solicitudes=0,parada:string|null=null,resumen:EstadoConteo["resumen"]=null;
 const guardar=()=>{const e:EstadoConteo={modelo:MODELO,endpoint:"countTokens",solicitudes,validas:filas.filter(f=>f.estado==="valida").length,generaciones:0,parada,filas:structuredClone(filas),resumen};o.guardar(structuredClone(e));return e;};
 guardar();
 for(const [i,s] of p.plan.entries()){
  let pausa:number;try{pausa=verificarCuotaConteo(o.cuota,o.ahora(),100-i);if(i)await o.esperar(pausa);verificarCuotaConteo(o.cuota,o.ahora(),100-i);}catch{parada="CUOTA_NO_VIGENTE";break;}
  if(solicitudes>=100||hashR1(s.body)!==s.sha256){parada="LIMITE_O_HUELLA";break;}
  const f=filas[i],inicio=o.ahora();f.estado="iniciada";solicitudes++;guardar();
  try{
   const res=await o.transporte(s.body);f.http=res.status;f.respuesta=await res.text();
   if(!res.ok)throw Error("HTTP_"+res.status);
   const j=JSON.parse(f.respuesta);
   if(!Number.isSafeInteger(j.totalTokens)||j.totalTokens<1||j.candidates!==undefined)throw Error("CONTEO_INVALIDO");
   const tokens:number=j.totalTokens;f.tokens=tokens;f.estado="valida";
   if(tokens>8192){parada="MARGEN_TPM_SUPERADO";break;}
   const parcial=p.historicos.reduce((n,h)=>n+(filas.find(x=>x.sha256===h.sha256)?.tokens??0),0);
   if(parcial>159867){parada="PUERTA_COSTO_SUPERADA";break;}
  }catch(e){f.estado="fallida";parada=e instanceof Error&&/^(HTTP_\d+|CONTEO_INVALIDO)$/.test(e.message)?e.message:"TRANSPORTE_O_RESPUESTA_INVALIDA";break;}
  finally{f.ms=o.ahora()-inicio;guardar();}
 }
 if(!parada&&filas.every(x=>x.estado==="valida")){
  const tokens=(h:string)=>h===p.f14.sha256?p.f14.tokens:filas.find(f=>f.sha256===h)!.tokens!;
  const r1=p.historicos.reduce((n,h)=>n+tokens(h.sha256),0);
  resumen={v6:145334,r1,variacionPct:100*(r1-145334)/145334,puerta:r1<=159867,estructuralFocal:p.orden.filter(s=>s.id!=="F14"&&s.brazo==="estructural").reduce((n,s)=>n+tokens(s.sha256),0),r1Focal:p.orden.filter(s=>s.id!=="F14"&&s.brazo==="r1").reduce((n,s)=>n+tokens(s.sha256),0),maxEntrada:Math.max(p.f14.tokens,...filas.map(f=>f.tokens!))};
  if(!resumen.puerta)parada="PUERTA_COSTO_SUPERADA";
 }
 return guardar();
}
export async function crearTransporteConteo(o:{clave:string;cuota:Cuota;ahora:()=>number;solicitar:typeof fetch}){
 if(!o.clave||!o.clave.endsWith("pErg"))throw Error("CLAVE_NO_COINCIDE");
 const cuota=structuredClone(o.cuota);verificarCuotaConteo(cuota,o.ahora());
 const p=await prepararPlanConteo();let n=0;
 return async(body:string)=>{
  if(n>=100||hashR1(body)!==p.plan[n].sha256)throw Error("CUERPO_FUERA_DE_ORDEN_O_DUPLICADO");
  verificarCuotaConteo(cuota,o.ahora(),100-n);n++;
  return o.solicitar(ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":o.clave},body:JSON.stringify({generateContentRequest:{model:"models/"+MODELO,...JSON.parse(body)}}),redirect:"error",cache:"no-store",signal:AbortSignal.timeout(20000)});
 };
}
