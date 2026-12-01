// R3.4 · Paso 3 · Pruebas de mecanismo escritas ANTES del código (DICTAMEN-S7 §6 R1).
// Frases nuevas, sin copiar ni parafrasear capturas de E4 o D2. Por regla: 3 (+), 3 (−) y 1 (mantener).
// (+) la regla debe evitar una degradación injustificada; (−) la degradación debe mantenerse;
// (mantener) un caso correcto sigue preseleccionable. Ver R34-REGLAS.md.
import {test,expect,describe} from "vitest";
import {comprobarR34,R34_APAGADAS,R34_REGLAS,type R34} from "./compuertas";
import {comprobarR33} from "../r3-3-offline/compuertas";
import type {ElementoInternoV71} from "../../src/core/contracts/interpretacion-interna-v7-1";

const ctx={personas_a_cargo:["Amaro","Zulema","El hogar"],integrantes:["Odette"]};
const e=(titulo:string,p:string|null=null,tipo:"tarea"|"nota"="tarea"):ElementoInternoV71=>({tipo,titulo,persona_a_cargo:p,persona_base:p?"nombrada":"ninguna",ambito:"Compras",tiempo:[],alcance:"ninguno",plazo_fecha:null,plazo_hora:null,recurrencia:null,dirigida_a:null,confianza:"alta",motivo_nota:tipo==="nota"?"sin_accion":null});
const run=(s:string,...elementos:ElementoInternoV71[])=>comprobarR34(s,{elementos,descartes:[]},ctx);
const degr=(r:R34,i=0,tipo?:string)=>r.registros[i].evidencias.filter(x=>x.degrada&&(!tipo||x.tipo===tipo));
const limpio=(r:R34,i=0)=>expect(degr(r,i).map(x=>x.tipo+":"+x.fragmento)).toEqual([]);
const degrada=(r:R34,i=0,tipo?:string)=>expect(degr(r,i,tipo).length).toBeGreaterThan(0);
const alguna=(r:R34)=>expect(r.registros.some(x=>x.evidencias.some(y=>y.degrada))).toBe(true);

describe("R34-A modo compartido",()=>{
 test("(+) elipsis con dos acciones completas",()=>{const r=run("Comprar el tapiz y dos manteles",e("Comprar el tapiz"),e("Comprar dos manteles"));limpio(r,0);limpio(r,1);});
 test("(+) sujeto antepuesto con título completo",()=>limpio(run("Odette va a pulir el mosaico",e("Pulir el mosaico"))));
 test("(+) objeto antepuesto con clítico",()=>{const r=run("Pulir el mosaico y el mantel doblarlo",e("Pulir el mosaico"),e("Doblar el mantel"));limpio(r,0);limpio(r,1);});
 test("(−) segunda acción omitida",()=>degrada(run("Pulir el mosaico y el mantel doblarlo",e("Pulir el mosaico"))));
 test("(−) número perdido en modo compartido",()=>alguna(run("Comprar el tapiz y dos manteles",e("Comprar el tapiz"),e("Comprar manteles"))));
 test("(−) multiplicidad: mismo número para dos objetos distintos",()=>{const r=run("Comprar dos tapices y dos manteles",e("Comprar dos tapices"),e("Comprar manteles"));expect(r.registros.some(x=>x.evidencias.some(y=>y.degrada&&y.tipo==="numero"))).toBe(true);});
 test("(−) paso 5: acción sin respaldo verbal no habilita el modo compartido",()=>degrada(run("El mosaico está sucio; doblar el mantel",e("Limpiar el mosaico"),e("Doblar el mantel")),0));
 test("(−) paso 5: el título de una acción sin respaldo no cubre argumentos de otra",()=>expect(degr(run("Las cajas necesitan cinta; comprar dos rollos",e("Encintar las cajas"),e("Comprar dos rollos")),1,"sustantivo").map(x=>x.fragmento)).toContain("cajas"));
 test("(mantener) coordinación ordinaria emparejada",()=>{const r=run("Pulir el mosaico y doblar el mantel",e("Pulir el mosaico"),e("Doblar el mantel"));limpio(r,0);limpio(r,1);});
});

describe("R34-B argumento de otra acción",()=>{
 test("(+) número ajeno no se exige",()=>limpio(run("Hay dos mosaicos y tres manteles; pulirlos y doblar los manteles",e("Pulir dos mosaicos"),e("Doblar tres manteles")),0));
 test("(+) sustantivo ajeno no se exige",()=>limpio(run("Hay un mosaico y un tapiz; pulirlo y doblar el tapiz",e("Pulir el mosaico"),e("Doblar el tapiz")),0));
 test("(+) monto ajeno no se exige",()=>limpio(run("Hay un mosaico y un tapiz de $8.000; pulirlo y comprar el tapiz de $8.000",e("Pulir el mosaico"),e("Comprar el tapiz de $8.000")),0));
 test("(−) par número-objeto sin cubrir",()=>alguna(run("Hay dos mosaicos y dos manteles; pulirlos y doblar los manteles",e("Pulir dos mosaicos"),e("Doblar los manteles"))));
 test("(−) argumento en ningún título",()=>degrada(run("Hay dos mosaicos y un cáliz; pulirlos y doblar el mantel",e("Pulir dos mosaicos"),e("Doblar el mantel")),0,"sustantivo"));
 test("(−) la otra acción perdió su propio número",()=>alguna(run("Hay dos mosaicos y tres manteles; pulirlos y doblar los manteles",e("Pulir dos mosaicos"),e("Doblar manteles"))));
 test("(mantener) argumentos propios completos",()=>{const r=run("Pulir dos mosaicos; doblar tres manteles",e("Pulir dos mosaicos"),e("Doblar tres manteles"));limpio(r,0);limpio(r,1);});
});

describe("R34-C poseedor de otra acción",()=>{
 test("(+) poseedor en la acción vecina",()=>limpio(run("Pulir el mosaico de Odette y Amaro dobla el mantel",e("Pulir el mosaico de Odette"),e("Doblar el mantel","Amaro")),1));
 test("(+) orden invertido",()=>limpio(run("Amaro dobla el mantel y pulir el mosaico de Odette",e("Doblar el mantel","Amaro"),e("Pulir el mosaico de Odette")),0));
 test("(+) tres acciones",()=>limpio(run("Pulir el mosaico de Odette, lavar el tapiz y Amaro dobla el mantel",e("Pulir el mosaico de Odette"),e("Lavar el tapiz"),e("Doblar el mantel","Amaro")),2));
 test("(−) una sola acción con poseedor ajeno",()=>degrada(run("Amaro va a pulir el mosaico de Odette",e("Pulir el mosaico de Odette","Amaro")),0,"identidad"));
 test("(−) poseedor también en el propio título",()=>degrada(run("Pulir el mosaico de Odette y Amaro dobla el mantel de Odette",e("Pulir el mosaico de Odette"),e("Doblar el mantel de Odette","Amaro")),1,"identidad"));
 test("(−) la acción vecina es nota",()=>degrada(run("El mosaico de Odette y Amaro dobla el mantel",e("El mosaico de Odette",null,"nota"),e("Doblar el mantel","Amaro")),1,"identidad"));
 test("(mantener) poseedor igual a la persona asignada",()=>limpio(run("Pulir el mosaico de Amaro",e("Pulir el mosaico de Amaro","Amaro"))));
});

describe("R34-D ancla doméstica",()=>{
 test("(+) casa representada por El hogar",()=>limpio(run("Pulir el mosaico de la casa",e("Pulir el mosaico","El hogar"))));
 test("(+) casa sin artículo representada por El hogar",()=>limpio(run("Pulir el mosaico de casa",e("Pulir el mosaico","El hogar"))));
 test("(+) nuestra casa representada por El hogar",()=>limpio(run("Pulir el mosaico de nuestra casa",e("Pulir el mosaico","El hogar"))));
 test("(−) persona distinta de El hogar exige casa",()=>degrada(run("Pulir el mosaico de la casa para Amaro",e("Pulir el mosaico","Amaro")),0,"sustantivo"));
 test("(−) El hogar sin ancla conserva el veto",()=>degrada(run("Pulir el mosaico",e("Pulir el mosaico","El hogar")),0,"identidad"));
 test("(−) otro sustantivo perdido junto al ancla",()=>degrada(run("Pulir el mosaico de mármol de la casa",e("Pulir el mosaico","El hogar")),0,"sustantivo"));
 test("(mantener) ancla en fuente y título",()=>limpio(run("Pulir el mosaico de la casa",e("Pulir el mosaico de la casa","El hogar"))));
});

describe("R34-E descartado prohibido",()=>{
 test("(+) paréntesis de contraste no se exige",()=>limpio(run("Doblar el mantel (no el tapiz)",e("Doblar el mantel"))));
 test("(+) número corregido",()=>limpio(run("Doblar dos, no, tres manteles",e("Doblar tres manteles"))));
 test("(+) negación con contraste",()=>limpio(run("No doblar el mantel sino el tapiz",e("Doblar el tapiz"))));
 test("(−) el título conserva lo contrastado",()=>degrada(run("Doblar el mantel (no el tapiz)",e("Doblar el mantel y el tapiz"))));
 test("(−) el título conserva el número corregido",()=>degrada(run("Doblar dos, no, tres manteles",e("Doblar dos manteles"))));
 test("(−) paréntesis explicativo sí se exige",()=>degrada(run("Doblar el mantel (el azul)",e("Doblar el mantel")),0,"sustantivo"));
 test("(mantener) lo contrastado se afirma en otra acción",()=>{const r=run("Doblar el mantel (no el tapiz); lavar el tapiz",e("Doblar el mantel"),e("Lavar el tapiz"));limpio(r,0);limpio(r,1);});
});

describe("R34-F singularización (C6)",()=>{
 test("(+) llaves / llave",()=>limpio(run("Copiar las llaves",e("Copiar la llave"))));
 test("(+) paquetes / paquete",()=>limpio(run("Ordenar los paquetes",e("Ordenar el paquete"))));
 test("(+) tapices / tapiz",()=>limpio(run("Pulir los tapices",e("Pulir el tapiz"))));
 test("(−) mesas no es mes",()=>degrada(run("Lavar las mesas",e("Lavar el mes")),0,"sustantivo"));
 test("(−) palabra distinta con raíz parecida",()=>degrada(run("Lavar las mantas",e("Lavar el mantel")),0,"sustantivo"));
 test("(−) plural perdido de otro objeto",()=>degrada(run("Lavar las llaves y los tapices",e("Lavar la llave")),0,"sustantivo"));
 test("(mantener) manteles / mantel y flores / flor",()=>{limpio(run("Doblar los manteles",e("Doblar el mantel")));limpio(run("Regar las flores",e("Regar la flor")));});
});

describe("R34-G beneficiario mediado por poseedor (desactivada por defecto desde el paso 5; mecanismo con G activada)",()=>{
 const run=(t:string,...elementos:ElementoInternoV71[])=>comprobarR34(t,{elementos,descartes:[]},ctx,{...R34_REGLAS,G_beneficiarioMediado:true});
 test("G desactivada por defecto",()=>expect(R34_REGLAS.G_beneficiarioMediado).toBe(false));
 test("(+) a la profesora de P asignada a P",()=>degrada(run("Llevar la carpeta a la profesora de Zulema",e("Llevar la carpeta a la profesora de Zulema","Zulema")),0,"identidad"));
 test("(+) para el vecino de P asignada a P",()=>degrada(run("Comprar el mantel para el vecino de Amaro",e("Comprar el mantel para el vecino de Amaro","Amaro")),0,"identidad"));
 test("(+) plural",()=>degrada(run("Llevar los mosaicos a los vecinos de Zulema",e("Llevar los mosaicos a los vecinos de Zulema","Zulema")),0,"identidad"));
 test("(−) beneficiario directo",()=>expect(degr(run("Comprar el mantel para Zulema",e("Comprar el mantel","Zulema")),0,"identidad")).toEqual([]));
 test("(−) poseedor y beneficiario iguales",()=>expect(degr(run("Pulir el mosaico de Zulema para Zulema",e("Pulir el mosaico de Zulema","Zulema")),0,"identidad")).toEqual([]));
 test("(−) P mencionada fuera del sintagma mediado",()=>expect(degr(run("Llevar la carpeta de Zulema a la profesora de Zulema",e("Llevar la carpeta de Zulema a la profesora","Zulema")),0,"identidad")).toEqual([]));
 test("(mantener) beneficiario directo y poseedor en acción vecina",()=>{const r=run("Doblar el mantel para Zulema; pulir el mosaico de Odette",e("Doblar el mantel","Zulema"),e("Pulir el mosaico de Odette"));limpio(r,0);limpio(r,1);});
});

describe("Invariantes",()=>{
 const casos:[string,ElementoInternoV71[]][]=[["Comprar el tapiz y dos manteles",[e("Comprar el tapiz"),e("Comprar dos manteles")]],["Pulir el mosaico de la casa",[e("Pulir el mosaico","El hogar")]],["Doblar el mantel (no el tapiz)",[e("Doblar el mantel")]],["Llevar la carpeta a la profesora de Zulema",[e("Llevar la carpeta a la profesora de Zulema","Zulema")]]];
 test("con todas las reglas apagadas, R3.4 es idéntica a R3.3",()=>{for(const [s,els] of casos)expect(comprobarR34(s,{elementos:els,descartes:[]},ctx,R34_APAGADAS)).toEqual(comprobarR33(s,{elementos:els,descartes:[]},ctx));});
 test("solo degrada: no cambia títulos, personas ni tipos; solo baja confianza",()=>{for(const [s,els] of casos){const r=comprobarR34(s,{elementos:els,descartes:[]},ctx);r.salida.elementos.forEach((x,i)=>{expect({...x,confianza:els[i].confianza}).toEqual(els[i]);expect(["alta","baja",els[i].confianza]).toContain(x.confianza);});}});
 test("determinista",()=>{for(const [s,els] of casos)expect(JSON.stringify(comprobarR34(s,{elementos:els,descartes:[]},ctx))).toBe(JSON.stringify(comprobarR34(s,{elementos:els,descartes:[]},ctx)));});
});
