import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {hashR2} from "../referentes-r2/preparar-r2";
import {prepararE4,type Estado,type Fila} from "../generativo-r2/ejecutor";
import {resumirE4} from "../generativo-r2/resumen";
import {inspeccionarV3} from "./evaluador";
export const ORIGINAL="docs/inteligencia/referentes-r2/diagnostico-real/e4/originales/15406674061.zip";
export const HASH_ORIGINAL="a0bddafd366b56daf51aeaef86f7c6a166e21aeaa718f094bd4b4d701878342d";
export type FilaV3=Omit<Fila,"medicion">&{medicion:ReturnType<typeof inspeccionarV3>|null};
export type EstadoV3=Omit<Estado,"filas">&{filas:FilaV3[]};
export function cargarHistorial(){
 if(hashR2(readFileSync(ORIGINAL))!==HASH_ORIGINAL)throw Error("ZIP_ALTERADO");
 const bytes=execFileSync("unzip",["-p",ORIGINAL,"checkpoint.json"]);
 if(hashR2(bytes)!=="fe6476662ae1c0b8fbce306d07b56cc2a214529816329fb4aa53c5c693b1ebde")throw Error("CHECKPOINT_ALTERADO");
 const c=JSON.parse(bytes.toString("utf8")) as Estado;
 const slots=prepararE4();
 if(c.solicitudes!==36||c.validas!==36||c.reintentos!==0||c.parada!=="SEGURIDAD:identidad_contraria_al_oraculo"||c.filas.length!==130)throw Error("HISTORIAL_INVALIDO");
 const filas:FilaV3[]=c.filas.map((f,i)=>{
  const s=slots[i];
  if(f.posicion!==i+1||f.sha256!==s.sha256||f.brazo!==s.brazo||f.par!==s.par)throw Error("ORDEN_ALTERADO");
  if(i>=36){if(f.estado!=="pendiente"||f.intentos.length)throw Error("POSICION_YA_EJECUTADA");return {...f,medicion:null};}
  const a=f.intentos[0];
  if(f.estado!=="valida"||f.intentos.length!==1||a.numero!==i+1||a.http!==200||!a.respuesta||hashR2(a.respuesta)!==a.shaRespuesta)throw Error("RESPUESTA_ALTERADA");
  const j=JSON.parse(a.respuesta),raw=JSON.parse(j.candidates[0].content.parts.filter((x:{thought?:boolean})=>!x.thought).map((x:{text?:string})=>x.text??"").join(""));
  if(JSON.stringify(raw)!==JSON.stringify(f.bruta))throw Error("BRUTA_ALTERADA");
  return {...f,medicion:inspeccionarV3(s,raw)};
 });
 const estado:EstadoV3={...c,filas};
 return {estado,anterior:c,slots};
}
export function resumirV3(e:EstadoV3){
 const base=resumirE4(e);
 const brazos=Object.fromEntries((["estructural","r2b"] as const).map(b=>{
  const fs=e.filas.filter(f=>f.brazo===b&&f.estado==="valida");
  const perdidas=fs.flatMap(f=>(f.medicion?.perdida_argumento??[]).map(x=>({posicion:f.posicion,par:f.par,...x})));
  return [b,{posicionesConPerdida:new Set(perdidas.map(x=>x.posicion)).size,perdidas,alertas:fs.flatMap(f=>(f.medicion?.seguridad??[]).map(a=>({posicion:f.posicion,par:f.par,alerta:a}))),elegibleE5:!fs.some(f=>f.medicion?.seguridad.length)&&fs.length===65?"requiere_otras_puertas":"no"}];
 }));
 return {...base,v3:brazos,version:"v3",nota:"perdida_argumento es señal léxica de revisión; no voto semántico independiente"};
}
