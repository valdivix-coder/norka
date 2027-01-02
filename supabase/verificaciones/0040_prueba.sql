-- Solo datos inventados; todo termina en rollback.
begin;set local role service_role;
create function pg_temp.error(q text) returns text language plpgsql as $$begin execute q;return 'ok';exception when raise_exception then return sqlerrm;end $$;
do $$declare c uuid;c2 uuid;f uuid;yo uuid;hogar uuid;salud uuid;libre uuid;r uuid;rep uuid;t uuid;t2 uuid;t3 uuid;t4 uuid;n uuid:=gen_random_uuid();lejana uuid:=gen_random_uuid();v jsonb;k jsonb;hoy date:=(now() at time zone 'America/Santiago')::date;llama text;begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA 1') returning id into c;insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA 2') returning id into c2;
 f:=(public.crear_familia(c,'QA 0040','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;select id into yo from public.integrantes where familia_id=f;
 select id into hogar from public.personas_a_cargo where familia_id=f and tipo='hogar';select id into salud from public.ambitos where familia_id=f and nombre_base='Salud';select id into libre from public.ambitos where familia_id=f and nombre_base='Hogar';
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,titular_id,seguimiento_meses) values(f,hogar,libre,'QA revisión',yo,12) returning id into r;
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,titular_id,recurrencia) values(f,hogar,salud,'QA diaria',yo,'{"tipo":"diaria","cada":1}') returning id into rep;
 insert into public.tareas(familia_id,responsabilidad_id,persona_a_cargo_id,ambito_id,titulo,ejecutor_id,plazo_fecha,minutos_estimados,por_revisar) values(f,r,hogar,libre,'QA revisión',yo,hoy,40,false) returning id into t;
 insert into public.tareas(familia_id,persona_a_cargo_id,ambito_id,titulo,ejecutor_id,plazo_fecha,por_revisar) values(f,hogar,salud,'QA dentista',yo,hoy,false) returning id into t2;
 insert into public.tareas(familia_id,persona_a_cargo_id,ambito_id,titulo,ejecutor_id,plazo_fecha,por_revisar) values(f,hogar,libre,'QA basura',yo,hoy,false) returning id into t3;
 insert into public.tareas(familia_id,responsabilidad_id,persona_a_cargo_id,ambito_id,titulo,ejecutor_id,plazo_fecha,ocurrencia,por_revisar) values(f,rep,hogar,salud,'QA diaria',yo,hoy,hoy,false) returning id into t4;

 -- 1. Preguntan la que tiene seguimiento y la de Salud; no la común ni la que se repite sola.
 v:=public.leer_seguimiento(f,c);
 if v<>jsonb_build_object(t,12,t2,null) then raise exception 'QA_0040_SEGUIMIENTO %',v;end if;
 if pg_temp.error(format('select public.leer_seguimiento(%L,%L)',f,c2))<>'FUERA_DE_FAMILIA' then raise exception 'QA_0040_AJENA';end if;

 -- 2. Solo después de cerrarla; repetir el envío no crea otra.
 llama:=format('select public.crear_proxima(%L,%L,%L,%L,%L)',f,c,t,n,hoy+14);
 if pg_temp.error(llama)<>'TAREA_CERRADA' then raise exception 'QA_0040_ABIERTA';end if;
 perform public.cambiar_tarea(f,c,t,0,'hecha');perform public.cambiar_tarea(f,c,t2,0,'hecha');perform public.cambiar_tarea(f,c,t3,0,'hecha');perform public.cambiar_tarea(f,c,t4,0,'hecha');
 perform public.crear_proxima(f,c,t,n,hoy+20);v:=public.crear_proxima(f,c,t,n,hoy+20);
 if v->>'revision'<>'0' or (select count(*) from public.tareas where familia_id=f and titulo='QA revisión')<>2
  or not exists(select 1 from public.tareas where id=n and responsabilidad_id=r and ejecutor_id=yo and minutos_estimados=40 and pedir_hora and estado='pendiente' and not por_revisar and plazo_hora is null) then raise exception 'QA_0040_PROXIMA %',v;end if;
 if pg_temp.error(format('select public.crear_proxima(%L,%L,%L,%L,%L)',f,c,t,n,hoy+21))<>'ID_EN_USO' or pg_temp.error(format('select public.crear_proxima(%L,%L,%L,%L,%L)',f,c,t3,gen_random_uuid(),hoy+20))<>'TAREA_CERRADA'
  or pg_temp.error(format('select public.crear_proxima(%L,%L,%L,%L,%L)',f,c,t4,gen_random_uuid(),hoy+20))<>'TAREA_CERRADA' or pg_temp.error(format('select public.crear_proxima(%L,%L,%L,%L,%L)',f,c,t,gen_random_uuid(),hoy))<>'DATOS_INVALIDOS'
  or pg_temp.error(format('select public.crear_proxima(%L,%L,%L,%L,%L)',f,c2,t,gen_random_uuid(),hoy+20))<>'FUERA_DE_FAMILIA' then raise exception 'QA_0040_LIMITES';end if;

 -- 3. «Pedir hora» 14 días antes y el de siempre el mismo día. Una fecha lejana espera: los dos se crean 28 días antes.
 if (select jsonb_object_agg(regla,enviar_en) from public.recordatorios where tarea_id=n and estado='pendiente')<>jsonb_build_object('pedir_hora',(hoy+6+time '08:00') at time zone 'America/Santiago','dia_plazo',(hoy+20+time '08:00') at time zone 'America/Santiago') then raise exception 'QA_0040_PEDIR_HORA';end if;
 perform public.crear_proxima(f,c,t2,lejana,hoy+90);perform public.programar_recordatorios(((hoy+61)+time '06:00') at time zone 'America/Santiago',f);
 if exists(select 1 from public.recordatorios where tarea_id=lejana) then raise exception 'QA_0040_LEJANA';end if;
 perform public.programar_recordatorios(((hoy+62)+time '06:00') at time zone 'America/Santiago',f);
 if (select jsonb_object_agg(regla,enviar_en) from public.recordatorios where tarea_id=lejana and estado='pendiente')<>jsonb_build_object('pedir_hora',(hoy+76+time '08:00') at time zone 'America/Santiago','dia_plazo',(hoy+90+time '08:00') at time zone 'America/Santiago') then raise exception 'QA_0040_A_TIEMPO';end if;
 -- Al llegar su hora se lee «Pedir hora: …» en Avisos; los demás no cambian de texto.
 update public.tareas set plazo_fecha=hoy+13 where id=n;
 insert into public.recordatorios(familia_id,tarea_id,destinatario_id,regla,enviar_en) values(f,n,yo,'pedir_hora',(hoy-1+time '08:00') at time zone 'America/Santiago');
 k:=public.leer_avisos(f,c);
 if jsonb_array_length(k->'avisos')<>1 or k->'avisos'->0->'tarea'->>'titulo'<>'Pedir hora: QA revisión' then raise exception 'QA_0040_AVISO %',k;end if;
 insert into public.sesiones(cuenta_id,hash_token,caduca_en) values(c,repeat('a',64),now()+interval '1 day');
 insert into public.suscripciones_push(familia_id,integrante_id,sesion_id,endpoint,p256dh,auth,creado_en) select f,yo,s.id,'https://qa.invalid/1',repeat('p',87),repeat('a',22),now()-interval '3 days' from public.sesiones s where s.cuenta_id=c;
 select x into v from jsonb_array_elements(public.leer_pendientes_telefono(now())) x where (x->>'familia_id')::uuid=f;
 if v->'pendientes'->0->>'titulo'<>'Pedir hora: QA revisión' then raise exception 'QA_0040_TELEFONO %',v->'pendientes';end if;
 -- Al descartar la próxima («Deshacer») su recordatorio se retira.
 perform public.cambiar_tarea(f,c,n,0,'descartar');
 if exists(select 1 from public.recordatorios where tarea_id=n and estado='pendiente' and enviar_en>now()) or jsonb_array_length(public.leer_avisos(f,c)->'avisos')<>0 then raise exception 'QA_0040_DESHACER';end if;
 raise notice 'QA 0040: preguntas, próxima, recordatorio y deshacer aprobados';end $$;
rollback;
