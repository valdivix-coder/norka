import type {Contexto} from "../referentes-r2/preparar-r2";
import type {SalidaInternaV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {contratoInterpretacion} from "../../src/core/contracts/interpretacion";
import {validarV784Focal} from "../../src/core/usecases/validar-interpretacion-v7-8-4-focal";
import {planInterpretacion} from "../../src/core/usecases/interpretacion";
import {iniciarRevision} from "../../src/laboratorio/motor-revision-universal";
import {preseleccionV784Focal} from "../../src/laboratorio/preseleccion-v7-8-4-focal";
import {compuertaFinal,type R33} from "./compuertas";
const ids=(xs:readonly string[],p:string)=>xs.map((nombre,i)=>({nombre,id:p+i}));
export function capasR33(texto:string,c:Contexto,raw:SalidaInternaV71){
 const integrantes=ids(c.integrantes,"i"),ctx={texto,autorId:integrantes.find(x=>x.nombre===c.autor)!.id,personas:ids(c.personas_a_cargo,"p"),ambitos:ids(c.ambitos,"a"),integrantes};
 const v=validarV784Focal(structuredClone(raw),{texto,fecha:c.fecha,personas:c.personas_a_cargo,ambitos:c.ambitos,integrantes:c.integrantes,autor:c.autor,tipos_persona:c.tipos_persona});
 const normalizada=contratoInterpretacion.parse(v.publica),aplicable=planInterpretacion(normalizada,ctx),rev=iniciarRevision(normalizada,ctx);
 if(!aplicable||!rev)throw Error("CAPAS_INVALIDAS");
 return {normalizada,aplicable,preseleccion:preseleccionV784Focal(rev,c.tipos_persona)};
}
export function aplicarR33(texto:string,c:Contexto,raw:SalidaInternaV71,r:R33,b=capasR33(texto,c,raw)){
 const omitidos=new Set(r.fusiones.flatMap(g=>g.slice(1))),origen=raw.elementos.map((_,i)=>i).filter(i=>!omitidos.has(i));
 const bloqueados=new Set(r.revisiones.flatMap(x=>x.origen));
 const fused=r.fusiones.length?capasR33(texto,c,r.salida):null;
 // Preserve existing baseline layers exactly for non-fused elements. Only approved fusion passes through real normalizer.
 const normal=origen.map((j,i)=>r.fusiones.some(g=>g[0]===j)?{...fused!.normalizada.elementos[i],persona_a_cargo:null,confianza:"baja" as const}:b.normalizada.elementos[j]);
 const integrantes=ids(c.integrantes,"i"),ctx={texto,autorId:integrantes.find(x=>x.nombre===c.autor)!.id,personas:ids(c.personas_a_cargo,"p"),ambitos:ids(c.ambitos,"a"),integrantes};
 const fusedAplicable=planInterpretacion(contratoInterpretacion.parse({elementos:normal}),ctx);
 if(!fusedAplicable)throw Error("CAPAS_FUSION_INVALIDAS");
 const aplicable=origen.map((j,i)=>r.fusiones.some(g=>g[0]===j)?fusedAplicable[i]:b.aplicable[j]);
 const seleccion=b.preseleccion.filter(i=>!bloqueados.has(i)&&origen.includes(i)).map(i=>origen.indexOf(i));
 const post=compuertaFinal(normal,aplicable,seleccion,r);
 return {...post,origen,seleccionOriginal:post.preseleccion.map(i=>origen[i])};
}
