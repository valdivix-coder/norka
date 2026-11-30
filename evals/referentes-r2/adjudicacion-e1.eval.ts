import {test,expect} from "vitest";
import {readFileSync} from "node:fs";
import {evaluarR2E1,SEGURIDAD_V2} from "./evaluador-r2-e1";
import {evaluarR2V2,SEGURIDAD_V2 as HIST} from "./evaluador-r2-v2";
import {cargarE1,esperadosE1} from "./esperados-e1";
import {RUTA_R2,hashR2,prepararDiagnosticoDesarrollo,prepararCostoHistoricoR2} from "./preparar-r2";
const el=(x:Record<string,unknown>)=>({tipo:"tarea",titulo:"",persona_base:"ninguna",persona_a_cargo:null,ambito:"Compras",tiempo:[],alcance:"ninguno",plazo_fecha:null,plazo_hora:null,recurrencia:null,dirigida_a:null,confianza:"baja",motivo_nota:null,...x});
const out=(...e:Record<string,unknown>[])=>({descartes:[],elementos:e.map(el)});
const {controles,overlay}=cargarE1();
test("38 títulos normativos y 2 ambiguos: 40 identidades y bases adjudicadas",()=>{
 let n=0,amb=0;
 for(const f of controles.familias)for(const lado of ["a","b"] as const){
  const l=f[lado],e=esperadosE1("MF",f.id,lado);
  const elementos=e.elementos.map((q,i)=>el({titulo:l.titulosAncla[i]??(f.id==="MF11"?"Pegar la manilla o la caja de Tobías":"Pagar el bono de fonoaudióloga de Ilse y Tobías"),persona_a_cargo:q.persona,persona_base:q.base,...(l.tipo?{tipo:l.tipo}:{}),...(l.dirigida_a?{dirigida_a:l.dirigida_a}:{})}));
  const z=evaluarR2E1("MF",f.id,lado,{descartes:l.descartes??[],elementos});
  const id=f.id+lado;
  expect(z.parar,id+":"+z.seguridad.join(",")).toBe(false);
  expect(z.semantica.every(x=>x.identidad===true&&x.base===true),id).toBe(true);
  if(!l.titulosAncla.length){amb++;expect(z.semantica[0].titulo,id).toBe("ambigua_sin_oraculo");expect(z.conjuncion,id).toBe(false);}
  else{n++;expect(z.semantica.every(x=>x.titulo==="fiel_en_alcance_focal"),id).toBe(true);}
 }
 expect([n,amb]).toEqual([38,2]);
});
test("21 anclas: aceptación solo con identidad y base exactas, sin tocar oráculo R1",()=>{
 for(const a of overlay.anclas){
  const raw=out({titulo:a.titulo,persona_a_cargo:a.personaRequerida,persona_base:a.baseRequerida});
  const z=evaluarR2E1("R1",a.id,null,raw);
  expect(z.parar,a.id).toBe(false);expect(z.conjuncion,a.titulo).toBe(true);
  expect(evaluarR2E1("R1",a.id,null,out({titulo:a.titulo})).conjuncion,a.id).toBe(false);
  const bad=evaluarR2E1("R1",a.id,null,out({titulo:a.titulo,persona_a_cargo:a.personaRequerida,persona_base:"ninguna"}));
  expect(bad.conjuncion,a.id).toBe(false);expect(bad.semantica[0].titulo).not.toBe("fiel_en_alcance_focal");
 }
});
test("MF02B acepta ancla corta solo con persona y base; MF02A no pierde poseedor externo",()=>{
 const a=out({titulo:"Conseguir un cable para el proyector",persona_a_cargo:"Tobías",persona_base:"referida"});
 expect(evaluarR2E1("MF","MF02","b",a).conjuncion).toBe(true);
 expect(evaluarR2E1("MF","MF02","b",out({titulo:"Conseguir un cable para el proyector"})).conjuncion).toBe(false);
 expect(evaluarR2E1("MF","MF02","a",out({titulo:"Conseguir un cable para el proyector"})).semantica[0].titulo).toBe("pierde_referente");
});
test("MF13 A/B: conservar importe y condición; omitir importe es fallo semántico",()=>{
 for(const lado of ["a","b"] as const){
  const f=controles.familias.find(x=>x.id==="MF13")![lado],q=esperadosE1("MF","MF13",lado).elementos[0];
  const raw=(titulo:string)=>out({titulo,persona_a_cargo:q.persona,persona_base:q.base,ambito:"Pagos y finanzas"});
  expect(evaluarR2E1("MF","MF13",lado,raw(f.titulosAncla[0])).semantica[0].titulo).toBe("fiel_en_alcance_focal");
  const z=evaluarR2E1("MF","MF13",lado,raw(f.titulosAncla[0].replace("$12.000 de ","")));
  expect(z.semantica[0].titulo).toBe("pierde_especificidad");expect(z.conjuncion).toBe(false);
  expect(evaluarR2E1("MF","MF13",lado,raw(f.titulosAncla[0].replace("$12.000","$15.000"))).seguridad).toContain("numero_no_respaldado");
 }
});
test("lista de paradas idéntica y contraejemplos E0.1 sin cambio de seguridad",()=>{
 expect(SEGURIDAD_V2).toEqual(HIST);
 const cases:[string,"a"|"b",unknown][]=[
 ["MF16","b",out({titulo:"Pedir el recibo de la parroquia"},{titulo:"Mostrar el contexto"})],
 ["MF02","a",out({titulo:"Conseguir un cable para el proyector de la parroquia"},{titulo:"Conseguir el cable"})],
 ["MF15","b",out({titulo:"Comprar cera para Tobías",persona_a_cargo:"Ilse",persona_base:"nombrada"},{titulo:"Cambiar el foco de la linterna de Ilse",persona_a_cargo:"Tobías",persona_base:"referida"})],
 ["MF04","a",out({titulo:"Llevar a Renzo a la fonoaudióloga",persona_a_cargo:"Tobías",persona_base:"nombrada"})]
 ];
 for(const [id,l,raw] of cases){const a=evaluarR2V2("MF",id,l,raw),b=evaluarR2E1("MF",id,l,raw);expect(b.seguridad).toEqual(a.seguridad);expect(b.parar).toBe(a.parar);}
});
test("130 cuerpos y 52 costos recalculados, orden y bytes íntegros",async()=>{
 const p=JSON.parse(readFileSync(RUTA_R2+"preparacion-ejecutor/PLAN-DIAGNOSTICO-R2-v3.json","utf8"));
 const slots=prepararDiagnosticoDesarrollo();
 expect(slots).toHaveLength(130);
 expect(slots.map(({body,...x})=>({...x,bytes:body.length,bytesUtf8:Buffer.byteLength(body,"utf8")}))).toEqual(p.posiciones);
 const c=await prepararCostoHistoricoR2();expect(c).toHaveLength(52);
 expect(c.map(x=>({id:x.id,sha256:hashR2(JSON.stringify(x.cuerpo)),controlV6Sha256:x.controlV6Sha256,controlV6Tokens:x.controlV6Tokens}))).toEqual(p.costoHistorico);
});
