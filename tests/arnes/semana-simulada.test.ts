import {it,expect} from 'vitest';
import {execFileSync,spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {fechaFamilia,planificarOcurrencias,sumarDias,type ResponsabilidadRecurrente} from '../../src/core/usecases/recurrencia';
import {aplicarCambio,type TareaHoy} from '../../src/core/usecases/cambiar-tarea';
import {calcularAvance,periodoSemana} from '../../src/core/usecases/avance';
import {ordenarResolver} from '../../src/core/usecases/resolver';
import {recordatoriosPorDefecto} from '../../src/core/usecases/recordatorios';
import {contactoContextual} from '../../src/lib/contacto';

it('el reloj de navegador solo se habilita con REST local, conserva fechas explícitas y se actualiza sin reiniciar',()=>{
 const dir=mkdtempSync(join(tmpdir(),'remo-semana-'));
 try{
  const archivo=join(dir,'reloj.txt'),preload=resolve('tests/navegador/reloj-semana.mjs');
  writeFileSync(archivo,'2026-12-14T09:00:00Z');
  const env={...process.env,NORKA_QA_RELOJ:archivo,SUPABASE_URL:'https://127.0.0.1:3193',SUPABASE_SECRET_KEY:'qa-local'};
  const salida=execFileSync(process.execPath,['--import',preload,'-e',`const fs=require('node:fs'); console.log(Date.now(),new Date().toISOString(),new Date(0).getTime());fs.writeFileSync(process.env.NORKA_QA_RELOJ,'2026-12-15T09:00:00Z'); console.log(new Date().toISOString());`],{env,encoding:'utf8'});
  expect(salida).toBe('1797238800000 2026-12-14T09:00:00.000Z 0\n2026-12-15T09:00:00.000Z\n');
  const bloqueado=spawnSync(process.execPath,['--import',preload,'-e','Date.now()'],{env:{...env,SUPABASE_URL:'https://example.invalid'},encoding:'utf8'});
  expect(bloqueado.status).not.toBe(0);expect(bloqueado.stderr).toContain('RELOJ_SOLO_QA_LOCAL');
 }finally{rmSync(dir,{recursive:true,force:true});}
});

it('3.11: siete días conservan la cuadratura en cinco niveles y las ocurrencias al posponer',()=>{
 const inicio='2026-12-14',existentes=new Set<string>();
 const rs:ResponsabilidadRecurrente[]=[{id:'diaria',estado:'activa',ancla:inicio,recurrencia:{tipo:'diaria',cada:1,dias:[],dia_mes:null}}];
 const tareas:TareaHoy[]=[];
 const nueva=(id:string,fecha:string,persona='hogar',ambito='hogar'):TareaHoy=>({id,titulo:id,plazo_fecha:fecha,plazo_hora:null,persona_a_cargo_id:persona,ambito_id:ambito,ejecutor_id:'mar',por_revisar:false,revision:0,estado:'pendiente'});
 tareas.push(nueva('pago','2026-12-15','hogar','pagos'),nueva('posponer',inicio),nueva('proponer','2026-12-20','sol'));
 const cambiar=(id:string,c:Parameters<typeof aplicarCambio>[1])=>{const n=tareas.findIndex(t=>t.id===id);tareas[n]=aplicarCambio(tareas[n],c);};
 for(let n=0;n<7;n++){
  const hoy=sumarDias(inicio,n),instante=Date.parse(hoy+'T09:00:00Z');
  expect(fechaFamilia(Date.parse(hoy+'T02:59:59Z'))).toBe(sumarDias(hoy,-1));
  expect(fechaFamilia(Date.parse(hoy+'T03:00:00Z'))).toBe(hoy);
  for(const o of planificarOcurrencias(rs,existentes,hoy)){existentes.add(o.responsabilidad_id+'|'+o.ocurrencia);tareas.push(nueva('rec-'+o.ocurrencia,o.ocurrencia,'sol'));}
  expect(planificarOcurrencias(rs,existentes,hoy)).toEqual([]);
  tareas.push(nueva('nueva-'+hoy,hoy));
  cambiar('nueva-'+hoy,{accion:'hecha'});cambiar('rec-'+hoy,{accion:'hecha'});
  if(n===0)cambiar('posponer',{accion:'posponer',fecha:'2026-12-16',hora:null});
  if(n===1)cambiar('pago',{accion:'hecha'}); // persistencia de pago atómico: SQL real + navegador.
  if(n===2)cambiar('posponer',{accion:'hecha'});
  const a=calcularAvance(tareas,periodoSemana(hoy),hoy);
  expect(a.familia.total).toBe(11+n);expect(a.familia.alDia).toBe([2,5,8,10,12,14,16][n]);
  expect(a.familia.vencidas).toBe(0);
  for(const mapa of [a.porPersona,a.porAmbito,a.porIntegrante]){
   expect([...mapa.values()].reduce((s,v)=>s+v.total,0)).toBe(a.familia.total);
   expect([...mapa.values()].reduce((s,v)=>s+v.alDia,0)).toBe(a.familia.alDia);
  }
  expect([...a.porPersonaAmbito.values()].flatMap(m=>[...m.values()]).reduce((s,v)=>s+v.total,0)).toBe(a.familia.total);
  expect(ordenarResolver(tareas,'mar').every(t=>t.estado!=='hecha')).toBe(true);
  const recordatorios=tareas.filter(t=>t.estado!=='hecha').flatMap(t=>recordatoriosPorDefecto({ambito:t.ambito_id==='pagos'?'Pagos y finanzas':'Hogar',plazo_fecha:t.plazo_fecha,plazo_hora:null}).filter(r=>Date.parse(r.enviar_en)>=instante));
  expect(recordatorios.length).toBeGreaterThan(0);
 }
 expect(existentes.size).toBe(20);expect(tareas.find(t=>t.id==='proponer')?.ejecutor_id).toBe('mar');
 const contacto=contactoContextual('QA Luz','+56912345678',{tipo:'propuesta',titulo:'QA proponer'});
 expect(new URL(contacto!.whatsapp).searchParams.get('text')).toBe('Hola QA Luz, te propuse “QA proponer” en remo.');
});
