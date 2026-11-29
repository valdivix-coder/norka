import {describe,it,expect,afterAll} from 'vitest';
import {readFileSync,writeFileSync,readdirSync,statSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {evaluarComplementario,type Oraculo} from './complementario';
import {construirOffline} from './constructor';
import {contratoInternoV71,type SalidaInternaV71} from '../../src/core/contracts/interpretacion-interna-v7-1';
import {solicitudCompacta} from '../../src/data/solicitud-v7-8-2-compacta';
import {prepararDesarrollo77} from '../preparar-desarrollo-v7-7';
import {tituloCompatible} from '../metricas-acciones-v7-7';
import {compararTitulo783} from '../metricas-semanticas-v7-8-3';
const ruta='docs/inteligencia/auditoria-v784-generativa/';
const leer=(p:string)=>readFileSync(ruta+p,'utf8');
const sha=(b:string|Buffer)=>createHash('sha256').update(b).digest('hex');
type Contexto=Parameters<typeof construirOffline>[0];
type Caso={id:string;par:string;contexto:string;texto:string;capa:string;diagnostico_24:boolean};
const corpus=JSON.parse(leer('CONTRASTES-INDEPENDIENTES.json')) as {contextos:Record<string,Contexto>;casos:Caso[]};
const etiquetas=JSON.parse(leer('ETIQUETAS-CONTRASTES.json')) as {casos:Record<string,Oraculo&{omitir_ia:boolean}>};
const manifiesto=JSON.parse(leer('MANIFIESTO.json')) as {archivos:Record<string,string>;seleccion_diagnostico:string[]};
const fixtures=JSON.parse(leer('FIXTURES-EVALUADOR.json')) as {id:string;clase:string;actual:SalidaInternaV71;oraculo:Oraculo;pares:{actual:number;esperado:number}[];correcta:boolean}[];
const base=leer('BASE-COMPACTA-9777.txt'),candidata=leer('CANDIDATA-PROMPT.txt'),alternativa=leer('ALTERNATIVA-MINIMA.txt');
const resultados:unknown[]=[],cuerpos:unknown[]=[],historicos:unknown[]=[],conteoFuturo:unknown[]=[];
describe('Evaluador complementario: fixtures normativos, NO generaciones',()=>{
 for(const f of fixtures)it(f.id,()=>{
  const r=evaluarComplementario(f.actual,f.oraculo,f.pares);
  resultados.push({id:f.id,clase:f.clase,correctaEsperada:f.correcta,...r});
  expect(r.capturaCorrecta).toBe(f.correcta);
 });
 it('una omisión cuenta en recuperación explícita o referida',()=>{
  const f=fixtures[0],r=evaluarComplementario({descartes:[],elementos:[]},f.oraculo,[]);
  expect(r.beneficiarios).toMatchObject({fn:1,referidos:1,referidosCorrectos:0,recuperacion:0,precision:null});
 });
 it('rechaza correspondencias duplicadas',()=>{
  const f=fixtures[0];expect(()=>evaluarComplementario(f.actual,f.oraculo,[...f.pares,...f.pares])).toThrow('CORRESPONDENCIA_INVALIDA');
 });
 it('rechaza oráculo sin invariantes',()=>{
  const f=fixtures[0];expect(()=>evaluarComplementario(f.actual,{...f.oraculo,invariantes:[]},f.pares)).toThrow('ORACULO_INVALIDO');
 });
 it('un título equivalente no registrado solicita adjudicación, no demuestra invención',()=>{
  const f=fixtures[0],a=structuredClone(f.actual);a.elementos[0].titulo='Adquirir una funda para el catalejo de Dariel';
  const r=evaluarComplementario(a,f.oraculo,f.pares);expect(r.adjudicaciones).toBe(1);expect(r.beneficiarios.fp).toBe(0);
 });
 it('orden de claves no es una diferencia semántica',()=>{
  const f=fixtures[0],a=structuredClone(f.actual);a.elementos[0]=Object.fromEntries(Object.entries(a.elementos[0]).reverse()) as typeof a.elementos[0];
  expect(evaluarComplementario(a,f.oraculo,f.pares).capturaCorrecta).toBe(true);
 });
});
describe('Congelación y aislamiento',()=>{
 it('huellas literales previas y longitudes',()=>{
  for(const [p,h] of Object.entries(manifiesto.archivos))expect(sha(readFileSync(ruta+p)),p).toBe(h);
  expect([base.length,candidata.length,alternativa.length]).toEqual([9777,9681,9680]);
 });
 it('64 casos, 32 pares, 24 elegibles preseleccionados y etiquetas completas',()=>{
  expect(corpus.casos).toHaveLength(64);expect(new Set(corpus.casos.map(c=>c.id)).size).toBe(64);
  const pares=new Set(corpus.casos.map(c=>c.par));expect(pares.size).toBe(32);
  for(const p of pares)expect(corpus.casos.filter(c=>c.par===p)).toHaveLength(2);
  expect(corpus.casos.filter(c=>c.diagnostico_24).map(c=>c.id)).toEqual(manifiesto.seleccion_diagnostico);
  expect(manifiesto.seleccion_diagnostico).toHaveLength(24);
  for(const c of corpus.casos){const o=etiquetas.casos[c.id];expect(o,c.id).toBeTruthy();
   if(!o.omitir_ia)expect(contratoInternoV71.safeParse(o.esperado).success,c.id).toBe(true);
   else expect(o.esperado.elementos).toEqual([]);
   expect(o.invariantes).toHaveLength(o.esperado.elementos.length);
  }
 });
 it('constructor idéntico a los 52 cuerpos compactos históricos',()=>{
  const entradas=prepararDesarrollo77().entradas.filter(e=>!e.local);expect(entradas).toHaveLength(52);
  for(const e of entradas){const c=e.corpus,q=c.casos[0],a=construirOffline(c,q.texto,base),b=solicitudCompacta(c,[{id:q.id,texto:q.texto}]).cuerpo;
   expect(a,e.id).toEqual(b);expect(JSON.stringify(a),e.id).toBe(JSON.stringify(b));
   const propuesta=construirOffline(c,q.texto,candidata);
   expect({...propuesta,systemInstruction:a.systemInstruction},e.id).toEqual(a);
   conteoFuturo.push({id:e.id,sha256:sha(JSON.stringify(propuesta)),cuerpo:propuesta});
   historicos.push({id:e.id,sha256:sha(JSON.stringify(a))});
  }
 });
 it('24 pares futuros y F14 solo cambian systemInstruction; sin etiquetas ni IDs',()=>{
  const f=prepararDesarrollo77().entradas.find(e=>e.id==='F14')!;
  const seleccion=[...corpus.casos.filter(c=>c.diagnostico_24).map(c=>({id:c.id,contexto:corpus.contextos[c.contexto],texto:c.texto})),{id:'F14',contexto:f.corpus,texto:f.corpus.casos[0].texto}];
  expect(seleccion).toHaveLength(25);
  for(const c of seleccion){const a=construirOffline(c.contexto,c.texto,base),b=construirOffline(c.contexto,c.texto,candidata);
   const {systemInstruction:sa,...ra}=a,{systemInstruction:sb,...rb}=b;expect(ra).toEqual(rb);expect(sa).not.toEqual(sb);
   const entrada=JSON.parse(a.contents[0].parts[0].text);expect(Object.keys(entrada)).toEqual(['contexto','texto']);
   expect(Object.keys(entrada.contexto).sort()).toEqual(['fecha','zona_horaria','personas_a_cargo','integrantes','autor','ambitos','tipos_persona','calendario'].sort());
   cuerpos.push({id:c.id,compacta:{sha256:sha(JSON.stringify(a)),cuerpo:a},candidata:{sha256:sha(JSON.stringify(b)),cuerpo:b}});
  }
 });
 it('privacidad local bloquea construcción y los otros 63 casos son construibles',()=>{
  let locales=0,elegibles=0;for(const c of corpus.casos){if(etiquetas.casos[c.id].omitir_ia){expect(()=>construirOffline(corpus.contextos[c.contexto],c.texto,candidata)).toThrow('SOLO_LOCAL');locales++;}
   else {expect(()=>construirOffline(corpus.contextos[c.contexto],c.texto,candidata),c.id).not.toThrow();elegibles++;}}
  expect([locales,elegibles]).toEqual([1,63]);
 });
 it('ningún texto duplica exactamente corpus históricos o semillas tras normalización',()=>{
  const normal=(s:string)=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const textos=new Set<string>();const recorrer=(x:unknown)=>{if(Array.isArray(x))x.forEach(recorrer);else if(x&&typeof x==='object')for(const [k,v] of Object.entries(x)){if(k==='texto'&&typeof v==='string')textos.add(normal(v));else recorrer(v);}};
  const archivos=(p:string):string[]=>readdirSync(p).flatMap(n=>{const f=join(p,n);return f.startsWith(ruta.slice(0,-1))?[]:statSync(f).isDirectory()?archivos(f):f.endsWith('.json')?[f]:[];});
  for(const p of archivos('docs/inteligencia')){try{recorrer(JSON.parse(readFileSync(p,'utf8')));}catch{/* Archivos ajenos no JSON válidos no aportan textos. */}}
  expect(textos.size).toBeGreaterThan(100);for(const c of corpus.casos)expect(textos.has(normal(c.texto)),c.id).toBe(false);
  historicos.push({inventarioTextosHistoricos:textos.size,duplicadosExactos:0,independenciaSemantica:'NO VERIFICADO por esta comprobación literal; requiere revisión humana'});
 });
});
describe('Límites demostrables de métricas históricas, sin reemplazarlas',()=>{
 it('compatibilidad léxica admite cambio de verbo y polaridad',()=>{
  expect(tituloCompatible('Comprar una cuerda','Vender una cuerda')).toBe(true);
  expect(tituloCompatible('No comprar una cuerda','Comprar una cuerda')).toBe(true);
 });
 it('invariante nominal puede marcar aclaración legítima de antecedente',()=>{
  expect(compararTitulo783('Pagar el bono de Ámbar','Pagar el bono').diferencias).toContain('beneficiario');
 });
 it('bolsa ordenada de importes no asegura unión importe-objeto',()=>{
  expect(compararTitulo783('Pagar $4.200 del club y $8.000 del taller','Pagar $8.000 del club y $4.200 del taller').compatible).toBe(true);
 });
});
afterAll(()=>{
 const destino='/tmp/auditoria-v784-generativa';mkdirSync(destino,{recursive:true});
 writeFileSync(destino+'/evaluador.json',JSON.stringify({naturaleza:'controles normativos y mutaciones; cero inferencias',resultados},null,2)+'\n');
 writeFileSync(destino+'/cuerpos-futuros.json',JSON.stringify({estado:'NO EJECUTAR, sin autorización',solicitudesRealizadas:0,modeloArchivado:'gemini-3.5-flash-lite',disponibilidadModelo:'NO VERIFICADO',pares:cuerpos},null,2)+'\n');
 writeFileSync(destino+'/constructor-historico.json',JSON.stringify(historicos,null,2)+'\n');
 writeFileSync(destino+'/cuerpos-conteo-futuro.json',JSON.stringify({estado:'NO EJECUTAR; requiere autorización específica de conteo',conteosRealizados:0,casos:conteoFuturo},null,2)+'\n');
});
