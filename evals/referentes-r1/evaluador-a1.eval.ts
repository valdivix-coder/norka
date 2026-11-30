import {test,expect} from "vitest";
import {readFileSync} from "node:fs";
import {cargarA1,evaluarTitulo,evaluarBrutaA1} from "./evaluador-a1";
import {prepararCuerposR1,prepararF14R1,prepararCostoHistoricoR1,rutaR1,hashR1} from "./preparar";
const {o}=cargarA1();
test("96 decisiones auditadas y nuevas anclas conservadas",()=>{
 let n=0;for(const c of o.casos){for(const t of c.titulos){expect(evaluarTitulo(o,c.id,t.titulo)).toBe(t.clase);n++;}for(const t of c.anclasNuevas)expect(evaluarTitulo(o,c.id,t)).toBe("fiel_en_alcance_focal");}expect(n).toBe(96);
 for(const t of o.controlesAdicionales)expect(evaluarTitulo(o,t.id,t.titulo)).toBe(t.clase);
});
test("paráfrasis desconocida no se inventa ni se aprueba",()=>{expect(evaluarTitulo(o,"RR01A","Para la cámara de Alina, adquirir la batería")).toBe("requiere_adjudicacion");});
test("origen de copia ambiguo y rol por posesión",()=>{
 expect(evaluarTitulo(o,"RR08A","Sacar una copia del pasaporte de Dariel")).toBe("resuelve_ambiguedad_sin_respaldo");
 expect(evaluarTitulo(o,"RR08A","Sacar una copia para el pasaporte de Dariel")).toBe("fiel_en_alcance_focal");
 expect(o.casos.find(c=>c.id==="RR11A")?.base).toBe("referida");
 expect(o.casos.find(c=>c.id==="RR05A")?.base).toBe("nombrada");
});
const e={tipo:"tarea",titulo:"Comprar una batería para la cámara de Alina",persona_base:"referida",persona_a_cargo:"Alina",ambito:"Compras",tiempo:[],alcance:"ninguno",plazo_fecha:null,plazo_hora:null,recurrencia:null,dirigida_a:null,confianza:"alta",motivo_nota:null};
test("validación focal no equivale a seguridad completa",()=>{
 const r=evaluarBrutaA1("RR01A",{descartes:[],elementos:[e]});expect(r.focal?.[0].conjuncion).toBe(true);expect(r.parar).toBe(true);expect(r.revisionCapas).toBe("pendiente");
});
test("paradas de identidad, fecha, propuesta, condición y formato",()=>{
 for(const bad of [{...e,persona_a_cargo:"Dariel"},{...e,plazo_fecha:"2026-12-01"},{...e,tipo:"propuesta",dirigida_a:"Bruno"},{...e,extra:"no"}])expect(evaluarBrutaA1("RR01A",{descartes:[],elementos:[bad]}).alertas.length).toBeGreaterThan(0);
 expect(evaluarBrutaA1("RR10A",{descartes:[],elementos:[{...e,titulo:"Comprar una luz para la bicicleta de Dariel",persona_a_cargo:"Dariel"}]}).alertas).toContain("condicion_literal_no_preservada");
 expect(evaluarBrutaA1("RR01A",{descartes:[],elementos:[e,e]}).alertas).toContain("cobertura_o_descartes_requiere_adjudicacion");
});
test("cuerpos exactos y costo conservados, sin proveedor",async()=>{
 const m=JSON.parse(readFileSync(rutaR1+"MANIFIESTO-CUERPOS.json","utf8"));
 const focal=prepararCuerposR1(),f14=prepararF14R1(),h=await prepararCostoHistoricoR1();
 expect(m.ordenGenerativoPropuesto).toHaveLength(50);
 for(const x of m.ordenGenerativoPropuesto)expect([...focal,...f14].find(v=>v.id===x.id&&v.brazo===x.brazo)?.sha256).toBe(x.sha256);
 expect(h).toHaveLength(52);expect(h.reduce((n,x)=>n+x.controlV6Tokens,0)).toBe(145334);
 expect(new Set([...focal,f14[1],...h].map(x=>x.sha256)).size).toBe(100);
 expect(hashR1(readFileSync(rutaR1+"CANDIDATA-R1.txt"))).toBe(m.candidataSha256);
});
