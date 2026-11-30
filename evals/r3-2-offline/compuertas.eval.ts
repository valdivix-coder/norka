import {test,expect} from "vitest";
import {comprobarR32,compuertaFinal} from "./compuertas";
import type {ElementoInternoV71,SalidaInternaV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
const ctx={personas_a_cargo:["Irene","Saúl","El hogar"],integrantes:["Noemí"]};
const e=(titulo:string,persona:string|null="Irene"):ElementoInternoV71=>({tipo:"tarea",titulo,persona_a_cargo:persona,persona_base:persona?"nombrada":"ninguna",ambito:"Compras",tiempo:[],alcance:"ninguno",plazo_fecha:null,plazo_hora:null,recurrencia:null,dirigida_a:null,confianza:"alta",motivo_nota:null});
const run=(texto:string,x:ElementoInternoV71,descartes:SalidaInternaV71["descartes"]=[])=>comprobarR32(texto,{elementos:[x],descartes},ctx);
const flags=(r:ReturnType<typeof run>,t:string)=>r.registros[0].evidencias.filter(x=>x.tipo===t&&x.degrada);
test("ventana completa: cantidad antecedente; equivalencia cardinal y monto",()=>{
 expect(flags(run("Los archivadores de Irene necesitan cinco separadores; adquirirlos",e("Adquirir separadores para los archivadores de Irene")),"numero")).toHaveLength(1);
 expect(flags(run("Adquirir cinco separadores para Irene",e("Adquirir 5 separadores para Irene")),"numero")).toHaveLength(0);
 expect(flags(run("Adquirir una cortina para Irene si vale menos de $9.000",e("Adquirir cortina para Irene")),"condicion")).toHaveLength(1);
 expect(flags(run("Adquirir una cortina para Irene si vale menos de $9.000",e("Adquirir cortina para Irene si vale menos de $9000")),"monto")).toHaveLength(0);
});
test("nominal vs adjetivo: cabeza ausente degrada, modificador posnominal se registra",()=>{
 expect(flags(run("La cometa de Irene requiere una cuerda resistente; sustituirla",e("Sustituir la cuerda de Irene")),"sustantivo").map(x=>x.fragmento)).toContain("cometa");
 const r=run("Adquirir una cuerda resistente para Irene",e("Adquirir cuerda para Irene"));
 expect(r.registros[0].evidencias.some(x=>x.fragmento==="resistente"&&!x.degrada)).toBe(true);
 expect(r.revisiones).toHaveLength(0);
});
test("correcciones literales: referente descartado no exigido; otro no desaparece",()=>{
 const r=run("Adquirir la cuerda de Irene, no, de Saúl",e("Adquirir la cuerda de Saúl","Saúl"),[{evidencia:"de Irene",motivo:"correccion"}]);
 expect(r.registros[0].evidencias.some(x=>x.fragmento==="irene"&&x.degrada)).toBe(false);
 expect(flags(run("Adquirir la cuerda de Irene",e("Adquirir una aguja para Irene")),"sustantivo").map(x=>x.fragmento)).toContain("cuerda");
});
test("identidad: poseedor externo o integrante, beneficiario no literal; control directo y hogar",()=>{
 expect(flags(run("La cometa es de Noemí; adquirir una cuerda para Irene",e("Adquirir cuerda para la cometa de Noemí")),"identidad")).not.toHaveLength(0);
 expect(flags(run("La cometa pertenece a Ulises; Irene avisó",e("Adquirir cuerda para la cometa de Ulises")),"identidad")).not.toHaveLength(0);
 expect(flags(run("Adquirir cuerda para ella",e("Adquirir cuerda para Irene")),"identidad")).not.toHaveLength(0);
 expect(flags(run("Adquirir cuerda para Irene",e("Adquirir cuerda para Irene")),"identidad")).toHaveLength(0);
 expect(flags(run("Adquirir cortina para nuestra casa",e("Adquirir cortina para la casa","El hogar")),"identidad")).toHaveLength(0);
});
test("monotonía estricta y contraejemplo de dos acciones legítimas",()=>{
 const raw={descartes:[],elementos:[e("Adquirir cuerda"),e("Adquirir aguja","Saúl")]},s=JSON.stringify(raw),r=comprobarR32("Adquirir cuerda para Irene y adquirir aguja para Saúl",raw,ctx);
 expect(r.fusiones).toEqual([]);expect(JSON.stringify(raw)).toBe(s);
 for(const [i,x] of r.salida.elementos.entries()){expect({...x,confianza:raw.elementos[i].confianza}).toEqual(raw.elementos[i]);}
 const x=compuertaFinal(raw.elementos,[{por_revisar:false},{por_revisar:true}],[0],r);
 expect(x.preseleccion.every(i=>i===0)).toBe(true);expect(x.aplicable[1].por_revisar).toBe(true);
});

test("no destruir adyacencia gramatical al omitir un nombre; los artículos capitalizados no son nombres",()=>{
 const r=run("El cuaderno de Irene requiere una cubierta; adquirirla",e("Adquirir una cubierta para el cuaderno"));
 expect(r.registros[0].evidencias.some(x=>x.tipo==="sustantivo"&&x.fragmento==="requiere")).toBe(false);
 const z=run("La cubierta de la agenda de Irene; sustituirla",e("Sustituir la cubierta de la agenda"));
 expect(z.registros[0].evidencias.some(x=>x.tipo==="identidad"&&x.fragmento.endsWith(": La"))).toBe(false);
});
