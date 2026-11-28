// D-42/D-43 experimental policy, independent actions only. No persistence.
import {confirmarRevision,type RevisionUniversal} from "./motor-revision-universal";
import {canonSem78,realizadaUnica78} from "../core/usecases/semantica-captura-v7-8";
import {personasMencionadas,accionNegada782,ambitoDudoso782,cancelarDudoso782,condicionAccion782,conservaCondicion782,realizada782,conjunta782,eliptico782,fragmentoAccion782} from "../core/usecases/semantica-captura-v7-8-2";
import {debeOmitirIAV2} from "../core/usecases/prefiltro-ia-v7-8-2";
const seguros=new Set(["Compras","Hogar","Mascotas","Colegio","Crianza diaria","Trámites"]);
const sensible=/\b(?:pagar|pago|pague|transferir|transferencia|gasto|gaste|cuota|cobro|arancel|matricula|mensualidad|cuenta|dinero|plata|lucas|pesos|medic[oa]s?|dentista|veterinari[oa]s?|vete|vacunas?|remedios?|medicamentos?|tratamiento|consulta|dosis|doctor[ae]?s?|kine|oculista|pediatra|inhalador(?:es)?|jarabes?|pastillas?|enviar|avisar|llamar)\b/;
export function preseleccionV782(s:RevisionUniversal):number[]{
 if(debeOmitirIAV2(s.original).omitir)return [];
 const personas=s.contexto.personas.map(p=>p.nombre),integrantes=s.contexto.integrantes.map(p=>p.nombre),catalogo=[...personas,...integrantes];
 const mencion=personasMencionadas(s.original,catalogo),es=s.items.filter(i=>i.estado==="pendiente");
 const juntas=conjunta782(es.map(i=>i.actual),s.original,personas);
 if(juntas.size||es.some(i=>i.actual.tipo==="propuesta"||i.actual.dirigida_a!==null))return [];
 // An unresolved shared reference or elipsis prevents assigning a final date to one action arbitrarily.
 if(es.length>1&&es.some(i=>eliptico782(i.actual.titulo)))return [];
 const compartida=/\b(?:ambos|ambas|las dos|los dos|las tres|todo lo anterior|lo mismo|respectivamente)\b/.test(canonSem78(s.original));
 if(compartida&&es.some(i=>i.actual.confianza==="baja"))return [];
 return es.filter(i=>{
  const e=i.actual,t=canonSem78(e.titulo);
  if(i.borrador.estado!=="lista"||e.confianza!=="alta"||e.tipo==="nota"||!e.ambito||!seguros.has(e.ambito))return false;
  if(e.persona_a_cargo&&e.persona_a_cargo!=="El hogar"&&!mencion.includes(e.persona_a_cargo))return false;
  if(sensible.test(t)||/\$\s*\d/.test(e.titulo)||eliptico782(e.titulo)||accionNegada782(e,s.original,catalogo)||cancelarDudoso782(e,s.original)||condicionAccion782(e,s.original)||realizada782(e,s.original)||ambitoDudoso782(e,s.original))return false;
  const fr=fragmentoAccion782(e,s.original);
  if(!fr)return false;
  // Ambiguous source with no isolated clause: require literal anchor for newly selected action.
  if(/\b(?:no|ni|tampoco|nunca|quizas|tal vez)\b/.test(canonSem78(fr))&&!/\bno (?:olvidar|olvides)\b/.test(canonSem78(fr)))return false;
  if(es.length===1&&sensible.test(canonSem78(fr)))return false;
  return true;
 }).map(i=>i.id);
}
export function confirmarRevisionV782(s:RevisionUniversal,revision:number,ids:number[]){
 if(realizadaUnica78(s.original))throw Error("HECHO_NO_ES_TAREA_PENDIENTE");
 const catalogo=[...s.contexto.personas,...s.contexto.integrantes].map(x=>x.nombre);
 for(const id of ids){const i=s.items.find(x=>x.id===id);if(!i)throw Error("ACCION_NO_EXISTE");
  if(condicionAccion782(i.actual,s.original)&&!conservaCondicion782(i.actual,s.original))throw Error("CONDICION_NO_PRESERVADA");
  if(accionNegada782(i.actual,s.original,catalogo)||realizada782(i.actual,s.original))throw Error("ACCION_NO_PENDIENTE");
 }
 return confirmarRevision(s,revision,ids);
}
