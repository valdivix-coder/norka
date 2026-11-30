// AG01A-CONT-01. Solo reanuda el checkpoint original adjudicado; transporte inyectado.
// No cambia prompts, oráculos, mediciones ni las paradas de posiciones nuevas.
import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {contratoInternoV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {cargarDiagnostico,ejecutarDiagnostico,medirDiagnostico,verificarCuotaDiagnostico,type CuotaDiagnostico} from "./diagnostico";
import {crearTransporteDiagnostico,validarConteoDiagnostico,type ConteoDiagnostico} from "./transporte-diagnostico";

export const AUTORIZACION_CONTINUIDAD="AG01A-CONT-01-48-pendientes-100-acumulados";
export const ZIP_ORIGINAL="docs/inteligencia/adjudicacion-ag01a/originales/15336114367.zip";
export const HASH_ZIP="8160e8191fa2856a20c60e7a0100b57d9d1f710d365d2d753306fe57dcbd098f";
export const HASH_DIAGNOSTICO="9015a8d2594e7fb153bfe8b1ccc599084da753ec2e913ebf449fceb5fead2cd4";
export const HASH_CONTEO="0c65619bf42d42752119351626cd30db58eb62e85e98ebb488035fb36256e969";
export const huella=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex");
type Estado=Awaited<ReturnType<typeof ejecutarDiagnostico>>;
type Intento=Estado["filas"][number]["intentos"][number];
export type Checkpoint={diagnostico:Buffer;conteo:Buffer};
export function leerCheckpointOriginal():Checkpoint{
 if(huella(readFileSync(ZIP_ORIGINAL))!==HASH_ZIP)throw Error("ZIP_ORIGINAL_ALTERADO");
 const extraer=(p:string)=>execFileSync("python3",["-c","import zipfile,sys;sys.stdout.buffer.write(zipfile.ZipFile(sys.argv[1]).read(sys.argv[2]))",ZIP_ORIGINAL,p]);
 return {diagnostico:extraer("diagnostico-generativo-real.json"),conteo:extraer("conteo-diagnostico-real.json")};
}
export function validarCheckpoint(c:Checkpoint){
 if(huella(c.diagnostico)!==HASH_DIAGNOSTICO||huella(c.conteo)!==HASH_CONTEO)throw Error("CHECKPOINT_O_CONTEO_ALTERADO");
 const original=JSON.parse(c.diagnostico.toString("utf8")) as {estado:Estado};
 const conteo=JSON.parse(c.conteo.toString("utf8")) as ConteoDiagnostico;
 const slots=cargarDiagnostico(),max=validarConteoDiagnostico(conteo),e=original.estado;
 if(e.solicitudes!==2||e.validas!==2||e.paresCompletos!==1||e.parada!=="AG01A:candidata:ALERTA"||e.filas.length!==50)throw Error("CHECKPOINT_NO_ES_AG01A");
 for(const [i,s] of slots.entries()){
  const f=e.filas[i];
  if(f.id!==s.id||f.brazo!==s.brazo||f.sha256!==s.sha256||huella(s.body)!==s.sha256)throw Error("CHECKPOINT_FUERA_DE_ORDEN");
  if(i<2){
   if(f.id!=="AG01A"||f.estado!=="valida"||f.intentos.length!==1||f.intentos[0].http!==200||f.intentos[0].resultado!=="valida")throw Error("RESPUESTA_AG01A_ALTERADA");
  }else if(f.estado!=="no_ejecutada"||f.intentos.length||f.medicion)throw Error("CHECKPOINT_NO_ES_ORIGINAL");
 }
 return {estado:structuredClone(e),conteo,max,slots};
}
export function crearTransporteContinuacion(o:Parameters<typeof crearTransporteDiagnostico>[0]){
 const base=crearTransporteDiagnostico(o),permitidos=new Set(cargarDiagnostico().slice(2).map(x=>x.sha256));
 let intentos=0;
 return async(cuerpo:string)=>{
  if(!permitidos.has(huella(cuerpo)))throw Error("POSICION_NO_PENDIENTE");
  if(intentos>=96)throw Error("LIMITE_RESIDUAL");
  verificarCuotaDiagnostico(o.cuota,o.ahora());
  intentos++;
  return base(cuerpo);
 };
}
export async function ejecutarContinuacion(o:{checkpoint:Checkpoint;autorizacion:string;cuota:CuotaDiagnostico|null;ahora:()=>number;esperar:(ms:number)=>Promise<void>;transporte:(cuerpo:string)=>Promise<Response>;progreso:(e:Estado)=>void}){
 if(o.autorizacion!==AUTORIZACION_CONTINUIDAD)throw Error("CONTINUIDAD_NO_AUTORIZADA");
 const {estado:origen,slots,max}=validarCheckpoint(o.checkpoint);
 const lim=verificarCuotaDiagnostico(o.cuota,o.ahora());
 if(o.cuota!.maxEntradaVerificada!==max)throw Error("MAXIMO_ENTRADA_NO_COINCIDE");
 const filas=structuredClone(origen.filas),primeras=JSON.stringify(filas.slice(0,2));
 let solicitudes=2,parada:string|null=null;
 const guardar=()=>{
  if(JSON.stringify(filas.slice(0,2))!==primeras)throw Error("AG01A_NO_CONSERVADO");
  const e:Estado={filas:structuredClone(filas),solicitudes,parada,validas:filas.filter(f=>f.estado==="valida").length,paresCompletos:slots.filter((_,i)=>i%2===0&&filas[i].estado==="valida"&&filas[i+1].estado==="valida").length};
  o.progreso(structuredClone(e));return e;
 };
 guardar();
 for(let i=2;i<slots.length;i++){
  const s=slots[i],f=filas[i];
  if(huella(s.body)!==s.sha256){parada=s.id+":huella";break;}
  for(let k=0;k<2;k++){
   if(solicitudes>=lim.maxIntentos||solicitudes-2>=96){parada=s.id+":limite";break;}
   await o.esperar(lim.pausaMs);
   // Evidencia de cuota expirada durante ejecución detiene antes de reservar otro intento.
   try{verificarCuotaDiagnostico(o.cuota,o.ahora());}catch{parada=s.id+":CUOTA_NO_VIGENTE";break;}
   const inicio=o.ahora(),a:Intento={http:null,ms:0,msRespuesta:null,resultado:"iniciado",tokensEntrada:null,tokensSalida:null,tokensRazonamiento:null,textoBruto:null};
   f.intentos.push(a);solicitudes++;guardar();
   try{
    const res=await o.transporte(s.body);a.http=res.status;a.textoBruto=await res.text();a.msRespuesta=o.ahora()-inicio;
    const j=(()=>{try{return JSON.parse(a.textoBruto!);}catch{return null;}})();
    const tok=(v:unknown)=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=0?v:null;
    a.tokensEntrada=tok(j?.usageMetadata?.promptTokenCount);a.tokensSalida=tok(j?.usageMetadata?.candidatesTokenCount);a.tokensRazonamiento=tok(j?.usageMetadata?.thoughtsTokenCount);
    if(!res.ok)throw Error("HTTP_"+res.status);
    if(j?.candidates?.[0]?.finishReason!=="STOP")throw Error("RESPUESTA_INVALIDA");
    const t=j.candidates[0].content?.parts?.filter((p:{thought?:boolean})=>!p.thought).map((p:{text?:string})=>p.text??"").join("");
    if(!t)throw Error("RESPUESTA_INVALIDA");
    const raw=contratoInternoV71.parse(JSON.parse(t));
    if(a.tokensEntrada===null||a.tokensSalida===null)throw Error("MEDICION_INCOMPLETA");
    f.medicion=medirDiagnostico(s,raw);f.estado="valida";a.resultado="valida";
    if(a.tokensEntrada>max)parada=s.id+":"+s.brazo+":TPM_NO_RESPALDADO";
    else if(f.medicion.alertas.length)parada=s.id+":"+s.brazo+":ALERTA";
    break;
   }catch(e){
    const causa=e instanceof Error&&/^(HTTP_\d+|RESPUESTA_INVALIDA|MEDICION_INCOMPLETA)$/.test(e.message)?e.message:e instanceof Error&&["TimeoutError","AbortError"].includes(e.name)&&a.http===null?"timeout":"RESPUESTA_O_EVALUACION_INVALIDA";
    a.resultado=causa;
    if(k===0&&(causa==="HTTP_503"||causa==="timeout"))continue;
    f.estado="fallida";parada=s.id+":"+s.brazo+":"+causa;break;
   }finally{a.ms=o.ahora()-inicio;guardar();}
  }
  if(parada)break;
 }
 return guardar();
}
