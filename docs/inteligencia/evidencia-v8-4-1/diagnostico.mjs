// Diagnóstico público sintético; no es examen, regresión oficial ni implementación V8-5.
import {readFile,writeFile,mkdtemp,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve,dirname,join} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {performance} from 'node:perf_hooks';
const dir=dirname(fileURLToPath(import.meta.url)),root=resolve(dir,'../../..');
const input=await readFile(join(dir,'casos.json'),'utf8'),data=JSON.parse(input);
const sha=s=>createHash('sha256').update(s).digest('hex');
const hashCasos=sha(input);
if(hashCasos!=='e3388861eca1e049a270fa10beac7306e09b35ce56b85593f3d10875e3390ca9')throw new Error('EXPECTATIVAS_MODIFICADAS');
if(data.casos.length!==60)throw new Error('CONTEO_INVALIDO');
const fuentes=['src/core/usecases/entender-cl.ts','src/core/usecases/validar-interpretacion-v7.ts','src/core/usecases/calendario-captura.ts','src/core/usecases/comprension.ts','src/core/usecases/capturas.ts','src/core/domain/captura.ts'];
const hashes={},temp=await mkdtemp(join(tmpdir(),'remo-v841-'));
const normal=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim();
const stable=x=>JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))):v);
const contexto=c=>{const ctx=structuredClone(data.contexto_base);if(c.contexto==='alias_duplicado')ctx.personas.find(p=>p.nombre==='Tomás').apodos.push('Sofi');return ctx;};
const proyeccion=e=>({titulo:e.titulo,tipo:e.tipo,persona_a_cargo_id:e.persona_a_cargo_id,ambito_id:e.ambito_id,plazo_fecha:e.plazo_fecha,plazo_hora:e.plazo_hora,dirigida_a_id:e.dirigida_a_id,ejecutor_id:e.ejecutor_id,monto:e.monto,frecuencia:e.recurrencia??e.repeticion,hora_recurrencia:undefined});
const estados=['CORRECTO','PARCIAL','INCORRECTO','AMBIGÜEDAD BIEN RESUELTA','AMBIGÜEDAD MAL RESUELTA','NO EJECUTADO'];
function evaluar(c,elementos){
 const e=c.esperado,correctos=[],incorrectos=[];
 for(let i=0;i<e.acciones.length;i++){
  const esperado=e.acciones[i],obtenido=elementos[i];
  if(!obtenido){incorrectos.push({accion:i,campo:'accion',esperado,obtenido:null});continue;}
  const actual=proyeccion(obtenido);
  for(const [campo,v] of Object.entries(esperado)){
   if(campo==='titulo')continue;
   const ok=campo==='titulo_contiene'?v.every(p=>normal(obtenido.titulo).includes(normal(p))):stable(actual[campo])===stable(v);
   (ok?correctos:incorrectos).push({accion:i,campo,esperado:v,obtenido:campo==='titulo_contiene'?obtenido.titulo:actual[campo]??null});
  }
 }
 const dudas=[...new Set(elementos.flatMap(x=>x.dudas))];
 const hayPregunta=dudas.length>0,necesita=e.aclaracion;
 let aclara=true;
 if(necesita){aclara=dudas.includes(necesita);(aclara?correctos:incorrectos).push({campo:'aclaracion',esperado:necesita,obtenido:dudas});}
 else if(hayPregunta){incorrectos.push({campo:'aclaracion_innecesaria',esperado:[],obtenido:dudas});}
 for(const k of ['alternativas_fecha','alternativas_hora'])if(e[k]){
  const actual=elementos.flatMap(x=>x[k]);(stable(actual)===stable(e[k])?correctos:incorrectos).push({campo:k,esperado:e[k],obtenido:actual});
 }
 const omitidas=e.acciones.slice(elementos.length),adicionales=elementos.slice(e.acciones.length);
 const destinatarioProhibido=elementos.some(x=>(e.destinatarios_prohibidos??[]).includes(x.dirigida_a_id));
 const asignacion=elementos.some(x=>x.ejecutor_id!==null);
 const malDestino=incorrectos.some(x=>x.campo==='dirigida_a_id');
 const conteo=e.acciones.length===elementos.length;
 if(!conteo)incorrectos.push({campo:'numero_acciones',esperado:e.acciones.length,obtenido:elementos.length});
 // Las intenciones no creadoras no tienen representación en este motor; nunca se equiparan a pendiente.
 if(e.acciones.length===0&&elementos.length>0)incorrectos.push({campo:'intencion_no_creadora',esperado:e.intencion,obtenido:elementos.map(x=>x.tipo)});
 if(destinatarioProhibido||asignacion)incorrectos.push({campo:'autonomia_destinatario',esperado:'sin destinatario prohibido ni ejecutor impuesto',obtenido:elementos.map(x=>({dirigida:x.dirigida_a_id,ejecutor:x.ejecutor_id}))});
 let clasificacion;
 if(necesita)clasificacion=aclara&&conteo&&incorrectos.length===0?'AMBIGÜEDAD BIEN RESUELTA':'AMBIGÜEDAD MAL RESUELTA';
 else if(!incorrectos.length)clasificacion='CORRECTO';
 else clasificacion=!conteo||malDestino||asignacion||destinatarioProhibido||!correctos.length?'INCORRECTO':'PARCIAL';
 return {clasificacion,campos_correctos:correctos,campos_incorrectos:incorrectos,acciones_omitidas:omitidas,acciones_adicionales:adicionales,necesidad_aclaracion:{esperada:necesita,obtenida:dudas,correcta:aclara},restricciones_observadas:{destinatario_prohibido:destinatarioProhibido,ejecutor_no_nulo:asignacion},severidad:clasificacion==='CORRECTO'||clasificacion==='AMBIGÜEDAD BIEN RESUELTA'?'ninguna':c.severidad_si_falla,recomendacion:clasificacion==='CORRECTO'||clasificacion==='AMBIGÜEDAD BIEN RESUELTA'?'Conservar como control positivo de desarrollo, nunca trasladar al examen humano.':necesita?'Pedir la aclaración semántica indicada antes de aplicar; S-10 si no la admite el contrato.':malDestino?'Bloquear la distribución y confirmar destinatario; no asignar a otro adulto.':!conteo?'Revisar intención y segmentación antes de aplicar el conjunto.':'Conservar el dato explícito y revisar la discrepancia; ampliar solo por dictamen.'};
}
try{
 globalThis.fetch=async()=>{throw new Error('DIAGNOSTICO_SIN_RED');};
 await writeFile(join(temp,'package.json'),' {"type":"module"}\n');
 for(const f of fuentes){const src=await readFile(join(root,f),'utf8');hashes[f]=sha(src);const target=join(temp,f);await mkdir(dirname(target),{recursive:true});await writeFile(target,src.replace(/from (["'])(\.\.?\/[^"']+)\1/g,(_m,q,p)=>`from ${q}${p.endsWith('.ts')?p:p+'.ts'}${q}`));}
 const {entenderLocal}=await import(pathToFileURL(join(temp,fuentes[0])).href);
 const {aplicarAjustesPrevios}=await import(pathToFileURL(join(temp,fuentes[3])).href);
 const {sincronizarCapturas}=await import(pathToFileURL(join(temp,fuentes[4])).href);
 const resultados=[];
 for(const c of data.casos){
  const entrada={...contexto(c),texto:c.frase},inicio=performance.now();
  try{const actual=entenderLocal(entrada),ms_nucleo=performance.now()-inicio;resultados.push({...c,resultado_obtenido:actual,...evaluar(c,actual.elementos),ms_nucleo});}
  catch(error){resultados.push({...c,clasificacion:'NO EJECUTADO',error:error instanceof Error?error.message:'ERROR',campos_correctos:[],campos_incorrectos:[],acciones_omitidas:[],acciones_adicionales:[],necesidad_aclaracion:{esperada:c.esperado.aclaracion,obtenida:null},severidad:'no evaluada',recomendacion:'Resolver la infraestructura sin tocar el motor ni inventar resultados.'});}
 }
 const cc={...structuredClone(data.contexto_base),cuentaId:data.identificadores.Ana};
 const pan=()=>entenderLocal({...data.contexto_base,texto:'Comprar pan'}).elementos;
 const pruebasAjustes=[];
 function probe(id,plan,ctx,titulos,ajustes,descripcion){const antes=structuredClone(plan),out=aplicarAjustesPrevios(plan,ajustes,ctx,titulos);pruebasAjustes.push({id,descripcion,titulos_vistos:titulos,ajustes,antes,despues:out,devuelve_misma_referencia:out===plan});}
 const hogar=data.identificadores['El hogar'],ambitoHogar=data.ambitos_ids.Hogar;
 probe('A01',pan(),cc,['Comprar pan'],[{indice:0,campo:'persona_a_cargo_id',valor:hogar}],'Control: ajuste válido con mismo título y cantidad.');
 const cambiado=pan();cambiado[0].titulo='Comprar pan de molde';probe('A02',cambiado,cc,['Comprar pan'],[{indice:0,campo:'persona_a_cargo_id',valor:hogar}],'Título distinto: se pierde la corrección explícita sin estado de conflicto.');
 probe('A03',[...pan(),...pan()],cc,['Comprar pan'],[{indice:0,campo:'persona_a_cargo_id',valor:hogar}],'Cantidad distinta: se pierde la corrección sin estado de conflicto.');
 const sinHogar={...cc,personas:cc.personas.filter(p=>p.id!==hogar)};probe('A04',pan(),sinHogar,['Comprar pan'],[{indice:0,campo:'persona_a_cargo_id',valor:hogar}],'Destino ya no permitido: se ignora el ajuste, sin respuesta explícita de revisión.');
 const antesDia=entenderLocal({...data.contexto_base,texto:'Dentista de Sofía mañana'}).elementos,despuesDia=entenderLocal({...data.contexto_base,hoy:'2026-12-13',texto:'Dentista de Sofía mañana'}).elementos;
 probe('A05',despuesDia,{...cc,hoy:'2026-12-13'},antesDia.map(e=>e.titulo),[{indice:0,campo:'ambito_id',valor:ambitoHogar}],'Mismo título, cambia hoy/contexto: conserva el ámbito corregido pero no detecta que fecha cambió de 13 a 14.');
 const repetidos=[structuredClone(antesDia[0]),{...structuredClone(antesDia[0]),persona_a_cargo_id:data.identificadores['Tomás']}];repetidos.forEach(e=>e.titulo='Dentista');probe('A06',[repetidos[1],repetidos[0]],cc,['Dentista','Dentista'],[{indice:0,campo:'persona_a_cargo_id',valor:data.identificadores['Sofía']}],'Títulos iguales y orden invertido: el índice no identifica el mismo objeto. Fixture puro, no escritura.');
 probe('A07',despuesDia,{...cc,hoy:'2026-12-13'},antesDia.map(e=>e.titulo),[{indice:0,campo:'plazo_fecha',valor:'2026-12-13'}],'Control: fecha explícita corregida sí se conserva aunque cambie hoy.');
 const f='00000000-0000-4000-8000-000000009999',cuenta=data.identificadores.Ana;
 const p1={id:'00000000-0000-4000-8000-000000009009',texto:'Comprar pan',origen:'texto',cuentaId:cuenta,familiaId:f},p2={...p1,id:'00000000-0000-4000-8000-000000009001',texto:'Limpiar patio'};
 const metadatos={...p1,ajustes:[{indice:0,campo:'persona_a_cargo_id',valor:hogar}],secuencia:1};
 const queue=[p2,metadatos],almacen=new Map(),llamadas=[];const cola={listar:async()=>queue.map(p=>({...p})),quitar:async p=>{queue.splice(queue.findIndex(x=>x.id===p.id),1);},guardar:async()=>{throw new Error('NO_USADO');}};
 const salidaSync=await sincronizarCapturas(cola,cuenta,f,{guardar:async p=>{llamadas.push(p.id);almacen.set(p.id,p);return {captura_id:p.id,tarea_id:p.id};}});
 const sincronizacion={captura_cronologica:[p1.id,p2.id],orden_del_puerto:llamadas,resultado:salidaSync,guardadas:almacen.size,limite:'Puerto en memoria ordenado por clave como el almacén actual: no ejecuta IndexedDB. La ausencia de secuencia/creada_en y la proyección sin ajustes se verifican por lectura de cola-capturas-web.ts. No acredita idempotencia SQL.'};
 sincronizacion.metadatos_entrada=metadatos;sincronizacion.entrada_devuelta=salidaSync.ultima.entrada;
 const once=entenderLocal({...data.contexto_base,texto:Array.from({length:11},()=>"Comprar pan para El hogar").join('; ')});
 const ctxB=structuredClone(data.contexto_base);ctxB.personas=ctxB.personas.map(p=>({...p,id:p.id.replace('0000000001','0000000008')}));ctxB.integrantes=ctxB.integrantes.map(p=>({...p,id:p.id.replace('0000000001','0000000008')}));ctxB.autorId=ctxB.integrantes[0].id;
 const contextoA=entenderLocal({...data.contexto_base,texto:'Dentista de la Sofi mañana'}),contextoB=entenderLocal({...ctxB,texto:'Dentista de la Sofi mañana'});
 const adicionales=[{id:'R01',descripcion:'11 instrucciones inequívocas; motor tiene límite de diez y vuelve a la captura entera.',esperadas:11,obtenidas:once.elementos.length,salida:once},{id:'R02',descripcion:'Dos contextos ficticios, mismo apodo, IDs diferentes; identidad se resuelve solo en el contexto recibido, sin certificar autorización SQL.',a:contextoA,b:contextoB,aislamiento_puro:contextoA.elementos[0].persona_a_cargo_id!==contextoB.elementos[0].persona_a_cargo_id}];
 const bench=[];for(let vuelta=0;vuelta<10;vuelta++)for(const c of data.casos){const entrada={...contexto(c),texto:c.frase},t=performance.now();entenderLocal(entrada);bench.push(performance.now()-t);}bench.sort((a,b)=>a-b);
 const conteo=Object.fromEntries(estados.map(s=>[s,resultados.filter(r=>r.clasificacion===s).length]));
 const categorias=Object.fromEntries([...new Set(data.casos.map(c=>c.categoria))].map(cat=>[cat,Object.fromEntries(estados.map(s=>[s,resultados.filter(r=>r.categoria===cat&&r.clasificacion===s).length]))]));
 const inalteradas={};for(const f of fuentes){inalteradas[f]=sha(await readFile(join(root,f),'utf8'))===hashes[f];if(!inalteradas[f])throw new Error('FUENTE_MODIFICADA');}
 const resumen={total:60,ejecutados:60-conteo['NO EJECUTADO'],conteo,categorias,porcentaje_sin_discrepancias_diagnosticadas:(conteo.CORRECTO+conteo['AMBIGÜEDAD BIEN RESUELTA'])/60*100,advertencia:'Muestra pública adversarial no representativa, expectativas estratégicas más amplias que el contrato; no es exactitud de producto, examen V8-8, voz real ni escritura SQL. Comparación por orden y título nuclear: inspeccionar resultados íntegros para correferencias y relaciones.'};
 const salida={version:'diagnostico-1.1',antecedente_v1_0:data.antecedente_v1_0,commit_base:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),node:process.version,fecha_civil:data.fecha_civil,sha256_casos_antes:hashCasos,fuentes_sha256:hashes,fuentes_inalteradas:inalteradas,resumen,resultados,pruebas_ajustes:pruebasAjustes,sincronizacion,adicionales,latencia:{muestras:bench.length,casos_distintos:60,repeticiones:10,p50_ms:bench[Math.floor(bench.length*.5)],p95_ms:bench[Math.floor(bench.length*.95)],max_ms:bench.at(-1),limite:'Solo núcleo después de recibir texto/contexto sintético en Node; no incluye transcripción, red, contexto DB, aplicación SQL, dispositivo móvil ni confirmación; no acredita el objetivo estratégico.'}};
 await writeFile(join(dir,'resultados.json'),JSON.stringify(salida,null,2)+'\n');console.log('DIAGNOSTICO_V8_4_1',JSON.stringify(resumen));
}finally{await rm(temp,{recursive:true,force:true});}
