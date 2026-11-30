// Exception G01: one frozen comparator only. Original history gate remains unchanged.
import {readFileSync,existsSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {hashR1} from "./preparar";
import {DIR,ACTIVACIONES,type Slot,type Resultado} from "./generativo-a1";
export const BASE_EX="874f09ab324c424ba11e7a91e3c6793d3f0ca2a6";
export const PATH_EX="evals/referentes-r1/excepcion-g01/004-recuperacion.json";
export const FALLO_PRETRANSPORTE="evals/referentes-r1/excepcion-g01/FALLO-PRETRANSPORTE.json";
export const PERMISO_EX="RR01B-estructural-004-unicamente";
export const HASH_004="a84aa529ad3a4fe825978953954f24e3dcaf1b85fc3988747e96d38be3f54556"; 

export type Permiso={permiso:string;parent:string;hashPlan:string;posicion:number;sha256:string;maxNuevosIntentos:2;maxPosicion:4;presupuestoAdicional:0};
export function validarPermiso(m:Permiso,c:{ref:string|undefined;intento:string|undefined;parent:string;diff:string[];existia:boolean;hashPlan:string},s:Slot){
 if(c.ref!=="refs/heads/diagnostico-r1-a1-real"||c.intento!=="1"||c.existia||c.diff.length!==1||c.diff[0]!==PATH_EX||m.permiso!==PERMISO_EX||m.parent!==c.parent||m.hashPlan!==c.hashPlan||m.posicion!==4||m.sha256!==HASH_004||m.maxNuevosIntentos!==2||m.maxPosicion!==4||m.presupuestoAdicional!==0||s.posicion!==4||s.id!=="RR01B"||s.brazo!=="estructural"||s.tokens!==3013||s.sha256!==HASH_004||hashR1(s.body)!==HASH_004)throw Error("EXCEPCION_INVALIDA");
}
const git=(...a:string[])=>execFileSync("git",a,{encoding:"utf8"}).trim();
export function verificarCheckpointEx(slots:Slot[]){
 for(const n of ["001","002","003"]){
  for(const path of [DIR+"posiciones/"+n+".json",DIR+"revisiones/"+n+".json",ACTIVACIONES+n+".json"]){
   if(git("hash-object",path)!==git("rev-parse",BASE_EX+":"+path))throw Error("HISTORIAL_ALTERADO");
  }
 }
 for(const p of ["001-15392200994.zip","002-15391849289.zip","003-15393526130.zip"]){const path=DIR+"originales/"+p;if(git("hash-object",path)!==git("rev-parse",BASE_EX+":"+path))throw Error("ORIGINAL_ALTERADO");}
 // The ordinary history guard forbids existing target 003; verify prefix using a separate checked snapshot below.
 const b=readFileSync(DIR+"posiciones/003.json"),r=JSON.parse(b.toString("utf8")) as Resultado,v=JSON.parse(readFileSync(DIR+"revisiones/003.json","utf8"));
 if(hashR1(b)!=="e3365b21240c5256314a1cd12b954537fca50c1f3f7b6f40c940eaebdc7e715a"||r.posicion!==3||r.id!=="RR01B"||r.brazo!=="r1"||r.parada!=="ALERTA"||!r.valida||r.intentos.length!==1||r.solicitudesAcumuladas!==3||r.intentos[0].http!==200||!r.intentos[0].respuesta||hashR1(r.intentos[0].respuesta)!==r.intentos[0].shaRespuesta||v.decision!=="detenida_error_semantico_confirmado"||v.hashResultado!==hashR1(b)||r.sha256!==slots[2].sha256||existsSync(DIR+"posiciones/004.json")||existsSync(ACTIVACIONES+"004.json")||existsSync(ACTIVACIONES+"005.json"))throw Error("CHECKPOINT_INVALIDO");
 const fallo=JSON.parse(readFileSync(FALLO_PRETRANSPORTE,"utf8"));
 if(fallo.run!==46450841741||fallo.job!==141960632574||fallo.activacion!=="a125299a28f90e28273054bb887320a24b4ba68a"||fallo.pasoGenerativo!=="skipped"||fallo.solicitudes!==0||fallo.artefactos!==0||git("hash-object","evals/referentes-r1/excepcion-g01/004.json")!==git("rev-parse",fallo.activacion+":evals/referentes-r1/excepcion-g01/004.json"))throw Error("NO_ACREDITADA_AUSENCIA_DE_TRANSPORTE");
 return 3;
}
