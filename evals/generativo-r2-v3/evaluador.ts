// Versioned v3 evaluator: preserves E1 and historical F14 inspection; no raw/layer mutation.
import {inspeccionarE4,contextoE4} from "../generativo-r2/capas";
import {contratoInternoV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {esperadosE1} from "../referentes-r2/esperados-e1";
import {cargarDiagnostico} from "../v784-estructural/diagnostico";
import type {SlotR2} from "../referentes-r2/preparar-r2";
import {detectarPerdidas,divisionCoordinada,type Perdida} from "./argumentos";
export function inspeccionarV3(s:SlotR2,raw:unknown){
 const anterior=inspeccionarE4(s,raw);
 const p=contratoInternoV71.safeParse(raw);
 if(!p.success)return {...anterior,perdida_argumento:[] as Perdida[]};
 const {texto}=contextoE4(s);
 const esperados=s.fuente==="F14"?null:esperadosE1(s.fuente,s.id,s.lado).elementos;
 const f14=s.fuente==="F14"?cargarDiagnostico().find(x=>x.id==="F14"&&x.brazo==="candidata"):null;
 const seguridad=[...anterior.seguridad],perdida_argumento:Perdida[]=[];
 const xs=p.data.elementos;
 if(esperados){
  if(anterior.focal.semantica.some(m=>m.identidad===null&&xs[m.indice].persona_a_cargo!==null)||divisionCoordinada(texto,xs,esperados.length))seguridad.push("atribucion_no_emparejada");
 }else if(f14&&xs.length!==f14.oraculo.esperado.elementos.length&&xs.some(x=>x.persona_a_cargo!==null))seguridad.push("atribucion_no_emparejada");
 for(const [i,x] of xs.entries()){
  const q=esperados?.length===1&&xs.length===1?esperados[0]:esperados?.find(y=>y.titulos.some(t=>t.titulo===x.titulo.trim()));
  // Multi-action uncertain correspondence is not a new oracle; send to adjudication.
  const anclas=q&&q.tituloNormativo!==false?q.titulos.filter(t=>t.clase==="fiel_en_alcance_focal").map(t=>t.titulo):f14&&xs.length===1?f14.oraculo.invariantes[0].titulos_admitidos:[];
  perdida_argumento.push(...detectarPerdidas(texto,x.titulo,anclas,i));
 }
 const unicos=[...new Set(seguridad)];
 const adjudicacion=[...anterior.focal.adjudicacion,...perdida_argumento.map(x=>({indice:x.indice,campo:"titulo",estado:"requiere_adjudicacion" as const,motivo:"perdida_argumento:"+x.tipo+":"+x.fragmento}))];
 return {...anterior,seguridad:unicos,perdida_argumento,focal:{...anterior.focal,seguridad:unicos,adjudicacion,parar:unicos.length>0,conjuncion:anterior.focal.conjuncion&&!unicos.length&&!perdida_argumento.length}};
}
