import {test,expect} from "vitest";
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {prepararD2} from "../r3-3-offline/d2-ejecutor";
import {prepararE4} from "../generativo-r2/ejecutor";
import {contextoE4} from "../generativo-r2/capas";
import {cargarR1} from "../referentes-r1/preparar";
import {cargarR2} from "../referentes-r2/preparar-r2";
const sha=(b:string|Buffer)=>createHash("sha256").update(b).digest("hex");
const out="/tmp/d2-preflight";
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
type Hist={fuente:string;id:string;texto:string;objetos:string[];fenomenos:string[];acciones:number;verbos:string[]};
const verbos=(ts:string[])=>ts.map(t=>t.trim().split(/\s+/)[0].toLowerCase());
function historico(){
 const h:Hist[]=[];
 const seen=new Set<string>();
 for(const s of prepararE4()){if(seen.has(s.par))continue;seen.add(s.par);const q=contextoE4(s);
  const ts=("elementos" in q?q.elementos:[]).flatMap(e=>e.titulos.filter(t=>t.clase==="fiel_en_alcance_focal").map(t=>t.titulo));
  h.push({fuente:"E4",id:s.par,texto:q.texto,objetos:ts,fenomenos:[],acciones:"elementos" in q?q.elementos.length:1,verbos:verbos(ts)});
 }
 for(const c of cargarR1().casos)h.push({fuente:"R1",id:c.id,texto:c.texto,objetos:[c.objetoDirecto,c.referenteNecesario].filter(Boolean),fenomenos:[c.tema],acciones:1,verbos:verbos(c.titulosFieles)});
 for(const f of cargarR2().controles.familias)for(const l of ["a","b"] as const){const c=f[l];h.push({fuente:"MF",id:f.id+l,texto:c.texto,objetos:c.titulosAncla,fenomenos:[f.fenomeno],acciones:Array.isArray(c.persona)?c.persona.length:1,verbos:verbos(c.titulosAncla)});}
 for(const run of ["45922944781","45923853986","45928250323"]){const j=read("src/laboratorio/fixtures/replay-"+run+".json");for(const c of j.casos){const ts=c.esperado.elementos.map((e:{titulo:string})=>e.titulo);h.push({fuente:"V7.x",id:run+"#"+c.id,texto:c.texto,objetos:ts,fenomenos:c.grupos??[],acciones:ts.length,verbos:verbos(ts)});}}
 return h;
}
test("histórico exportable sin D2 ni reserva; 26 huellas de congelación intactas",()=>{
 const s=read("docs/inteligencia/referentes-r2/diagnostico-real/e4/r3-3/CONGELACION-D2.json");
 for(const [p,h] of Object.entries(s.blobs))expect(execFileSync("git",["hash-object",p],{encoding:"utf8"}).trim()).toBe(h);
 const h=historico();
 expect(h.filter(x=>x.fuente==="E4")).toHaveLength(65);expect(h.filter(x=>x.fuente==="R1")).toHaveLength(24);expect(h.filter(x=>x.fuente==="MF")).toHaveLength(40);expect(h.filter(x=>x.fuente==="V7.x")).toHaveLength(61);
 mkdirSync(out,{recursive:true});writeFileSync(out+"/HISTORICO-DUPLICADOS.json",JSON.stringify(h)+"\n");console.log("D2_HISTORICO",h.length,"HUELLAS",Object.keys(s.blobs).length);
});
test("preflight D2 real solo con archivo temporal autorizado; nunca proveedor",()=>{
 const f=process.env.D2_ADAPTADO_FILE;
 if(!f)return; // no D2 file is supplied in ordinary offline CI
 const bytes=readFileSync(f),j=JSON.parse(bytes.toString("utf8")),p=prepararD2(bytes,sha(bytes));
 const seed=process.env.D2_ORIGINAL_SHA;
 if(!seed||!/^[a-f0-9]{64}$/.test(seed))throw Error("D2_SHA");
 const ids=j.capturas.map((c:{id:string})=>c.id);
 const ord=Array.from({length:80},(_,i)=>i).sort((a,b)=>sha(seed+":pares:"+a).localeCompare(sha(seed+":pares:"+b))||a-b);
 const first=parseInt(sha(seed+":brazo").slice(0,2),16)%2;
 const slots=ord.flatMap((i,k)=>{
  const a=(first+k)%2===0?["estructural","r2b"]:["r2b","estructural"];
  return a.map((brazo,l)=>({...p.slots.find(s=>s.id===ids[i]&&s.brazo===brazo)!,posicion:k*2+l+1}));
 });
 expect(slots.length).toBe(160);expect(new Set(slots.map(s=>s.sha256)).size).toBe(160);expect(slots.every(s=>sha(s.body)===s.sha256)).toBe(true);
 const posiciones=slots.map(({posicion,id,brazo,sha256})=>({posicion,id,brazo,sha256}));const planSha256=sha(JSON.stringify(posiciones));
 writeFileSync(out+"/PLAN-D2-HUELLAS.json",JSON.stringify({semilla:seed,adaptadoSha256:sha(bytes),planSha256,posiciones},null,2)+"\n");
 console.log("D2_PREFLIGHT",160,planSha256);
});
