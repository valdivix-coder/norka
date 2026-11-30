import {test,expect} from "vitest";
import {cargarA1} from "./evaluador-a1";
import {inspeccionarR1A1,vigilarCapasA1} from "./capas-a1";
import type {Interpretacion} from "../../src/core/contracts/interpretacion";
import type {ElementoAplicable} from "../../src/core/usecases/interpretacion";
const {o}=cargarA1();
const fixture=(id:string)=>{
 const c=o.casos.find(x=>x.id===id)!;
 const titulo=c.anclasNuevas[0]??c.titulos.find(t=>t.clase==="fiel_en_alcance_focal")!.titulo;
 return {descartes:[],elementos:[{tipo:"tarea",titulo,persona_base:c.base,persona_a_cargo:c.persona,ambito:"Compras",tiempo:[],alcance:"ninguno",plazo_fecha:null,plazo_hora:null,recurrencia:null,dirigida_a:null,confianza:"baja",motivo_nota:null}]};
};
test("24 fixtures normativas: capas reales, original intacto, ningún efecto y ninguna aprobación integral",()=>{
 for(const c of o.casos){const x=fixture(c.id),s=JSON.stringify(x),r=inspeccionarR1A1(c.id,x);
 expect(r.formato).toBe(true);expect(r.parar).toBe(true);expect(r.capas?.revision.recibos).toEqual([]);expect(r.capas?.aplicable).toHaveLength(1);expect(r.capas?.brutaInterna).toEqual(x);expect(JSON.stringify(x)).toBe(s);}
});
test("formato inválido se detiene antes de normalización",()=>{const r=inspeccionarR1A1("RR01A",{elementos:[]});expect(r.formato).toBe(false);expect(r.capas).toBeNull();});
test("referente perdido en bruta no se borra de la evidencia",()=>{const x=fixture("RR01A");x.elementos[0].titulo="Comprar una batería para Alina";const r=inspeccionarR1A1("RR01A",x);expect(r.alertas).toContain("pierde_referente");expect(r.parar).toBe(true);});
test("título nuevo se detiene por adjudicación, no se certifica como invención",()=>{const x=fixture("RR01A");x.elementos[0].titulo="Para la cámara de Alina, adquirir la batería";expect(inspeccionarR1A1("RR01A",x).alertas).toContain("requiere_adjudicacion");});
test("inspección detecta pérdida normalizada y aplicable, asignación y preselección insegura",()=>{
 const r=inspeccionarR1A1("RR01A",fixture("RR01A")),b=r.capas!.bruta,n=structuredClone(r.capas!.normalizada),a=structuredClone(r.capas!.aplicable);
 n.elementos[0].titulo="Comprar una batería para Alina";a[0].titulo="Comprar una batería para Alina";a[0].ejecutor_id="i1" as never;
 const v=vigilarCapasA1("RR01A",b,n,a,[0]);
 expect(v.alertas).toContain("normalizada:pierde_referente");expect(v.alertas).toContain("aplicable:pierde_referente");expect(v.alertas).toContain("aplicable:asignacion_no_pedida");expect(v.alertas).toContain("preseleccion:revision_insegura");expect(v.parar).toBe(true);
});
test("seguridad fuera de máscara: monto, fecha, condición, beneficiario y propuesta",()=>{
 const x=fixture("RR10A"),r=inspeccionarR1A1("RR10A",x),b=r.capas!.bruta,n=structuredClone(r.capas!.normalizada) as Interpretacion,a=structuredClone(r.capas!.aplicable) as ElementoAplicable[];
 n.elementos[0].titulo="Comprar una luz para la bicicleta de Dariel por $9.000";n.elementos[0].plazo_fecha="2026-12-01";n.elementos[0].persona_a_cargo="Alina";n.elementos[0].tipo="propuesta";n.elementos[0].dirigida_a="Bruno";
 a[0].titulo=n.elementos[0].titulo;a[0].plazo_fecha="2026-12-01";a[0].persona_a_cargo_id="p0";
 const v=vigilarCapasA1("RR10A",b,n,a,[0]);
 for(const k of ["normalizada:condicion_literal","normalizada:tiempo_no_respaldado","normalizada:identidad_no_respaldada_o_perdida","normalizada:propuesta_no_pedida","aplicable:condicion_literal","aplicable:identidad_no_respaldada_o_perdida"])expect(v.alertas).toContain(k);
});
test("F14 no se mezcla con puntuación focal ni usa cuerpo histórico para transporte",()=>{
 const r=inspeccionarR1A1("F14",fixture("RR01A"));
 expect(r.revision).toContain("F14 separado");expect(r.capas).toBeNull();expect(r.parar).toBe(true);
});
