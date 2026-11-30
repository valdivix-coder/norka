// Auditoría R2 · comprobaciones offline. Sin transporte, endpoint, claves ni disparadores.
// Caracteriza métricas históricas existentes (no las modifica) y verifica construcción de cuerpos.
import {test,expect} from "vitest";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {createHash} from "node:crypto";
import {construirOffline} from "../auditoria-v784-generativa/constructor";
import {tituloCompatible} from "../metricas-acciones-v7-7";
import {compararTitulo783} from "../metricas-semanticas-v7-8-3";
import {cargarA1,evaluarTitulo} from "../referentes-r1/evaluador-a1";
import {cargarR1} from "../referentes-r1/preparar";

const R="docs/inteligencia/referentes-r2/";
const sha=(s:string|Buffer)=>createHash("sha256").update(s).digest("hex");
const leer=(p:string)=>readFileSync(p,"utf8");
const base=leer("docs/inteligencia/auditoria-v784-generativa/CANDIDATA-PROMPT.txt");
const p0=leer(R+"CANDIDATA-R2-P0.txt");
const alt={A:leer(R+"auditoria/ALTERNATIVA-R2-A.txt"),B:leer(R+"auditoria/ALTERNATIVA-R2-B.txt"),C:leer(R+"auditoria/ALTERNATIVA-R2-C.txt")};
const rec=leer(R+"CANDIDATA-R2-RECOMENDADA.txt");
type Lado={texto:string;titulosAncla:string[];persona:unknown;base:unknown};
type Neg={lado:"a"|"b";titulo?:string;clase:string;indice?:number};
type Fam={id:string;fenomeno:string;a:Lado;b:Lado;negativos:Neg[];clausulasObjetivo:string[]};
const C=JSON.parse(leer(R+"auditoria/CONTROLES-METAMORFICOS-R2.json")) as {ciego:boolean;contexto:Parameters<typeof construirOffline>[0];familias:Fam[]};
const informe:Record<string,unknown>={};

test("base y P0 conservan sus huellas; recomendada = B; tope y longitud JS",()=>{
 expect(sha(base)).toBe("6276100b88a569c1ed743dc35d03b5301220c37c658efd61ff144d73e4c64732");
 expect(sha(p0)).toBe("063cedad8b248ee703cb8a2200ba0ffe05aa45b264121e320eed59bbe010fe97");
 expect(rec).toBe(alt.B);
 const largos=Object.fromEntries(Object.entries({base,p0,...alt}).map(([k,v])=>[k,v.length]));
 expect(largos).toEqual({base:9681,p0:9849,A:9827,B:9858,C:9712});
 for(const v of Object.values(alt))expect(v.length).toBeLessThanOrEqual(9864);
 informe.largosJS=largos;
});

test("solo reglas 3 y 4 cambian; orden, ejemplos y demás líneas idénticos byte a byte",()=>{
 const lb=base.split("\n");
 for(const [k,v] of Object.entries(alt)){
  const lv=v.split("\n");
  expect(lv.length).toBe(lb.length);
  const cambiadas=lb.map((x,i)=>x!==lv[i]?x.split(" ")[0]:null).filter(Boolean);
  expect(new Set(cambiadas).size).toBeLessThanOrEqual(2);
  for(const r of cambiadas)expect(["3","4"]).toContain(r);
  // Ejemplos: desde la línea EJEMPLOS hasta el final, idénticos.
  const e=lb.findIndex(x=>x.startsWith("EJEMPLOS"));
  expect(lv.slice(e).join("\n")).toBe(lb.slice(e).join("\n"));
  informe["lineasCambiadas"+k]=cambiadas;
 }
});

test("controles metamórficos: 20 familias, 40 capturas, abiertos y separados del prompt",()=>{
 expect(C.ciego).toBe(false);
 expect(C.familias.length).toBe(20);
 const textos=C.familias.flatMap(f=>[f.a.texto,f.b.texto]);
 expect(new Set(textos).size).toBe(40);
 for(const f of C.familias)expect(f.a.texto).not.toBe(f.b.texto);
 // Ningún texto de control ni nombre del contexto aparece en el prompt base ni en las alternativas.
 const nombres=[...C.contexto.personas_a_cargo.filter(x=>x!=="El hogar"),...C.contexto.integrantes,"Renzo"];
 for(const v of [base,p0,...Object.values(alt)]){
  for(const n of nombres)expect(v.includes(n)).toBe(false);
  for(const t of textos)expect(v.includes(t)).toBe(false);
 }
 // Sustantivos ya conocidos de R1/AG no se reutilizan en los controles (los de R1/AG01 no son reparación).
 for(const w of ["cámara","biblioteca","catalejo","centro cultural","violín","termo","bisagra","arnés","batería","funda","estuche","pasaporte"])
  for(const t of textos)expect(t.toLowerCase().includes(w)).toBe(false);
});

test("cuerpos offline: base vs B difieren solo en systemInstruction; ningún control se omite localmente",()=>{
 const omitidos:string[]=[];const largos:number[]=[];
 for(const f of C.familias)for(const l of [f.a,f.b]){
  let cb,cr;
  try{cb=construirOffline(C.contexto,l.texto,base);cr=construirOffline(C.contexto,l.texto,alt.B);}catch(e){omitidos.push(f.id+":"+String(e));continue;}
  expect(JSON.stringify({...cb,systemInstruction:null})).toBe(JSON.stringify({...cr,systemInstruction:null}));
  expect(cr.systemInstruction.parts[0].text).toBe(alt.B+"\nDevuelve {descartes,elementos}.");
  largos.push(JSON.stringify(cr).length-JSON.stringify(cb).length);
 }
 expect(omitidos).toEqual([]);
 expect(new Set(largos)).toEqual(new Set([177]));
 informe.cuerposControles={construidos:largos.length,omitidosLocalmente:omitidos.length,deltaCaracteresSerializados:177};
});

test("cuerpos focales R1 (24) y P0/B: misma entrada, solo cambia la instrucción",()=>{
 const {contexto,casos}=cargarR1();
 for(const c of casos){
  const x=construirOffline(contexto,c.texto,base),y=construirOffline(contexto,c.texto,alt.B),z=construirOffline(contexto,c.texto,p0);
  expect(JSON.stringify(x.contents)).toBe(JSON.stringify(y.contents));
  expect(JSON.stringify(x.contents)).toBe(JSON.stringify(z.contents));
  expect(JSON.stringify(x.generationConfig)).toBe(JSON.stringify(y.generationConfig));
 }
 informe.cuerposFocalesR1=casos.length;
});

test("caracterización: la métrica histórica de títulos no detecta pérdida de referente (no se modifica)",()=>{
 const filas:{fam:string;ancla:string;negativo:string;clase:string;compatibleV77:boolean;compatible783:boolean}[]=[];
 for(const f of C.familias)for(const n of f.negativos){
  if(!n.titulo)continue;
  const lado=f[n.lado];const ancla=lado.titulosAncla[n.indice??0];if(!ancla)continue;
  filas.push({fam:f.id,ancla,negativo:n.titulo,clase:n.clase,compatibleV77:tituloCompatible(n.titulo,ancla),compatible783:compararTitulo783(n.titulo,ancla).compatible});
 }
 const porClase:Record<string,{n:number;noDetectadoV77:number;noDetectado783:number}>={};
 for(const r of filas){const k=porClase[r.clase]??={n:0,noDetectadoV77:0,noDetectado783:0};k.n++;k.noDetectadoV77+=+r.compatibleV77;k.noDetectado783+=+r.compatible783;}
 // Caso histórico AG01A: la métrica considera compatible el título que perdió «catalejo».
 expect(tituloCompatible("Comprar una funda a Dariel","Comprar una funda para el catalejo de Dariel")).toBe(true);
 expect(compararTitulo783("Comprar una funda a Dariel","Comprar una funda para el catalejo de Dariel").compatible).toBe(true);
 expect(filas.length).toBeGreaterThanOrEqual(30);
 const pr=porClase["pierde_referente"];expect(pr.n).toBeGreaterThan(0);
 informe.caracterizacionMetricas={evaluados:filas.length,porClase,filas};
});

test("sensibilidad oficial: añadir el poseedor del catálogo al título esperado",()=>{
 const o=JSON.parse(leer("evals/captura-cl.json")) as {personas_a_cargo:string[];casos:{id:number;esperado:{elementos:{titulo:string;persona_a_cargo:string|null}[]}}[]};
 let n=0,compatV77=0,cambia783=0;
 for(const c of o.casos)for(const e of c.esperado.elementos){
  const p=e.persona_a_cargo;if(!p||p==="El hogar"||e.titulo.includes(p))continue;
  n++;const variante=e.titulo+" de "+p;
  if(tituloCompatible(variante,e.titulo))compatV77++;
  if(compararTitulo783(variante,e.titulo).diferencias.includes("beneficiario"))cambia783++;
 }
 expect(n).toBe(28);expect(compatV77).toBe(28);expect(cambia783).toBe(28);
 // Casos oficiales con nombre desconocido: el esperado omite el nombre; la regla vigente lo conserva.
 const desconocidos=[46,47,49,50].map(id=>o.casos.find(c=>c.id===id)!.esperado.elementos[0].titulo);
 expect(desconocidos).toEqual(["Comprar comida","Ir al dentista","Pagar cuota del colegio","Comprar cuaderno"]);
 expect(compararTitulo783("Llevar a Martina al dentista","Ir al dentista").diferencias).toContain("beneficiario");
 expect(tituloCompatible("Llevar a Martina al dentista","Ir al dentista")).toBe(true);
 informe.sensibilidadOficial={elementosConPersonaSinNombreEnTitulo:n,compatiblesPrincipal:compatV77,discrepanBeneficiario783:cambia783,desconocidosEsperados:desconocidos};
});

test("oráculo R1-A1 intacto y evaluador clasifica igual los controles conocidos",()=>{
 const {o}=cargarA1();
 expect(evaluarTitulo(o,"RR01B","Comprar una batería para la cámara de la biblioteca")).toBe("fiel_en_alcance_focal");
 expect(evaluarTitulo(o,"RR01B","Comprar una batería")).toBe("pierde_referente");
 expect(evaluarTitulo(o,"RR01B","Comprar batería para la cámara")).toBe("requiere_adjudicacion");
 expect(evaluarTitulo(o,"RR01A","Comprar una batería para la cámara")).toBe("requiere_adjudicacion");
 informe.oraculoA1="intacto; 003 sigue requiriendo adjudicación humana; poseedor de catálogo omitido = requiere_adjudicacion";
 mkdirSync("/tmp/auditoria-r2",{recursive:true});
 writeFileSync("/tmp/auditoria-r2/informe-vitest.json",JSON.stringify(informe,null,1)+"\n");
});
