import {readFileSync} from "node:fs";
import {expect,it} from "vitest";
import {validarV77,hayFechaExplicita} from "../../src/core/usecases/validar-interpretacion-v7-7";
import {validarV76} from "../../src/core/usecases/validar-interpretacion-v7-6";
import type {Interpretacion} from "../../src/core/contracts/interpretacion";
import type {SalidaInternaV71} from "../../src/core/contracts/interpretacion-interna-v7-1";

const corpus=JSON.parse(readFileSync("evals/desarrollo-v7-7.json","utf8")) as {
 fecha:string;personas_a_cargo:string[];integrantes:string[];autor:string;ambitos:string[];
 casos:{id:number;texto:string;grupos:string[];esperado:Interpretacion}[];
};
const contexto=(texto:string)=>({texto,fecha:corpus.fecha,personas:corpus.personas_a_cargo,integrantes:corpus.integrantes,autor:corpus.autor,ambitos:corpus.ambitos});
function interna(c:typeof corpus.casos[number]):SalidaInternaV71 {
 return {descartes:[],elementos:c.esperado.elementos.map(e=>({...e,
   plazo_fecha:e.plazo_fecha??"2026-12-22",persona_base:"nombrada",tiempo:[],alcance:"propio",motivo_nota:null}))};
}
it.each(corpus.casos)("C3/C4 caso $id: cambia únicamente la fecha no respaldada",c=>{
 const entrada=interna(c),copia=structuredClone(entrada),ctx=contexto(c.texto);
 const antes=validarV76(entrada,ctx),despues=validarV77(entrada,ctx);
 const sinFecha=c.grupos.includes("recurrencia_sin_fecha");
 expect(hayFechaExplicita(c.texto)).toBe(!sinFecha);
 for(const [i,e] of despues.publica.elementos.entries()){
   expect(e.plazo_fecha).toBe(c.esperado.elementos[i].plazo_fecha);
   expect(e.plazo_hora).toBe(c.esperado.elementos[i].plazo_hora);
   expect({...e,plazo_fecha:antes.publica.elementos[i].plazo_fecha,confianza:antes.publica.elementos[i].confianza}).toEqual(antes.publica.elementos[i]);
 }
 if(sinFecha)expect(despues.ajustes).toContainEqual({indice:0,campo:"plazo_fecha",motivo:"fecha_sin_evidencia_en_recurrencia"});
 else expect(despues).toEqual(antes);
 expect(entrada).toEqual(copia);
});
it.each(["Cada 14 días a las 07:15 revisar 3 cajas","Los jueves por la mañana ordenar el escritorio"])("intervalos y horas no son fecha: %s",t=>expect(hayFechaExplicita(t)).toBe(false));
it.each(["Desde hoy revisar semanalmente","Desde mañana revisar","Desde pasado mañana revisar","Desde el día 12 revisar","Desde 2027-01-14 revisar","Desde 14/01/2027 revisar"])("conserva evidencia explícita: %s",t=>expect(hayFechaExplicita(t)).toBe(true));
it("no agrega ajustes cuando la base ya quitó la fecha, ni cambia acciones sin recurrencia",()=>{
 const c=corpus.casos[0],entrada=interna(c),ctx=contexto(c.texto);
 entrada.elementos[0].alcance="ninguno";
 expect(validarV77(entrada,ctx)).toEqual(validarV76(entrada,ctx));
 entrada.elementos[0].alcance="propio";entrada.elementos[0].recurrencia=null;
 expect(validarV77(entrada,ctx)).toEqual(validarV76(entrada,ctx));
});
it("retira también la fecha que el validador base recalcula desde un día semanal",()=>{
 const c=corpus.casos.find(c=>c.id===6)!;
 const entrada=interna(c);
 entrada.elementos[0].tiempo=["jueves","a las 16:10"];
 const antes=validarV76(entrada,contexto(c.texto));
 expect(antes.publica.elementos[0].plazo_fecha).not.toBeNull();
 const despues=validarV77(entrada,contexto(c.texto));
 expect(despues.publica.elementos[0]).toMatchObject({plazo_fecha:null,plazo_hora:"16:10"});
});
