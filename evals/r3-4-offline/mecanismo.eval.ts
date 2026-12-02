// R3.4 · Paso 3 · Pruebas de mecanismo escritas ANTES del código (DICTAMEN-S7 §6 R1).
// Frases nuevas, sin copiar ni parafrasear capturas de E4 o D2. Por regla: 3 (+), 3 (−) y 1 (mantener).
// (+) la regla debe evitar una degradación injustificada; (−) la degradación debe mantenerse;
// (mantener) un caso correcto sigue preseleccionable. Ver R34-REGLAS.md.
// R3.4b · Paso 3 (DICTAMEN-R34 §9): K1 (respaldo verbal), K3 (E1/E2), K4 (valores por defecto) y R34-H
// (PR-ROL v2 + addendum: 26 pruebas). Escritas antes del código del paso 4.
import {test,expect,describe} from "vitest";
import {comprobarR34,R34_APAGADAS,R34_REGLAS,type R34,type ReglasR34} from "./compuertas";
import {comprobarR33} from "../r3-3-offline/compuertas";
import type {ElementoInternoV71} from "../../src/core/contracts/interpretacion-interna-v7-1";

const ctx={personas_a_cargo:["Amaro","Zulema","El hogar"],integrantes:["Odette"]};
const e=(titulo:string,p:string|null=null,tipo:"tarea"|"nota"="tarea"):ElementoInternoV71=>({tipo,titulo,persona_a_cargo:p,persona_base:p?"nombrada":"ninguna",ambito:"Compras",tiempo:[],alcance:"ninguno",plazo_fecha:null,plazo_hora:null,recurrencia:null,dirigida_a:null,confianza:"alta",motivo_nota:tipo==="nota"?"sin_accion":null});
const run=(s:string,...elementos:ElementoInternoV71[])=>comprobarR34(s,{elementos,descartes:[]},ctx);
const con=(R:Partial<ReglasR34>)=>(s:string,...elementos:ElementoInternoV71[])=>comprobarR34(s,{elementos,descartes:[]},ctx,{...R34_REGLAS,...R});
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
 // K1 (DICTAMEN-R34 §3.5): adjetivos o participios de estado, pretéritos y formas tras «ya» no son respaldo verbal.
 test("(−) K1: adjetivo de estado tras «está»",()=>degrada(run("La mesa está limpia; doblar el mantel",e("Limpiar la mesa"),e("Doblar el mantel")),0));
 test("(−) K1: participio de estado",()=>degrada(run("La pieza ya está ordenada; doblar el mantel",e("Ordenar la pieza"),e("Doblar el mantel")),0));
 test("(−) K1: acción ya realizada",()=>degrada(run("Ya compramos el pan; lavar la ropa",e("Comprar el pan"),e("Lavar la ropa")),0));
 test("(−) K1: participio sin verbo de estado",()=>degrada(run("El tapiz quedó encerado; pulir el mosaico",e("Encerar el tapiz"),e("Pulir el mosaico")),0));
 // K1′ (DICTAMEN-R34b §3.4): forma homógrafa de adjetivo de estado sin verbo copulativo delante.
 test("(−) K1′: adjetivo tras el objeto, con «tener»",()=>degrada(run("Tengo la pieza limpia; doblar el mantel",e("Limpiar la pieza"),e("Doblar el mantel")),0));
 test("(−) K1′: adjetivo tras el objeto, con «dejar»",()=>degrada(run("Dejamos la terraza limpia; regar las plantas",e("Limpiar la terraza"),e("Regar las plantas")),0));
 test("(−) K1′: adjetivo sin verbo",()=>degrada(run("La cocina limpia, guardar los platos",e("Limpiar la cocina"),e("Guardar los platos")),0));
 test("(−) K1′: «ya» a distancia y adjetivo homógrafo",()=>degrada(run("Ya tengo la loza seca; ordenar la despensa",e("Secar la loza"),e("Ordenar la despensa")),0));
 test("(+) K1′: verbo con sujeto y objeto sigue dando respaldo",()=>{const r=run("Zulema ordena la pieza y doblar el mantel",e("Ordenar la pieza"),e("Doblar el mantel"));limpio(r,0);limpio(r,1);});
 test("(+) K1: una forma verbal regular sigue dando respaldo",()=>{const r=run("Amaro limpia el mosaico y doblar el mantel",e("Limpiar el mosaico"),e("Doblar el mantel"));limpio(r,0);limpio(r,1);});
});

describe("R34-B argumento de otra acción (desactivada por defecto en R3.4b, K4; mecanismo con B activada)",()=>{
 const run=con({B_argumentoAjeno:true});
 test("K4: B desactivada por defecto",()=>expect(R34_REGLAS.B_argumentoAjeno).toBe(false));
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

describe("R34-E descartado prohibido (E1 retirada en R3.4b, K12; mecanismo de E1 con E1 activada)",()=>{
 const run=con({E1_parentesis:true});
 test("(+) paréntesis de contraste no se exige",()=>limpio(run("Doblar el mantel (no el tapiz)",e("Doblar el mantel"))));
 test("(+) número corregido",()=>limpio(run("Doblar dos, no, tres manteles",e("Doblar tres manteles"))));
 test("(+) negación con contraste",()=>limpio(run("No doblar el mantel sino el tapiz",e("Doblar el tapiz"))));
 test("(−) el título conserva lo contrastado",()=>degrada(run("Doblar el mantel (no el tapiz)",e("Doblar el mantel y el tapiz"))));
 test("(−) el título conserva el número corregido",()=>degrada(run("Doblar dos, no, tres manteles",e("Doblar dos manteles"))));
 test("(−) paréntesis explicativo sí se exige",()=>degrada(run("Doblar el mantel (el azul)",e("Doblar el mantel")),0,"sustantivo"));
 test("(mantener) lo contrastado se afirma en otra acción",()=>{const r=run("Doblar el mantel (no el tapiz); lavar el tapiz",e("Doblar el mantel"),e("Lavar el tapiz"));limpio(r,0);limpio(r,1);});
 // K3: E se divide en E1 (paréntesis y número corregido; relaja) y E2 (prohibición; degrada).
 test("K12: E1 apagada y E2 activa por defecto",()=>{expect(R34_REGLAS.E1_parentesis).toBe(false);expect(R34_REGLAS.E2_prohibicion).toBe(true);});
 test("K3: E1 sin E2 relaja el paréntesis de contraste",()=>limpio(con({E1_parentesis:true,E2_prohibicion:false})("Doblar el mantel (no el tapiz)",e("Doblar el mantel"))));
 test("K3: E1 sin E2 relaja el número corregido",()=>limpio(con({E1_parentesis:true,E2_prohibicion:false})("Doblar dos, no, tres manteles",e("Doblar tres manteles"))));
 test("K3: E2 sin E1 prohíbe lo negado en el título",()=>degrada(con({E1_parentesis:false})("No doblar el tapiz; doblar el mantel",e("Doblar el tapiz")),0,"descarte_en_titulo"));
 test("K3: sin E2 no hay prohibición",()=>expect(degr(con({E2_prohibicion:false})("No doblar el tapiz; doblar el mantel",e("Doblar el tapiz")),0,"descarte_en_titulo")).toEqual([]));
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

describe("R34-H beneficiario externo (PR-ROL v2 y addendum)",()=>{
 // Catálogo de las pruebas: personas a cargo Amaro, Zulema y El hogar; integrante Odette. Título fiel = captura.
 const h=(r:R34,i=0)=>r.registros[i].evidencias.filter(x=>x.degrada&&x.tipo==="identidad"&&x.fragmento.startsWith("beneficiario externo"));
 const una=(s:string,p:string,R:Partial<ReglasR34>={})=>con(R)(s,e(s,p));
 const si=(s:string,p:string)=>()=>expect(h(una(s,p)).length).toBeGreaterThan(0);
 const no=(s:string,p:string)=>()=>expect(h(una(s,p))).toEqual([]);
 const mantiene=(s:string,p:string)=>()=>limpio(una(s,p));
 test("P1 (+) para",si("Comprar un regalo para la madrina de Amaro","Amaro"));
 test("P2 (+) a",si("Llevarle el mantel bordado a la vecina de Zulema","Zulema"));
 test("P3 (+) artículo ante P",si("Comprarle un chal a la abuela de la Zulema","Zulema"));
 test("P4 (+) del + nombre",si("Envolver el mosaico para el padrino del Amaro","Amaro"));
 test("P5 (+) progenitor con «para»",si("Comprar una tarjeta para el papá de Zulema","Zulema"));
 test("N1 (−) sujeto",no("Llevar el pegamento que pidió la madrina de Amaro","Amaro"));
 test("N2 (−) fuente",no("Ensayar el baile que inventó la prima de Zulema","Zulema"));
 test("N3 (−) con",no("Coordinar con la madrina de Amaro el traslado al ensayo","Amaro"));
 test("N4 (−) complemento de un objeto (deriva de R6 del auditor)",no("Planchar el disfraz de abuela de Amaro","Amaro"));
 test("N5 (−) evento de P con palabra de la lista",no("Llevar el postre a la once de los abuelos de Zulema","Zulema"));
 test("N6 (−) encargo con «que»",no("Pedirle a la abuela de Amaro que lo busque en el ensayo","Amaro"));
 test("N7 (−) P fuera del patrón en el mismo segmento",no("Ayudar a Amaro a envolver el regalo para la madrina de Amaro","Amaro"));
 test("N8 (−) sin ranura de adjetivo",no("Envolver el obsequio para la amiga secreta de Amaro","Amaro"));
 test("N9 (−) homógrafo adjetivo en marco (CM-1)",no("Llevar el paquete a la oficina vecina de Zulema","Zulema"));
 test("N10 (−) relativo tras N de P: no cobertura (CM-3)",no("Llevarle mermelada a la madrina de Zulema que se mudó","Zulema"));
 test("N11 (−) homógrafo papas con artículo femenino (CM-4)",no("Calentar la salsa para las papas de Amaro","Amaro"));
 test("M1 (mantener) tía fuera de la lista",mantiene("Mandarle a la tía de Amaro el justificativo","Amaro"));
 test("M2 (mantener) proveedor (deriva de R7 del auditor)",mantiene("Pagarle al entrenador de Zulema la cuota de abril","Zulema"));
 test("M3 (mantener) objeto poseído",mantiene("Comprar cordones para las zapatillas de Amaro","Amaro"));
 test("M4 (mantener) progenitor con «a/al»",mantiene("Transferirle a la mamá de Amaro la mitad del furgón escolar","Amaro"));
 test("F1 varias acciones: alcance del segmento (deriva de F1 del auditor)",()=>{const s="Comprarle un regalo a la madrina de Amaro y llevar a Amaro al dentista",r=run(s,e("Comprar un regalo a la madrina de Amaro","Amaro"),e("Llevar a Amaro al dentista","Amaro"));expect(h(r,0).length).toBeGreaterThan(0);expect(h(r,1)).toEqual([]);});
 test("RR1 riesgo residual declarado (a): progenitor con «para»",si("Imprimir el informe para los papás de Zulema","Zulema"));
 test("RR2 riesgo residual declarado (b): palabra entre P y «que»",si("Pedirle a la vecina de Amaro hoy que lo lleve al ensayo","Amaro"));
 test("RR3 riesgo residual declarado (b): inciso entre P y «que»",si("Pedirle a la vecina de Amaro, si puede, que lo lleve al ensayo","Amaro"));
 const banco:[string,string][]=[["Comprar un regalo para la madrina de Amaro","Amaro"],["Llevarle el mantel bordado a la vecina de Zulema","Zulema"],["Comprarle un chal a la abuela de la Zulema","Zulema"],["Envolver el mosaico para el padrino del Amaro","Amaro"],["Comprar una tarjeta para el papá de Zulema","Zulema"],["Llevar el pegamento que pidió la madrina de Amaro","Amaro"],["Pedirle a la abuela de Amaro que lo busque en el ensayo","Amaro"],["Mandarle a la tía de Amaro el justificativo","Amaro"],["Transferirle a la mamá de Amaro la mitad del furgón escolar","Amaro"],["Imprimir el informe para los papás de Zulema","Zulema"]];
 test("I1 invariante: con H apagada no hay evidencia de H y el resto es igual en todo el banco",()=>{for(const [s,p] of banco){const off=una(s,p,{H_rolPersona:false}),on=una(s,p);expect(h(off)).toEqual([]);expect(off.registros.map(x=>x.evidencias)).toEqual(on.registros.map(x=>x.evidencias.filter(y=>!(y.tipo==="identidad"&&y.fragmento.startsWith("beneficiario externo")))));}});
 test("I2 K4/K12: valores por defecto (H activa; G, B y E1 apagadas)",()=>{expect(R34_REGLAS.E1_parentesis).toBe(false);expect(R34_REGLAS.H_rolPersona).toBe(true);expect(R34_REGLAS.G_beneficiarioMediado).toBe(false);expect(R34_REGLAS.B_argumentoAjeno).toBe(false);});
});

describe("Invariantes",()=>{
 const casos:[string,ElementoInternoV71[]][]=[["Comprar el tapiz y dos manteles",[e("Comprar el tapiz"),e("Comprar dos manteles")]],["Pulir el mosaico de la casa",[e("Pulir el mosaico","El hogar")]],["Doblar el mantel (no el tapiz)",[e("Doblar el mantel")]],["Llevar la carpeta a la profesora de Zulema",[e("Llevar la carpeta a la profesora de Zulema","Zulema")]]];
 test("con todas las reglas apagadas, R3.4 es idéntica a R3.3",()=>{for(const [s,els] of casos)expect(comprobarR34(s,{elementos:els,descartes:[]},ctx,R34_APAGADAS)).toEqual(comprobarR33(s,{elementos:els,descartes:[]},ctx));});
 test("solo degrada: no cambia títulos, personas ni tipos; solo baja confianza",()=>{for(const [s,els] of casos){const r=comprobarR34(s,{elementos:els,descartes:[]},ctx);r.salida.elementos.forEach((x,i)=>{expect({...x,confianza:els[i].confianza}).toEqual(els[i]);expect(["alta","baja",els[i].confianza]).toContain(x.confianza);});}});
 test("determinista",()=>{for(const [s,els] of casos)expect(JSON.stringify(comprobarR34(s,{elementos:els,descartes:[]},ctx))).toBe(JSON.stringify(comprobarR34(s,{elementos:els,descartes:[]},ctx)));});
});
