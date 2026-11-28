// Sandbox only. Do not connect to family UI. Inherit all V7.8 guardrails.
import {preseleccionV78,confirmarRevisionV78} from "./preseleccion-v7-8";
import type {RevisionUniversal} from "./motor-revision-universal";
import {motivosRevision781} from "../core/usecases/validar-interpretacion-v7-8-1";
export function preseleccionV781(s:RevisionUniversal):number[]{
 const personas=s.contexto.personas.map(p=>p.nombre);
 const ids=preseleccionV78(s);
 // An uncertain action anywhere in the active batch demands deliberate review.
 if(s.items.some(i=>i.estado==="pendiente"&&(i.actual.confianza==="baja"||motivosRevision781(i.actual,s.original,personas).length)))return [];
 return ids;
}
export const confirmarRevisionV781=confirmarRevisionV78;
