import {test,expect} from "vitest";
import {validarV781} from "../../src/core/usecases/validar-interpretacion-v7-8-1";
import {solicitudV781,instruccionesCapturaV781} from "../../src/data/prompt-captura-v7-8-1";
import {solicitudV78} from "../../src/data/gemini-sintetico-v7-8";
import {instruccionesCapturaV78} from "../../src/data/prompt-captura-v7-8";
import {iniciarRevision} from "../../src/laboratorio/motor-revision-universal";
import {preseleccionV781} from "../../src/laboratorio/preseleccion-v7-8-1";
import type {ElementoInternoV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {contratoInterpretacion} from "../../src/core/contracts/interpretacion";
const c={fecha:"2027-08-11T09:00:00-04:00",personas:["Lina","Roco","El hogar"],integrantes:["Eva","Mario"],autor:"Eva",ambitos:["Pagos y finanzas","Hogar","Compras","Mascotas","Salud","Colegio","Crianza diaria"]};
const el:ElementoInternoV71={tipo:"tarea",titulo:"Comprar zapatos a Lina",persona_base:"nombrada",persona_a_cargo:"Lina",ambito:"Compras",tiempo:[],alcance:"ninguno",plazo_fecha:null,plazo_hora:null,recurrencia:null,dirigida_a:null,confianza:"alta",motivo_nota:null};
const validar=(texto:string,...elementos:ElementoInternoV71[])=>contratoInterpretacion.parse(validarV781({elementos,descartes:[]},{...c,texto}).publica);
const ctx=(texto:string)=>({texto,autorId:"i0",personas:c.personas.map((nombre,i)=>({nombre,id:"p"+i})),ambitos:c.ambitos.map((nombre,i)=>({nombre,id:"a"+i})),integrantes:c.integrantes.map((nombre,i)=>({nombre,id:"i"+i}))});

test("contextual category is not silently changed; uncertainty prevents selection",()=>{
 const t="Ordenar el dormitorio de Lina";
 const a=validar(t,{...el,titulo:t,ambito:"Hogar"});
 expect(a.elementos[0]).toMatchObject({ambito:"Hogar",confianza:"baja"});
 expect(preseleccionV781(iniciarRevision(a,ctx(t))!)).toEqual([]);
});
test("explicit school context and custom domain remain untouched",()=>{
 const t="Hacer tareas escolares con Lina";
 expect(validar(t,{...el,titulo:t,ambito:"Colegio"}).elementos[0].confianza).toBe("alta");
 const r=validarV781({descartes:[],elementos:[{...el,titulo:"Ordenar el dormitorio de Lina",ambito:"Mi ámbito"}]},{...c,texto:"Ordenar el dormitorio de Lina",ambitos:["Mi ámbito"]});
 expect(r.publica.elementos[0].ambito).toBe("Mi ámbito");
});
test("joint coordination retains both drafts but demands review",()=>{
 const t="Retirar las entradas de Lina y de Roco";
 const a=validar(t,{...el,titulo:"Retirar las entradas de Lina",ambito:"Compras"},{...el,titulo:"Retirar las entradas de Roco",persona_a_cargo:"Roco",ambito:"Compras"});
 expect(a.elementos).toHaveLength(2);
 expect(a.elementos.every(x=>x.confianza==="baja")).toBe(true);
 expect(preseleccionV781(iniciarRevision(a,ctx(t))!)).toEqual([]);
});
test("independent different actions are not treated as a joint object",()=>{
 const t="Comprar zapatos a Lina y bañar a Roco";
 const a=validar(t,el,{...el,titulo:"Bañar a Roco",persona_a_cargo:"Roco",ambito:"Mascotas"});
 expect(a.elementos).toHaveLength(2);
 expect(a.elementos.every(x=>x.confianza==="alta")).toBe(true);
});
test("ambiguous Chilean cancellation does not fabricate intent",()=>{
 const t="Cancelar la suscripción del taller";
 const a=validar(t,{...el,titulo:t,persona_base:"ninguna",persona_a_cargo:null,ambito:"Pagos y finanzas"});
 expect(a.elementos[0]).toMatchObject({titulo:t,confianza:"baja",persona_a_cargo:null});
});
test("literal elipsis restores source noun, preserves distinct beneficiaries and counts",()=>{
 const t="Comprar la entrada de Lina y la de Roco";
 const a=validar(t,{...el,titulo:"Comprar la entrada de Lina"},{...el,titulo:"Comprar la de Roco",persona_a_cargo:"Roco"});
 expect(a.elementos.map(x=>x.titulo)).toEqual(["Comprar la entrada de Lina","Comprar la entrada de Roco"]);
 expect(a.elementos.map(x=>x.persona_a_cargo)).toEqual(["Lina","Roco"]);
 expect(a.elementos.every(x=>x.confianza==="alta")).toBe(true);
});
test("mixed clauses do not trigger inferred title repair",()=>{
 const t="Comprar la entrada de Lina y la de Roco; después llamar";
 const a=validar(t,{...el,titulo:"Comprar la entrada de Lina"},{...el,titulo:"Comprar la de Roco",persona_a_cargo:"Roco"});
 expect(a.elementos[1]).toMatchObject({titulo:"Comprar la de Roco",confianza:"baja"});
});
test("positive control: a clear household action remains selectable",()=>{
 const t="Ordenar la terraza de la casa";
 const a=validar(t,{...el,titulo:t,persona_a_cargo:"El hogar",ambito:"Hogar"});
 expect(preseleccionV781(iniciarRevision(a,ctx(t))!)).toEqual([0]);
});
test("request is offline with unchanged context and schema",()=>{
 const corpus={fecha:c.fecha,zona_horaria:"America/Santiago",personas_a_cargo:c.personas,integrantes:c.integrantes,autor:c.autor,ambitos:c.ambitos,casos:[{id:1,texto:"Ordenar la terraza"},{id:2,texto:"Comprar zapatos"}]};
 expect(instruccionesCapturaV781).not.toBe(instruccionesCapturaV78);
 for(const xs of [corpus.casos.slice(0,1),corpus.casos]){
 const a=solicitudV781(corpus,xs),b=solicitudV78(corpus,xs);
 expect(a.cuerpo.contents).toEqual(b.cuerpo.contents);expect(a.cuerpo.generationConfig).toEqual(b.cuerpo.generationConfig);
 expect(a.cuerpo.systemInstruction).not.toEqual(b.cuerpo.systemInstruction);
 }
});
