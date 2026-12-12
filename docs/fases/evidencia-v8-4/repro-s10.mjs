// Sonda sintética: ejecuta el núcleo V8-3 sin modificarlo ni llamar a la base o a IA.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import ts from 'typescript';
const contenido=fs.readFileSync('src/core/usecases/comprension.ts','utf8');
const js=ts.transpileModule(contenido,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {aplicarAjustesPrevios,fichasDesdeObjetos}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const repeticion={tipo:'semanal',cada:1,dias:['domingo']};
const e={tipo:'tarea',titulo:'Responsabilidad sintética',persona_a_cargo_id:null,ambito_id:id(5),plazo_fecha:null,plazo_hora:null,recurrencia:null,dirigida_a_id:null,ejecutor_id:null,por_revisar:true,dudas:['persona'],alternativas_fecha:[],alternativas_hora:[],repeticion,apodo_candidato:null,monto:null};
const ctx={cuentaId:id(2),autorId:id(3),hoy:'2026-12-12',personas:[{id:id(4),nombre:'Persona sintética',tipo:'hija_hijo',color:'var(--persona-3)',icono:'persona',apodos:[]}],integrantes:[],ambitos:[{id:id(5),nombre:'Crianza diaria',nombre_base:'Crianza diaria',exige_plazo:false,color:'var(--ambito-crianza)',icono:'crianza'}],pistas:[]};
const plan=aplicarAjustesPrevios([e],[{indice:0,campo:'persona_a_cargo_id',valor:id(4)}],ctx,[e.titulo]);
const fichaCompleta=fichasDesdeObjetos(id(6),plan,[{tarea_id:null,responsabilidad_id:id(7),propuesta_id:null}])[0];
const inicial=fichasDesdeObjetos(id(6),[e],[{tarea_id:id(8),responsabilidad_id:null,propuesta_id:null}])[0];
// Actualización literal exigida por V8-4(c)4 al recibir reemplaza desde ajustar_resultado.
const fichaConvertida={...inicial,id:id(7),tipo:'responsabilidad',tipoObjeto:'responsabilidad',persona_a_cargo_id:id(4),revision:0,repeticion:null,dudas:[]};
assert.deepEqual(plan[0].recurrencia,repeticion);
assert.equal(fichaCompleta.repeticion,null);
assert.equal(Object.hasOwn(fichaCompleta,'recurrencia'),false);
const resumen=f=>({tipoObjeto:f.tipoObjeto,plazo_fecha:f.plazo_fecha,repeticion:f.repeticion,tieneCampoRecurrencia:Object.hasOwn(f,'recurrencia'),plazoSegunV84:f.repeticion?'repeticionTexto(repeticion)':f.plazo_fecha??'Sin plazo'});
const salida={alcance:'Sonda del núcleo V8-3 real y proyección literal prescrita en V8-4; no es una prueba de interfaz',entradaRepeticion:repeticion,planPromovido:{tipo:plan[0].tipo,recurrencia:plan[0].recurrencia,repeticion:plan[0].repeticion},responsabilidadAlGuardar:resumen(fichaCompleta),responsabilidadTrasAjuste:resumen(fichaConvertida),exigenciaNavegadorV84:'Todos los domingos',conclusion:'La recurrencia existe en el plan, pero no llega a ninguno de los dos resultados de ficha prescritos'};
fs.writeFileSync('docs/fases/evidencia-v8-4/S10-RECURRENCIA.json',JSON.stringify(salida,null,2)+'\n');
console.log(JSON.stringify(salida,null,2));
