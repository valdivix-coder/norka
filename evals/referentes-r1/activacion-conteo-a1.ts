// Activation gate: no provider, no credentials, no network at import.
import {AUTORIZACION,type Cuota,verificarCuotaConteo} from "./conteo-a1";
export const ACTIVACION="evals/referentes-r1/activacion-conteo-a1.json";
export type ActivacionConteo={autorizacion:string;parent:string;hashManifiesto:string;maxConteos:100;maxGeneraciones:0;cuota:Cuota};
export function validarActivacion(m:ActivacionConteo,c:{ref:string|undefined;intento:string|undefined;parent:string;diff:string[];existia:boolean;hashManifiesto:string;ahora:number}){
 if(c.ref!=="refs/heads/conteo-r1-a1"||c.intento!=="1"||m.autorizacion!==AUTORIZACION||m.parent!==c.parent||m.hashManifiesto!==c.hashManifiesto||m.maxConteos!==100||m.maxGeneraciones!==0||c.existia||c.diff.length!==1||c.diff[0]!==ACTIVACION)throw Error("ACTIVACION_NO_VALIDA");
 verificarCuotaConteo(m.cuota,c.ahora);
}
