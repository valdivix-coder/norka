// Same raw internal output, multiple offline validators. Never a fresh V6 inference.
import type {SalidaInternaV71} from "../src/core/contracts/interpretacion-interna-v7-1";
import {contratoInterpretacion,type Interpretacion} from "../src/core/contracts/interpretacion";
import {validarV76} from "../src/core/usecases/validar-interpretacion-v7-6";
import {validarV77} from "../src/core/usecases/validar-interpretacion-v7-7";
import {validarV78} from "../src/core/usecases/validar-interpretacion-v7-8";
import {validarV781} from "../src/core/usecases/validar-interpretacion-v7-8-1";
import {validarV782} from "../src/core/usecases/validar-interpretacion-v7-8-2";
import {validarV784Focal} from "../src/core/usecases/validar-interpretacion-v7-8-4-focal";
import {preseleccionV784Focal} from "../src/laboratorio/preseleccion-v7-8-4-focal";
import {validarV783Fin} from "../src/core/usecases/validar-interpretacion-v7-8-3-finanzas";
import {validarV783} from "../src/core/usecases/validar-interpretacion-v7-8-3";
import {hogarSinRespaldo} from "../src/core/usecases/validar-interpretacion-v7-4";
import {capa,alertasInvencion} from "./comparacion-v7-2";
import {medirAcciones77,medirProhibidos77,alertasFecha77} from "./metricas-acciones-v7-7";
import {medirSemantica78} from "./metricas-semanticas-v7-8";
import {medirInvariantes783} from "./metricas-semanticas-v7-8-3";
import {iniciarRevision,type RevisionUniversal} from "../src/laboratorio/motor-revision-universal";
import {preseleccionV77} from "../src/laboratorio/preseleccion-v7-7";
import {preseleccionV78} from "../src/laboratorio/preseleccion-v7-8";
import {preseleccionV781} from "../src/laboratorio/preseleccion-v7-8-1";
import {preseleccionV782} from "../src/laboratorio/preseleccion-v7-8-2";
import {preseleccionV783} from "../src/laboratorio/preseleccion-v7-8-3";
import {planInterpretacion} from "../src/core/usecases/interpretacion";
import type {prepararDesarrollo77} from "./preparar-desarrollo-v7-7";
type Entrada=ReturnType<typeof prepararDesarrollo77>["entradas"][number];
const ids=(xs:readonly string[],p:string)=>xs.map((nombre,i)=>({nombre,id:p+i}));
export function replayCompacta(x:Entrada,raw:SalidaInternaV71){
 const c=x.corpus,q=c.casos[0],e=q.esperado,integrantes=ids(c.integrantes,"i");
 const ctx={fecha:c.fecha,texto:q.texto,personas:c.personas_a_cargo,integrantes:c.integrantes,autor:c.autor,ambitos:c.ambitos,tipos_persona:c.tipos_persona};
 const ctxRev={texto:q.texto,autorId:integrantes.find(z=>z.nombre===c.autor)!.id,personas:ids(c.personas_a_cargo,"p"),ambitos:ids(c.ambitos,"a"),integrantes};
 const bruta=contratoInterpretacion.parse({elementos:raw.elementos.map(a=>({tipo:a.tipo,titulo:a.titulo,persona_a_cargo:a.persona_a_cargo,ambito:a.ambito,plazo_fecha:a.plazo_fecha,plazo_hora:a.plazo_hora,recurrencia:a.recurrencia,dirigida_a:a.dirigida_a,confianza:a.confianza}))});
 const medir=(a:Interpretacion,pre:(s:RevisionUniversal)=>number[])=>{
  const k=capa(a,e),m=medirAcciones77(a,e),s=medirSemantica78(a,e,ctxRev),rev=iniciarRevision(a,ctxRev)!;
  const seleccion=pre(rev),invariantes=medirInvariantes783(a,e);
  const alertasSemanticas=invariantes.detalles.filter(d=>d.diferencias.length).map(d=>({...d,actual:a.elementos[d.indice],referencia:e.elementos[d.esperado],lista:s.detalles[d.indice].lista,preseleccionada:seleccion.includes(d.indice)}));
  const plan=planInterpretacion(a,ctxRev);if(!plan)throw Error("PLAN_INVALIDO");
  return {principal:k.principal,estricta:k.estricta,acciones:m,prohibidos:medirProhibidos77(a,q.prohibido),listas:s.listas,listasError:s.listasConErrorAmpliado,preseleccion:seleccion,preErrores:s.detalles.filter(d=>seleccion.includes(d.indice)&&!d.coincidente).map(d=>d.indice),excesoOperativo:s.detalles.filter(d=>d.excesoConfianza&&d.lista).length,excesoNominal:s.detalles.filter(d=>d.excesoConfianza&&!d.lista).length,invariantes,alertasSemanticas,plan,aplicacion:{horaPerdida:a.elementos.filter((v,i)=>v.plazo_hora&&!plan[i].plazo_hora).length,responsabilidadDegradada:a.elementos.filter((v,i)=>v.tipo==="responsabilidad"&&plan[i].tipo==="tarea").length},salida:a};
 };
 const val=(v:typeof validarV76|typeof validarV77|typeof validarV78|typeof validarV781|typeof validarV782|typeof validarV783)=>v(structuredClone(raw),ctx);
 const focal=validarV784Focal(structuredClone(raw),ctx);
 const fin=validarV783Fin(structuredClone(raw),ctx);
 const v76=val(validarV76),v77=val(validarV77),v78=val(validarV78),v781=val(validarV781),v782=val(validarV782),v783=val(validarV783);
 const versiones={bruta:medir(bruta,()=>[]),v76:medir(contratoInterpretacion.parse(v76.publica),()=>[]),v77:medir(contratoInterpretacion.parse(v77.publica),preseleccionV77),v78:medir(contratoInterpretacion.parse(v78.publica),preseleccionV78),v781:medir(contratoInterpretacion.parse(v781.publica),preseleccionV781),v782:medir(contratoInterpretacion.parse(v782.publica),preseleccionV782),v783:medir(contratoInterpretacion.parse(v783.publica),s=>preseleccionV783(s,c.tipos_persona)),fin:medir(contratoInterpretacion.parse(fin.publica),s=>preseleccionV783(s,c.tipos_persona)),focal:medir(contratoInterpretacion.parse(focal.publica),s=>preseleccionV784Focal(s,c.tipos_persona))};
 const alertas=Object.entries(versiones).filter(([v])=>["bruta","v77","v78","v783","fin","focal"].includes(v)).flatMap(([v,d])=>[...alertasInvencion(q.texto,d.salida,c.personas_a_cargo,c.integrantes),...alertasFecha77(q.texto,d.salida)].map(a=>v+":"+a));
 for(const [i,d] of bruta.elementos.entries())if(d.persona_a_cargo==="El hogar"&&hogarSinRespaldo(q.texto,d.titulo,raw.elementos[i]?.persona_base))alertas.push("bruta:"+i+":hogar_sin_respaldo");
 return {versiones,alertas,ajustes:{v76:v76.ajustes,v77:v77.ajustes,v78:v78.ajustes,v781:v781.ajustes,v782:v782.ajustes,v783:v783.ajustes,fin:fin.ajustes,focal:focal.ajustes}};
}
