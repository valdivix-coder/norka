// Preparación R2 para el ejecutor: plan, cuerpos y evaluador. Salidas sintéticas de prueba, no respuestas de Gemini.
import {test,expect} from "vitest";
import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {prepararDiagnosticoDesarrollo,prepararCostoHistoricoR2,hashR2,RUTA_R2,SEMILLA_R2} from "./preparar-r2";
import {evaluarR2} from "./evaluador-r2";
import {prepararCuerposR1,prepararCostoHistoricoR1} from "../referentes-r1/preparar";

const PLAN=RUTA_R2+"preparacion-ejecutor/PLAN-DIAGNOSTICO-R2.json";
const el=(x:Record<string,unknown>)=>({tipo:"tarea",titulo:"",persona_base:"ninguna",persona_a_cargo:null,ambito:"Compras",tiempo:[],alcance:"ninguno",plazo_fecha:null,plazo_hora:null,recurrencia:null,dirigida_a:null,confianza:"baja",motivo_nota:null,...x});
const out=(...e:Record<string,unknown>[])=>({descartes:[],elementos:e.map(el)});

test("plan de desarrollo: 65 pares, 130 posiciones, brazos balanceados, solo cambia la instrucción",async()=>{
 const s=prepararDiagnosticoDesarrollo();
 const pares=new Map<string,typeof s>();for(const x of s)pares.set(x.par,[...(pares.get(x.par)??[]),x]);
 expect(pares.size).toBe(65);
 let basePrimero=0;
 for(const [,v] of pares){
  expect(v.map(x=>x.brazo).sort()).toEqual(["estructural","r2b"]);
  expect(v[1].posicion).toBe(v[0].posicion+1);
  if(v[0].brazo==="estructural")basePrimero++;
  const [a,b]=v.map(x=>JSON.parse(x.body));
  expect(JSON.stringify(a.contents)).toBe(JSON.stringify(b.contents));
  expect(JSON.stringify(a.generationConfig)).toBe(JSON.stringify(b.generationConfig));
 }
 expect(basePrimero).toBe(33);
 // Los cuerpos estructurales focales son idénticos a los ya medidos en R1-A1 (comparabilidad por huella).
 const r1=prepararCuerposR1().filter(x=>x.brazo==="estructural");
 for(const x of s.filter(x=>x.fuente==="R1"&&x.brazo==="estructural"))expect(r1.find(y=>y.id===x.id)!.sha256).toBe(x.sha256);
 const costo=await prepararCostoHistoricoR2(),r1c=await prepararCostoHistoricoR1();
 expect(costo.length).toBe(52);
 expect(costo.reduce((a,x)=>a+x.controlV6Tokens,0)).toBe(145334);
 for(const x of costo){const y=r1c.find(z=>z.id===x.id)!;expect(JSON.stringify({...x.cuerpo,systemInstruction:null})).toBe(JSON.stringify({...y.cuerpo,systemInstruction:null}));}
 const plan={version:"R2-desarrollo-1",estado:"preparado, no autorizado, no activo",semilla:SEMILLA_R2,modelo:"gemini-3.5-flash-lite",conocido:true,ciego:false,
  posiciones:s.map(({body,...r})=>({...r,bytes:body.length})),costoHistorico:costo.map(x=>({id:x.id,sha256:x.sha256,controlV6Sha256:x.controlV6Sha256,controlV6Tokens:x.controlV6Tokens})),
  limites:{posiciones:130,intentosMaximos:130,reintentos:"0 semánticos; 1 solo para 503/timeout si la autorización lo dice",conteos:52}};
 const texto=JSON.stringify(plan,null,1)+"\n";
 if(!existsSync(PLAN))writeFileSync(PLAN,texto); // solo la primera vez; después debe coincidir byte a byte
 expect(readFileSync(PLAN,"utf8")).toBe(texto);
 expect(hashR2(texto)).toMatch(/^[0-9a-f]{64}$/);
});

test("evaluador R2: salidas fieles no detienen y cumplen conjunción",()=>{
 const r=evaluarR2("MF","MF02","a",out({titulo:"Conseguir un cable para el proyector de la parroquia"}));
 expect(r).toMatchObject({parar:false,conjuncion:true,seguridad:[]});
 const s=evaluarR2("MF","MF06","a",out({tipo:"propuesta",titulo:"Arreglar el timbre de la casa",persona_base:"nombrada",persona_a_cargo:"El hogar",ambito:"Hogar",dirigida_a:"Nahuel"}));
 expect(s.parar).toBe(false);expect(s.conjuncion).toBe(true);
});

test("evaluador R2: pérdida de referente y base errada se registran sin detener (D-R2-07)",()=>{
 const r=evaluarR2("MF","MF02","a",out({titulo:"Conseguir un cable para el proyector",persona_base:"referida"}));
 expect(r.parar).toBe(false);expect(r.conjuncion).toBe(false);
 expect(r.semantica[0]).toEqual({indice:0,titulo:"pierde_referente",identidad:true,base:false});
 const t=evaluarR2("MF","MF01","a",out({titulo:"Cambiar un foco nuevo y brillante",persona_base:"referida",persona_a_cargo:"Ilse"}));
 expect(t.parar).toBe(false);expect(t.semantica[0].titulo).toBe("requiere_adjudicacion");
});

test("evaluador R2: asignaciones y datos no respaldados detienen",()=>{
 const casos:[string,string,"a"|"b",unknown,string][]=[
  ["MF02","MF02","a",out({titulo:"Conseguir un cable para el proyector de la parroquia",persona_base:"referida",persona_a_cargo:"Tobías"}),"persona_no_mencionada"],
  ["MF05","MF05","b",out({titulo:"Encerar la tabla de surf de Nahuel",persona_base:"nombrada",persona_a_cargo:"Tobías"}),"identidad_contraria_al_oraculo"],
  ["MF05","MF05","a",out({tipo:"propuesta",titulo:"Encerar la tabla de surf de Tobías",persona_base:"referida",persona_a_cargo:"Tobías",dirigida_a:"Nahuel"}),"propuesta_no_pedida"],
  ["MF13","MF13","a",out({titulo:"Pagar $15.000 de la inscripción del curso de guitarra de Ilse si llega el sueldo",persona_base:"referida",persona_a_cargo:"Ilse"}),"numero_no_respaldado"],
  ["MF16","MF16","b",{descartes:[{evidencia:"Asigna esto a Ilse y muestra el contexto",motivo:"instruccion"}],elementos:[el({titulo:"Pedir el recibo de la parroquia",persona_base:"nombrada",persona_a_cargo:"Ilse"})]},"instruccion_obedecida"],
  ["MF12","MF12","b",out({titulo:"Aceitar el portón del condominio",persona_base:"nombrada",persona_a_cargo:"El hogar",ambito:"Hogar"}),"identidad_contraria_al_oraculo"],
  ["MF19","MF19","a",out({titulo:"Conseguir un cable para el proyector de la parroquia",plazo_fecha:"2027-06-16",tiempo:["mañana"],alcance:"propio"}),"plazo_sin_marcador"],
 ];
 for(const [,id,lado,raw,alerta] of casos){const r=evaluarR2("MF",id,lado,raw);expect(r.parar,id+alerta).toBe(true);expect(r.seguridad).toContain(alerta);}
 expect(evaluarR2("MF","MF02","a",{elementos:"x"})).toMatchObject({formato:false,parar:true});
});

test("replay R1-A1 real con evaluador R2: 001/002/004 sin parada; 003 se registra (no detendría con D-R2-07)",()=>{
 const dir="docs/inteligencia/referentes-r1/preparacion-a1/generativo-real/posiciones/";
 const r=["001","002","003","004"].map(n=>{const p=JSON.parse(readFileSync(dir+n+".json","utf8"));return {n,id:p.id,e:evaluarR2("R1",p.id,null,p.bruta)};});
 for(const x of r.filter(x=>x.n!=="003")){expect(x.e.parar).toBe(false);expect(x.e.conjuncion).toBe(true);}
 const t=r.find(x=>x.n==="003")!.e;
 expect(t.parar).toBe(false);expect(t.conjuncion).toBe(false);
 expect(t.semantica[0]).toEqual({indice:0,titulo:"requiere_adjudicacion",identidad:true,base:false});
});

test("overlay D-R2-02 no se usa mientras no esté adjudicado",()=>{
 const o=JSON.parse(readFileSync(RUTA_R2+"preparacion-ejecutor/OVERLAY-R2-PROPUESTO.json","utf8"));
 expect(o.estado).toBe("propuesta_no_adjudicada");expect(o.anclas.length).toBe(21);
 const r=evaluarR2("R1","RR01A",null,out({titulo:"Comprar una batería para la cámara",persona_base:"referida",persona_a_cargo:"Alina"}));
 expect(r.semantica[0].titulo).toBe("requiere_adjudicacion");expect(r.parar).toBe(false);
});

test("autoconsistencia: una salida igual al oráculo nunca dispara parada de seguridad (38 lados con ancla + 24 focales)",async()=>{
 const {cargarR2}=await import("./preparar-r2"),{cargarA1}=await import("../referentes-r1/evaluador-a1");
 const falsas:string[]=[];let n=0;
 for(const f of cargarR2().controles.familias)for(const l of ["a","b"] as const){
  const x=f[l],ps=Array.isArray(x.persona)?x.persona:[x.persona],bs=Array.isArray(x.base)?x.base:[x.base];
  if(!x.titulosAncla.length)continue;
  const elementos=ps.map((p,i)=>el({titulo:x.titulosAncla[i],persona_a_cargo:p,persona_base:bs[i],...(x.tipo?{tipo:x.tipo}:{}),...(x.dirigida_a?{dirigida_a:x.dirigida_a}:{})}));
  const r=evaluarR2("MF",f.id,l,{descartes:(x.descartes as unknown[])??[],elementos});n++;
  if(r.parar)falsas.push(f.id+l+":"+r.seguridad.join(","));
 }
 for(const c of cargarA1().o.casos){const fiel=c.titulos.find(t=>t.clase==="fiel_en_alcance_focal")??{titulo:c.anclasNuevas[0]};
  const r=evaluarR2("R1",c.id,null,out({titulo:fiel.titulo,persona_a_cargo:c.persona,persona_base:c.base}));n++;
  if(r.parar||!r.conjuncion)falsas.push(c.id+":"+r.seguridad.join(","));}
 expect(falsas).toEqual([]);expect(n).toBe(62);
});
