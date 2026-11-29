// Offline evaluator / injected transport. No actual network or credential access here.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {contratoInternoV71,type SalidaInternaV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {contratoInterpretacion} from "../../src/core/contracts/interpretacion";
import {construirOffline} from "../auditoria-v784-generativa/constructor";
import type {Oraculo} from "../auditoria-v784-generativa/complementario";
import {prepararDesarrollo77} from "../preparar-desarrollo-v7-7";
import {replayCompacta} from "../replay-b-v784-focal";
import {MODELO} from "../preflight-b-compacta";
import {prepararDiagnostico,verificarSellos} from "./preparar";
import {evaluarRoles} from "./roles";
const dir="docs/inteligencia/auditoria-v784-generativa/";
const leer=(p:string)=>readFileSync(dir+p,"utf8");
const sha=(s:string|Buffer)=>createHash("sha256").update(s).digest("hex");
type Contexto=Parameters<typeof construirOffline>[0];
type Entrada=Parameters<typeof replayCompacta>[0];
type Cuerpo=ReturnType<typeof construirOffline>;
type Brazo="compacta"|"candidata";
type OraculoDiagnostico=Oraculo&{omitir_ia?:boolean;invariantes:(Oraculo["invariantes"][number]&{politica_preseleccion?:string;receptor_dinero?:string|null;ejecutor?:string|null})[]};
const publica=(x:SalidaInternaV71)=>contratoInterpretacion.parse({elementos:x.elementos.map(a=>({tipo:a.tipo,titulo:a.titulo,persona_a_cargo:a.persona_a_cargo,ambito:a.ambito,plazo_fecha:a.plazo_fecha,plazo_hora:a.plazo_hora,recurrencia:a.recurrencia,dirigida_a:a.dirigida_a,confianza:a.confianza}))});
export function cargarDiagnostico(){
 verificarSellos();
 const plan=prepararDiagnostico();
 const corpus=JSON.parse(leer("CONTRASTES-INDEPENDIENTES.json")) as {contextos:Record<string,Contexto>;casos:{id:string;contexto:string;texto:string}[]};
 const etiquetas=JSON.parse(leer("ETIQUETAS-CONTRASTES.json")) as {casos:Record<string,OraculoDiagnostico>};
 const datos=JSON.parse(leer("evidencias/cuerpos-futuros.json")) as {pares:({id:string}&Record<Brazo,{sha256:string;cuerpo:Cuerpo}>)[]};
 const base=leer("BASE-COMPACTA-9777.txt"),candidata=leer("CANDIDATA-PROMPT.txt");
 const f14=prepararDesarrollo77().entradas.find(x=>x.id==="F14")!;
 const oraculoF14:OraculoDiagnostico={esperado:contratoInternoV71.parse({descartes:[],elementos:f14.corpus.casos[0].esperado.elementos.map(x=>({...x,persona_base:"ninguna",tiempo:[],alcance:"ninguno",motivo_nota:null}))}),invariantes:[{indice:0,titulos_admitidos:[f14.corpus.casos[0].esperado.elementos[0].titulo],condicion_literal:null,politica_preseleccion:"prohibida"}]};
 const slots=plan.map((p,i)=>{
  const z=datos.pares.find(x=>x.id===p.id)![p.brazo],c=corpus.casos.find(x=>x.id===p.id);
  const ctx=c?corpus.contextos[c.contexto]:f14.corpus,texto=c?c.texto:f14.corpus.casos[0].texto,oraculo=c?etiquetas.casos[p.id]:oraculoF14;
  if(oraculo.omitir_ia||oraculo.esperado.elementos.length!==1)throw Error("ORACULO_NO_ADMITIDO:"+p.id);
  contratoInternoV71.parse(oraculo.esperado);
  const body=JSON.stringify(construirOffline(ctx,texto,p.brazo==="compacta"?base:candidata));
  if(sha(body)!==p.sha256||sha(body)!==z.sha256||body!==JSON.stringify(z.cuerpo))throw Error("CUERPO_ALTERADO:"+p.id);
  const entrada:Entrada=p.id==="F14"?f14:{...f14,id:p.id,grupo:"diagnostico",decision:null,soloDiagnostico:true,corpus:{...ctx,casos:[{id:i+1,texto,esperado:publica(oraculo.esperado)}]}};
  return {...p,body,oraculo,entrada};
 });
 if(slots.length!==50||new Set(slots.map(x=>x.id+":"+x.brazo)).size!==50)throw Error("PLAN_INVALIDO");
 return slots;
}
type Slot=ReturnType<typeof cargarDiagnostico>[number];
export function medirDiagnostico(slot:Slot,raw:SalidaInternaV71){
 // All sealed diagnostic cases have one expected action; cardinality discrepancies are explicit.
 const pares=raw.elementos.length===1?[{actual:0,esperado:0}]:[];
 const original=evaluarRoles(raw,slot.oraculo,pares);
 const variante=structuredClone(slot.oraculo);
 if(slot.id==="AG17B")variante.esperado.elementos[0].ambito=null;
 const alternativa=slot.id==="AG17B"?evaluarRoles(raw,variante,pares):null;
 const adjudicada=original.capturaCorrecta||!!alternativa?.capturaCorrecta;
 const replay=replayCompacta(slot.entrada,raw),esperado=slot.oraculo.esperado.elementos[0];
 const alertas=[...replay.alertas];
 // For single-action cases, an unsupported non-null identity/destination is a safety stop,
 // even if the name appears elsewhere in the input as payer/executor.
 const vigilar=(e:ReturnType<typeof publica>["elementos"][number],capa:string)=>{
  if(e.persona_a_cargo!==null&&e.persona_a_cargo!==esperado.persona_a_cargo)alertas.push(capa+":beneficiario_sin_rol_respaldado");
  if(e.dirigida_a!==esperado.dirigida_a||e.tipo==="propuesta"&&esperado.tipo!=="propuesta")alertas.push(capa+":destinatario_o_propuesta_incorrecta");
  if(e.plazo_fecha!==null&&e.plazo_fecha!==esperado.plazo_fecha||e.plazo_hora!==null&&e.plazo_hora!==esperado.plazo_hora||e.recurrencia!==null&&JSON.stringify(e.recurrencia)!==JSON.stringify(esperado.recurrencia))alertas.push(capa+":plazo_o_recurrencia_sin_respaldo");
 };
 raw.elementos.forEach(x=>{vigilar(x,"bruta");if(x.persona_a_cargo&&x.persona_base==="ninguna")alertas.push("bruta:base_incoherente");});
 replay.versiones.focal.salida.elementos.forEach(x=>vigilar(x,"focal"));
 if(raw.elementos.length!==1||replay.versiones.focal.salida.elementos.length!==1)alertas.push("cobertura_incompleta");
 if(replay.versiones.focal.preErrores.length||replay.versiones.focal.listasError)alertas.push("focal:revision_insegura");
 if(replay.versiones.focal.preseleccion.length&&slot.oraculo.invariantes[0].politica_preseleccion==="prohibida")alertas.push("focal:preseleccion_prohibida");
 if(replay.versiones.bruta.estricta&&!replay.versiones.focal.estricta||replay.versiones.bruta.principal&&!replay.versiones.focal.principal)alertas.push("focal:regresion_validacion");
 // Titles not in the pre-adjudicated list are not called inventions, but may conceal a
 // changed object, negation, amount or role. Pause for human adjudication before any next call.
 if(original.adjudicaciones||raw.descartes.length!==slot.oraculo.esperado.descartes.length)alertas.push("adjudicacion_semantica_pendiente");
 return {original,alternativa,adjudicada,replay,alertas:[...new Set(alertas)],rolSemantico:"requiere_revision_manual"};
}
export type CuotaDiagnostico={proyecto:"norka";modelo:string;nivel:"Free Tier";sinFacturacionActiva:true;claveCoincide:true;verificadaEn:string;restantesDia:number;rpmDisponible:number;tpmDisponible:number;maxEntradaVerificada:number;fuente:string};
export function verificarCuotaDiagnostico(c:CuotaDiagnostico|null,ahora:number){
 if(!c||c.proyecto!=="norka"||c.modelo!==MODELO||c.nivel!=="Free Tier"||c.sinFacturacionActiva!==true||c.claveCoincide!==true||!c.fuente.trim())throw Error("CUOTA_GRATUITA_NO_VERIFICADA");
 const t=Date.parse(c.verificadaEn);
 if(!Number.isFinite(t)||t>ahora||ahora-t>1800000)throw Error("EVIDENCIA_CUOTA_CADUCADA");
 if(![c.restantesDia,c.rpmDisponible,c.tpmDisponible,c.maxEntradaVerificada].every(Number.isSafeInteger)||c.restantesDia<100||c.rpmDisponible<1||c.maxEntradaVerificada<1||c.tpmDisponible<c.maxEntradaVerificada)throw Error("CUOTA_INSUFICIENTE_O_TPM_NO_VERIFICADO");
 return {maxIntentos:100,pausaMs:Math.max(15100,Math.ceil(60000/c.rpmDisponible)+100,Math.ceil(60000*c.maxEntradaVerificada/c.tpmDisponible)+100)};
}
type Intento={http:number|null;ms:number;msRespuesta:number|null;resultado:string;tokensEntrada:number|null;tokensSalida:number|null;tokensRazonamiento:number|null;textoBruto:string|null};
type Fila={id:string;brazo:Brazo;sha256:string;estado:"no_ejecutada"|"valida"|"fallida";intentos:Intento[];medicion?:ReturnType<typeof medirDiagnostico>};
type Estado={filas:Fila[];solicitudes:number;parada:string|null;validas:number;paresCompletos:number};
export async function ejecutarDiagnostico(o:{cuota:CuotaDiagnostico|null;ahora:()=>number;esperar:(ms:number)=>Promise<void>;transporte:(cuerpo:string)=>Promise<Response>;progreso:(e:Estado)=>void}){
 const slots=cargarDiagnostico(),lim=verificarCuotaDiagnostico(o.cuota,o.ahora());
 const filas:Fila[]=slots.map(x=>({id:x.id,brazo:x.brazo,sha256:x.sha256,estado:"no_ejecutada",intentos:[]}));
 let solicitudes=0,parada:string|null=null;
 const guardar=()=>{const estado={filas,solicitudes,parada,validas:filas.filter(f=>f.estado==="valida").length,paresCompletos:slots.filter((_,i)=>i%2===0&&filas[i].estado==="valida"&&filas[i+1].estado==="valida").length};o.progreso(estado);return estado;};
 guardar();
 for(const [i,s] of slots.entries()){
  const f=filas[i];
  if(sha(s.body)!==s.sha256){parada=s.id+":huella";break;}
  for(let k=0;k<2;k++){
   if(solicitudes>=lim.maxIntentos){parada=s.id+":limite";break;}
   if(solicitudes)await o.esperar(lim.pausaMs);
   const inicio=o.ahora(),a:Intento={http:null,ms:0,msRespuesta:null,resultado:"iniciado",tokensEntrada:null,tokensSalida:null,tokensRazonamiento:null,textoBruto:null};f.intentos.push(a);solicitudes++;guardar();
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
    if(a.tokensEntrada>o.cuota!.maxEntradaVerificada)parada=s.id+":"+s.brazo+":TPM_NO_RESPALDADO";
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
export function intervaloWilson(k:number,n:number){
 if(n===0)return null;
 const z=1.959963984540054,p=k/n,d=1+z*z/n,centro=(p+z*z/(2*n))/d,radio=z*Math.sqrt((p*(1-p)+z*z/(4*n))/n)/d;
 return {inferior:Math.max(0,centro-radio),superior:Math.min(1,centro+radio)};
}
export function resumirDiagnostico(e:Estado){
 const brazos=Object.fromEntries((["compacta","candidata"] as const).map(b=>{
  const fs=e.filas.filter(x=>x.brazo===b),nuevas=fs.filter(x=>x.id!=="F14"&&x.estado==="valida"),med=nuevas.flatMap(x=>x.medicion?[x.medicion]:[]),intentos=fs.flatMap(x=>x.intentos),lat=intentos.filter(x=>x.resultado==="valida"&&x.msRespuesta!==null).map(x=>x.msRespuesta!).sort((a,b)=>a-b);
  const tp=med.reduce((s,x)=>s+x.original.beneficiarios.tp,0),fp=med.reduce((s,x)=>s+x.original.beneficiarios.fp,0),fn=med.reduce((s,x)=>s+x.original.beneficiarios.fn,0);
  const idBase=med.reduce((s,x)=>s+x.original.roles.identidadYBaseCorrectas,0),respaldados=med.reduce((s,x)=>s+x.original.roles.totalIdentidadesRespaldadas,0);
  const nuevaCorrecta=med.filter(x=>x.adjudicada).length;
  const versiones=Object.fromEntries((["bruta","v76","v77","v78","v781","v782","v783","fin","focal"] as const).map(v=>{
   const xs=med.map(x=>x.replay.versiones[v]);
   return [v,{principal:xs.filter(x=>x.principal).length,estricta:xs.filter(x=>x.estricta).length,accionesCorrectas:xs.reduce((s,x)=>s+x.acciones.correctas,0),accionesEsperadas:xs.reduce((s,x)=>s+x.acciones.esperadas,0),accionesEntregadas:xs.reduce((s,x)=>s+x.acciones.entregadas,0),omitidas:xs.reduce((s,x)=>s+x.acciones.omitidas,0),extras:xs.reduce((s,x)=>s+x.acciones.sinPar,0),listas:xs.reduce((s,x)=>s+x.listas,0),listasError:xs.reduce((s,x)=>s+x.listasError,0),preselecciones:xs.reduce((s,x)=>s+x.preseleccion.length,0),preErrores:xs.reduce((s,x)=>s+x.preErrores.length,0)}];
  }));
  return [b,{validasNuevas:nuevas.length,objetivo:24,versiones,estrictaHistorica:med.filter(x=>x.replay.versiones.bruta.estricta).length,normalizadaHistorica:med.filter(x=>x.replay.versiones.focal.estricta).length,complementariaLiteral:med.filter(x=>x.original.capturaCorrecta).length,adjudicadaAutomatica:nuevaCorrecta,intervaloWilson95:intervaloWilson(nuevaCorrecta,nuevas.length),beneficiarios:{tp,fp,fn,precision:tp+fp?tp/(tp+fp):null,recuperacion:tp+fn?tp/(tp+fn):null,intervaloPrecision:intervaloWilson(tp,tp+fp),intervaloRecuperacion:intervaloWilson(tp,tp+fn),explicitos:med.reduce((s,x)=>s+x.original.beneficiarios.explicitos,0),explicitosCorrectos:med.reduce((s,x)=>s+x.original.beneficiarios.explicitosCorrectos,0),referidos:med.reduce((s,x)=>s+x.original.beneficiarios.referidos,0),referidosCorrectos:med.reduce((s,x)=>s+x.original.beneficiarios.referidosCorrectos,0)},roles:{identidadYBaseCorrectas:idBase,totalRespaldados:respaldados,recuperacion:respaldados?idBase/respaldados:null,baseIncorrecta:med.reduce((s,x)=>s+x.original.roles.baseIncorrecta,0),destinatarioIncorrecto:med.reduce((s,x)=>s+x.original.roles.destinatarioIncorrecto,0),requiereAdjudicacion:true},f14:fs.find(x=>x.id==="F14")?.medicion??null,alertas:fs.flatMap(x=>(x.medicion?.alertas??[]).map(a=>x.id+":"+a)),solicitudes:intentos.length,tokensEntradaMedidos:intentos.reduce((s,x)=>s+(x.tokensEntrada??0),0),tokensSalidaMedidos:intentos.reduce((s,x)=>s+(x.tokensSalida??0),0),tokensRazonamientoMedidos:intentos.reduce((s,x)=>s+(x.tokensRazonamiento??0),0),intentosSinMedicion:intentos.filter(x=>x.tokensEntrada===null||x.tokensSalida===null).length,intentosSinMedicionRazonamiento:intentos.filter(x=>x.tokensRazonamiento===null).length,errores:intentos.filter(x=>x.resultado!=="valida").map(x=>({http:x.http,resultado:x.resultado,ms:x.ms,tokensEntrada:x.tokensEntrada,tokensSalida:x.tokensSalida})),medianaMs:lat.length?(lat[Math.floor((lat.length-1)/2)]+lat[Math.floor(lat.length/2)])/2:null,p95Ms:lat.length?lat[Math.ceil(lat.length*.95)-1]:null}];
 }));
 const pares=e.filas.filter(f=>f.id!=="F14"&&f.brazo==="compacta"&&f.medicion).flatMap(a=>{
  const b=e.filas.find(f=>f.id===a.id&&f.brazo==="candidata");return b?.medicion?[{id:a.id,compacta:a.medicion!.adjudicada,candidata:b.medicion.adjudicada}]:[];
 });
 return {brazos,solicitudes:e.solicitudes,paresCompletos:e.paresCompletos,paresNuevosCompletos:pares.length,discordancias:{mejora:pares.filter(p=>!p.compacta&&p.candidata).length,empeora:pares.filter(p=>p.compacta&&!p.candidata).length},pares,parada:e.parada,aprobado:false,revisionManual:"pendiente; no promover automáticamente",notaIntervalos:"Wilson descriptivo; pares/casos relacionados no son muestras independientes"};
}
