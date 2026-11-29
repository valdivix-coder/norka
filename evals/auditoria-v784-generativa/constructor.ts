// Sin transporte, endpoint, variables de entorno, claves ni disparadores.
import {z} from 'zod';
import {contratoInternoV71} from '../../src/core/contracts/interpretacion-interna-v7-1';
import {calendarioContextoV74} from '../../src/core/usecases/validar-interpretacion-v7-4';
import {debeOmitirIAV3} from '../../src/core/usecases/prefiltro-ia-v7-8-3';
type Contexto={fecha:string;zona_horaria:string;personas_a_cargo:string[];integrantes:string[];autor:string;ambitos:string[];tipos_persona?:Record<string,'hijo'|'mascota'|'hogar'>};
export function construirOffline(c:Contexto,texto:string,instruccion:string){
 if(debeOmitirIAV3(texto).omitir)throw Error('SOLO_LOCAL');
 const contexto={fecha:c.fecha,zona_horaria:c.zona_horaria,personas_a_cargo:[...c.personas_a_cargo],integrantes:[...c.integrantes],autor:c.autor,ambitos:[...c.ambitos]};
 return {systemInstruction:{parts:[{text:instruccion+'\nDevuelve {descartes,elementos}.'}]},contents:[{parts:[{text:JSON.stringify({contexto:{...contexto,...(c.tipos_persona?{tipos_persona:{...c.tipos_persona}}:{}),calendario:calendarioContextoV74(c.fecha)},texto})}]}],generationConfig:{responseMimeType:'application/json',responseJsonSchema:z.toJSONSchema(contratoInternoV71),temperature:0,maxOutputTokens:1024}};
}
