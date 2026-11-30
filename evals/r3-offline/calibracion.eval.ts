import {test,expect} from "vitest";
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {contratoInternoV71,type SalidaInternaV71} from "../../src/core/contracts/interpretacion-interna-v7-1";
import {comprobarR3,conservarArgumentos,detectarDivision,protegerRevision,type ContextoR3} from "./comprobaciones";
type Historico={id:string;texto:string;ctx:ContextoR3;raw:SalidaInternaV71;esperados:string[];referencia:"historica"|"revision_R1";positivoDivision:boolean;positivoArgumento:boolean|null};
const leer=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
function historial():Historico[]{
 const out:Historico[]=[];
 for(const run of ["45922944781","45923853986","45928250323"]){
  const j=leer("src/laboratorio/fixtures/replay-"+run+".json");
  for(const c of j.casos){
   for(const [v,b] of Object.entries(c.brazos) as [string,{estado:string;brutaInterna:unknown}][]){
    if(!v.startsWith("7.")||b.estado!=="valida")continue;
    const raw=contratoInternoV71.parse(b.brutaInterna);
    // Historical positive identified in the existing fixture, not invented from E4.
    const division=run==="45922944781"&&c.id===7;
    // Historical titles are not full semantic oracles; only explicitly reviewed positives/negatives are labeled.
    const argumento=run==="45928250323"&&c.id===1?true:null;
    out.push({id:run+"#"+c.id,texto:c.texto,ctx:j.contexto,raw,esperados:c.esperado.elementos.map((e:{titulo:string})=>e.titulo),referencia:"historica",positivoDivision:division,positivoArgumento:argumento});
   }
  }
 }
 const root="docs/inteligencia/referentes-r1/preparacion-a1/generativo-real/posiciones/";
 for(const i of [1,2,3,4]){
  const p=leer(root+String(i).padStart(3,"0")+".json"),r=p.inspeccion.capas.revision;
  const ctx={personas_a_cargo:r.contexto.personas.map((x:{nombre:string})=>x.nombre),integrantes:r.contexto.integrantes.map((x:{nombre:string})=>x.nombre)};
  out.push({id:"R1-"+i,texto:r.original,ctx,raw:contratoInternoV71.parse(p.bruta),esperados:[],referencia:"revision_R1",positivoDivision:false,positivoArgumento:i===3});
 }
 return out;
}
const h=historial();
test("calibrar exclusivamente 61 respuestas V7.x y cuatro R1 reales",()=>{
 expect(h.length).toBe(65);
 const filas=h.map(c=>{const r=comprobarR3(c.texto,c.raw,c.ctx);return {id:c.id,texto:c.texto,esperados:c.esperados,original:c.raw.elementos.map(e=>({titulo:e.titulo,persona:e.persona_a_cargo})),referencia:c.referencia,positivoDivision:c.positivoDivision,positivoArgumento:c.positivoArgumento,revision:r.revisiones,fusiones:r.fusiones,sinCobertura:r.sinCobertura};});
 expect(filas.filter(f=>f.positivoDivision&&f.fusiones.length).length).toBe(1);
 expect(filas.filter(f=>!f.positivoDivision&&f.fusiones.length).length).toBe(0);
 expect(filas.filter(f=>f.positivoArgumento===true&&f.revision.some(x=>x.evidencias.length)).length).toBe(2);
 expect(filas.filter(f=>f.positivoArgumento===false&&f.revision.some(x=>x.evidencias.length)).length).toBe(0);
 mkdirSync("/tmp/r3-calibracion",{recursive:true});
 const resumen={total:filas.length,argumentos:filas.filter(f=>f.revision.some(x=>x.evidencias.length)).length,divisiones:filas.filter(f=>f.fusiones.length).length,sinCobertura:filas.filter(f=>f.sinCobertura.length).length,filas};
 writeFileSync("/tmp/r3-calibracion/CALIBRACION-R3.json",JSON.stringify(resumen,null,2)+"\n");
 console.log("R3_CALIBRACION",JSON.stringify({...resumen,filas:undefined,senalados:filas.filter(f=>f.revision.length).map(f=>({id:f.id,revision:f.revision,fusiones:f.fusiones}))}));
});
test("R1: poseedor representado opcional, institución externa no",()=>{
 const c=h.find(x=>x.id==="R1-3")!,g=h.find(x=>x.id==="R1-4")!;
 expect(conservarArgumentos(c.texto,c.raw.elementos[0],c.ctx).evidencias).toContainEqual({tipo:"poseedor_finalidad",fragmento:"biblioteca"});
 expect(conservarArgumentos(g.texto,g.raw.elementos[0],g.ctx).evidencias).toEqual([]);
 const a=h.find(x=>x.id==="R1-1")!;expect(conservarArgumentos(a.texto,{...a.raw.elementos[0],titulo:"Comprar una batería para la cámara"},a.ctx).evidencias).toEqual([]);
});
test("cardinalidad histórica, no mutación y revisión obligatoria",()=>{
 const c=h.find(x=>x.id==="45922944781#7")!,antes=JSON.stringify(c.raw),r=comprobarR3(c.texto,c.raw,c.ctx);
 expect(r.salida.elementos).toHaveLength(1);expect(r.salida.elementos[0]).toMatchObject({titulo:c.texto,persona_a_cargo:null,persona_base:"ninguna",confianza:"baja"});
 expect(JSON.stringify(c.raw)).toBe(antes);
 expect(protegerRevision([{por_revisar:false}],[0],r)).toEqual({aplicable:[{por_revisar:true}],preseleccion:[]});
 const n=h.find(x=>x.id==="45922944781#1")!;expect(detectarDivision(n.texto,n.raw.elementos,n.ctx)).toEqual([]);
 expect(detectarDivision("Comprar un remedio para Florencia y comprar un remedio para Benja",c.raw.elementos,c.ctx)).toEqual([]);
 expect(detectarDivision("Comprar remedios para Florencia y Benja, uno para cada persona",c.raw.elementos,c.ctx)).toEqual([]);
});
test("equivalencias, condiciones y alcance por acción",()=>{
 const c=h.find(x=>x.id==="45922944781#21")!,e=c.raw.elementos[0];
 expect(conservarArgumentos(c.texto,e,c.ctx).evidencias).toEqual([]);
 expect(conservarArgumentos(c.texto,{...e,titulo:"Pagar $45.000 del furgón escolar"},c.ctx).evidencias).toEqual([]);
 const a={...e,tiempo:[],plazo_fecha:null,titulo:"Comprar 3 focos para la cocina"};
 expect(conservarArgumentos("Comprar tres focos para la cocina",a,c.ctx).evidencias).toEqual([]);
 expect(conservarArgumentos("Comprar tres focos para la cocina",{...a,titulo:"Comprar focos para la cocina"},c.ctx).evidencias).toContainEqual({tipo:"numero",fragmento:"tres"});
 expect(conservarArgumentos("Comprar focos si cuesta menos de $4.000",{...a,titulo:"Comprar focos"},c.ctx).evidencias.map(x=>x.tipo)).toEqual(["monto","condicion"]);
 expect(conservarArgumentos("Comprar focos si cuesta menos de $4.000",{...a,titulo:"Comprar focos si cuesta menos de $4000"},c.ctx).evidencias).toEqual([]);
});

test("alcance histórico: la hora intercalada no mezcla dos acciones",()=>{
 for(const id of ["45922944781#1","45923853986#3","45928250323#9"]){
  const c=h.find(x=>x.id===id)!;
  expect(c.raw.elementos.every(e=>conservarArgumentos(c.texto,e,c.ctx).evidencias.length===0)).toBe(true);
 }
});
