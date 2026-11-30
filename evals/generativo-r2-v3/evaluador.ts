// E4.1 regression baseline: delegates to the sealed E1 evaluator unchanged.
import {inspeccionarE4} from "../generativo-r2/capas";
import type {SlotR2} from "../referentes-r2/preparar-r2";
export function inspeccionarV3(s:SlotR2,raw:unknown){
 const anterior=inspeccionarE4(s,raw);
 return {...anterior,perdida_argumento:[] as {indice:number;tipo:string;fragmento:string}[]};
}
