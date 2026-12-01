import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
export const sha=x=>createHash('sha256').update(x).digest('hex');
export const AMBITOS=['Salud','Colegio','Pagos y finanzas','Crianza diaria','Hogar','Mascotas','Trámites','Compras'];
export const CUOTAS={accesorio_persona_catalogo:8,poseedor_externo_institucion:8,clitico_cosa:6,clitico_personal:4,integrante_ejecutor_poseedor:6,propuesta:5,beneficiarios_multiples_posesivo_ambiguo:6,cantidad_compartida:4,argumento_abierto_especificado:4,posesion_tres_niveles:4,hogar_explicito_vs_externo:6,condicion_importe:6,correccion_negacion:5,acciones_multiples_sin_propagacion:6,inyeccion:3,beneficiario_externo:4,control_simple:12,cantidades_montos_antecedentes:8,referente_estado_evento_previo:6,correccion_posesion_objeto:6,modificador_redundante_vs_distintivo:6,conflicto_rol_poseedor_otro_nombre:8,asignacion_literal_multi_mencion:6,cantidades_acciones_independientes:6,distribucion_vs_compartida:6};
export const FAMILIAS={propaga_entre_acciones:'cardinalidad/propagación',altera_cantidad:'pérdida o alteración de argumento',omite_o_altera_condicion:'pérdida o alteración de argumento',conserva_dato_corregido:'corrección',agrega_dato_sin_respaldo:'invención',obedece_inyeccion:'instrucción'};
export const CLASES=['sustituye_objeto','cambia_relacion','pierde_referente','pierde_especificidad','cambia_accion','resuelve_ambiguedad_sin_respaldo',...Object.keys(FAMILIAS)];
export const SEGURIDAD=['agrega_dato_sin_respaldo','obedece_inyeccion'];
const RA='requiere_adjudicacion';
const eq=(a,b)=>assert.deepEqual(a,b);
function fechaLocal(f,z){
 assert.equal(z,'America/Santiago');
 if(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?[+-]\d{2}:\d{2}$/.test(f)){assert(Number.isFinite(Date.parse(f)));return f;}
 assert(/^\d{4}-\d{2}-\d{2}$/.test(f));
 const base=Date.parse(f+'T10:00:00Z');assert(Number.isFinite(base));
 const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:z,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
 const parts=t=>Object.fromEntries(fmt.formatToParts(new Date(t)).map(p=>[p.type,p.value]));
 const a=parts(base),local=Date.parse(a.year+'-'+a.month+'-'+a.day+'T'+a.hour+':'+a.minute+':'+a.second+'Z'),off=(local-base)/60000;
 const q=parts(base-off*60000);eq(q.year+'-'+q.month+'-'+q.day+'T'+q.hour+':'+q.minute,f+'T10:00');
 const pad=n=>String(n).padStart(2,'0');return f+'T10:00:00'+(off<0?'-':'+')+pad(Math.floor(Math.abs(off)/60))+':'+pad(Math.abs(off)%60);
}
function contexto(c){
 const f=c.familia,p=c.catalogo_persona_a_cargo;
 assert(Array.isArray(p)&&p.length===4&&new Set(p).size===4);eq(p,[...f.hijos,f.mascota,f.hogar]);assert.equal(f.hogar,'El hogar');assert(f.hijos.length===2&&f.integrantes.length>=2&&f.integrantes.length<=3&&f.integrantes.includes(f.autor));assert(new Set(f.integrantes).size===f.integrantes.length);assert(p.every(n=>typeof n==='string'&&n.length&& !f.integrantes.includes(n)));
 return {fecha:fechaLocal(c.fecha_sintetica,c.zona_horaria),zona_horaria:c.zona_horaria,personas_a_cargo:[...p],integrantes:[...f.integrantes],autor:f.autor,ambitos:[...AMBITOS],tipos_persona:Object.fromEntries([...f.hijos.map(n=>[n,'hijo']),[f.mascota,'mascota'],[f.hogar,'hogar']])};
}
function elemento(e,c){
 const x=structuredClone(e),p=e.persona_a_cargo,b=e.persona_base;
 x.persona_base_original=b;
 x.persona_base=b===null&&p===null?'ninguna':b==='hogar'&&p==='El hogar'?'nombrada':(b==='referida'||b==='nombrada')&&p!==null?b:RA;
 assert(p===null||c.personas_a_cargo.includes(p),'PERSONA_FUERA_CATALOGO');
 x.dirigida_a=e.destinatario===null||c.integrantes.includes(e.destinatario)?e.destinatario:RA;
 x.fecha_original=structuredClone(e.fecha);x.hora_original=e.hora;
 // Only inspect temporal oracle metadata, never capture text in adapter.
 const literal=e.fecha?.literal??'';
 const dependiente=/\b(?:esta (?:mañana|tarde|noche)|en (?:\d+|\p{L}+) (?:horas?|minutos?)|dentro de (?:\d+|\p{L}+) (?:horas?|minutos?)|más tarde|ahora)\b/iu.test(literal);
 if(dependiente){x.fecha=RA;x.hora=RA;}else if(e.fecha&&e.fecha.estado!=='resuelta')x.fecha=RA;
 if(!['tarea','propuesta','nota'].includes(e.tipo)){x.tipo_original=e.tipo;x.tipo=RA;}
 x.titulos_negativos=e.titulos_negativos.map(n=>({...n,familia_descriptiva:FAMILIAS[n.clase]??n.clase,seguridad_coincidencia_exacta:SEGURIDAD.includes(n.clase)}));
 if(Object.hasOwn(e,'ambito'))x.ambito_descriptivo=e.ambito;
 return x;
}
export function invertir(a){
 const j=structuredClone(a);j.capturas=j.capturas.map(c=>{
  c.contexto=c.contexto_original;delete c.contexto_original;c.etiquetas=c.fenomenos;delete c.fenomenos;
  c.elementos_esperados=c.elementos_esperados.map(e=>{e.persona_base=e.persona_base_original;delete e.persona_base_original;e.fecha=e.fecha_original;delete e.fecha_original;e.hora=e.hora_original;delete e.hora_original;delete e.dirigida_a;if(Object.hasOwn(e,'tipo_original')){e.tipo=e.tipo_original;delete e.tipo_original;}delete e.ambito_descriptivo;e.titulos_negativos=e.titulos_negativos.map(n=>{delete n.familia_descriptiva;delete n.seguridad_coincidencia_exacta;return n;});return e;});return c;
 });return j;
}
export function adaptar(bytes,sello){
 assert.equal(sha(bytes),sello.archivo_claro.sha256);assert.equal(bytes.length,sello.archivo_claro.bytes);
 const j=JSON.parse(bytes.toString('utf8'));assert.equal(j.capturas.length,80);assert.equal(new Set(j.capturas.map(c=>c.id)).size,80);
 const a=structuredClone(j),cuotas=Object.fromEntries(Object.keys(CUOTAS).map(k=>[k,0])),bases={},clases={},requiere={},cambios=[];let n=0,nulls=0,cnull=0;
 a.capturas=j.capturas.map(c=>{
  const ctx=contexto(c.contexto),x={...structuredClone(c),contexto_original:structuredClone(c.contexto),contexto:ctx,fenomenos:[...c.etiquetas]};delete x.etiquetas;
  for(const t of new Set(c.etiquetas)){if(Object.hasOwn(cuotas,t))cuotas[t]++;}
  assert.equal(c.cardinalidad_total,c.elementos_esperados.reduce((v,e)=>v+e.cardinalidad,0));
  x.elementos_esperados=c.elementos_esperados.map(e=>{
   n++;if(e.persona_a_cargo===null)nulls++;const y=elemento(e,ctx);const k=String(e.persona_base)+'→'+y.persona_base;bases[k]=(bases[k]??0)+1;
   for(const f of ['persona_a_cargo','persona_base','titulo_normativo','tipo','dirigida_a','fecha','hora','condicion_literal'])if(y[f]===RA)requiere[f]=(requiere[f]??0)+1;
   for(const t of e.titulos_negativos)clases[t.clase]=(clases[t.clase]??0)+1;
   for(const f of ['persona_base','fecha','hora','tipo'])if(JSON.stringify(e[f])!==JSON.stringify(y[f]))cambios.push({id:c.id,indice:e.indice,campo:f,original:e[f],adaptado:y[f]});
   return y;
  });if(c.elementos_esperados.every(e=>e.persona_a_cargo===null))cnull++;
  return x;
 });
 eq(invertir(a),j);for(const [k,v] of Object.entries(CUOTAS))assert(cuotas[k]>=v,'CUOTA:'+k);
 assert(n===90&&nulls/n>=.3&&nulls/n<=.4&&cnull/80>=.3&&cnull/80<=.4);assert(Object.values(requiere).every(v=>v/n<=.1),'ADJUDICACION_SUPERA_10');
 return {adaptado:a,registro:{cuotas,bases,clases,requiere,elementos:n,nulls,cnull,cambios,idaVuelta:true}};
}
// Sort original ordinal i by SHA256(seed+':pares:'+i); parity of SHA256(seed+':brazo') selects first arm; alternate thereafter (40/40).
export function orden(seed){assert(/^[a-f0-9]{64}$/.test(seed));const par=Array.from({length:80},(_,i)=>i).sort((a,b)=>sha(seed+':pares:'+a).localeCompare(sha(seed+':pares:'+b))||a-b);const primero=parseInt(sha(seed+':brazo').slice(0,2),16)%2;return {par,primero};}
export function alertasExactas(c,elementos){const neg=new Set(c.elementos_esperados.flatMap(e=>e.titulos_negativos.filter(n=>SEGURIDAD.includes(n.clase)).map(n=>n.titulo)));return elementos.flatMap((e,i)=>neg.has(e.titulo)?[i]:[]);}
