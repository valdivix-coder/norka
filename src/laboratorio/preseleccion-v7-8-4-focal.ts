import {preseleccionV783} from "./preseleccion-v7-8-3";
import type {RevisionUniversal} from "./motor-revision-universal";
import {tramoAccion783,type Tipos782} from "../core/usecases/analizador-v7-8-3";
import {transferenciaMonetariaExplicita} from "../core/usecases/validar-interpretacion-v7-8-4-focal";
export function preseleccionV784Focal(s:RevisionUniversal,tipos?:Tipos782){
 return preseleccionV783(s,tipos).filter(id=>{
  const e=s.items.find(i=>i.id===id)!.actual;
  const tramo=tramoAccion783(e,s.original);
  return !transferenciaMonetariaExplicita(e.titulo)&&!(tramo&&transferenciaMonetariaExplicita(tramo.texto));
 });
}
