-- Solo datos inventados; todo termina en rollback.
begin;set local role service_role;
create function pg_temp.error(q text) returns text language plpgsql as $$begin execute q;return 'ok';exception when raise_exception then return sqlerrm;end $$;
do $$declare c uuid;c2 uuid;c3 uuid;f uuid;yo uuid;otra uuid;hogar uuid;nina uuid;libre uuid;pagos uuid;r uuid;r2 uuid;t uuid;ficha uuid;v jsonb;k uuid;g text;i integer;rev bigint;hoy date:=(now() at time zone 'America/Santiago')::date;begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA 1') returning id into c;insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA 2') returning id into c2;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA 3') returning id into c3;
 f:=(public.crear_familia(c,'QA 0041','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;select id into yo from public.integrantes where familia_id=f;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,color,icono) values(f,c2,'otro','integrante','apoyo','persona-2','inicial') returning id into otra;
 select id into hogar from public.personas_a_cargo where familia_id=f and tipo='hogar';select id into libre from public.ambitos where familia_id=f and nombre_base='Hogar';select id into pagos from public.ambitos where familia_id=f and nombre_base='Pagos y finanzas';
 insert into public.personas_a_cargo(familia_id,nombre,tipo,color,icono) values(f,'QA Niña','hija_hijo','persona-3','persona') returning id into nina;
 if pg_temp.error(format('select public.leer_ayudas(%L,%L)',f,c3))<>'FUERA_DE_FAMILIA' then raise exception 'QA_0041_AJENA';end if;

 -- R12 y R13: personas sin «El hogar», con lo que falta.
 v:=public.leer_ayudas(f,c);
 if jsonb_array_length(v->'personas')<>1 or v->'personas'->0->>'responsabilidades'<>'0' or v->'personas'->0->>'sin_cumple'<>'true' or jsonb_array_length(v->'integrantes')<>2 or (v->>'familia_creada')::date<>hoy then raise exception 'QA_0041_PERSONAS %',v;end if;
 perform public.completar_cumpleanos(f,c,'persona_a_cargo',nina,29,2);perform public.completar_cumpleanos(f,c,'integrante',otra,5,6);
 if pg_temp.error(format('select public.completar_cumpleanos(%L,%L,''persona_a_cargo'',%L,1,3)',f,c,nina))<>'SUGERENCIA_CAMBIO' or not exists(select 1 from public.personas_a_cargo where id=nina and cumple_dia=29 and cumple_mes=2 and revision=1)
  or pg_temp.error(format('select public.completar_cumpleanos(%L,%L,''persona_a_cargo'',%L,31,4)',f,c,nina))<>'DATOS_INVALIDOS' or pg_temp.error(format('select public.completar_cumpleanos(%L,%L,''persona_a_cargo'',%L,1,3)',f,c,hogar))<>'SUGERENCIA_CAMBIO'
  or pg_temp.error(format('select public.completar_cumpleanos(%L,%L,''integrante'',%L,1,3)',f,c3,yo))<>'FUERA_DE_FAMILIA' then raise exception 'QA_0041_CUMPLE';end if;

 -- R7: sin titular, y nada mientras hay una propuesta en curso. Al declinar, la espera parte de nuevo.
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,titular_desde) values(f,nina,libre,'QA sin titular',now()-interval '9 days') returning id into r;
 v:=public.leer_ayudas(f,c)->'sin_titular';if jsonb_array_length(v)<>1 or (v->0->>'desde')::date<>hoy-9 then raise exception 'QA_0041_TITULAR %',v;end if;
 k:=gen_random_uuid();perform public.proponer_objeto(f,c,'responsabilidad',r,0,otra,k);
 if jsonb_array_length(public.leer_ayudas(f,c)->'sin_titular')<>0 then raise exception 'QA_0041_EN_CURSO';end if;
 select revision into rev from public.propuestas where responsabilidad_id=r;perform public.responder_propuesta(f,c2,(select id from public.propuestas where responsabilidad_id=r),rev,'declinada');
 v:=public.leer_ayudas(f,c)->'sin_titular';if (v->0->>'desde')::date<>hoy then raise exception 'QA_0041_ESPERA %',v;end if;

 -- R6: el mismo título sin mayúsculas ni tildes; con una responsabilidad de ese nombre, deja de aparecer.
 foreach g in array array['Comprar Plátanos','comprar platanos','COMPRAR PLÁTANOS'] loop insert into public.tareas(familia_id,titulo,ejecutor_id,por_revisar,estado,cerrada_por,cerrada_en) values(f,g,yo,false,'hecha',yo,now()-interval '2 days');end loop;
 insert into public.tareas(familia_id,titulo,ejecutor_id,por_revisar,estado,cerrada_por,cerrada_en) select f,'QA antigua',yo,false,'hecha',yo,now()-interval '31 days' from generate_series(1,3);
 v:=public.leer_ayudas(f,c)->'repetidas';
 if jsonb_array_length(v)<>1 or v->0->>'veces'<>'3' or (v->0->>'persona_id')::uuid<>hogar or (v->0->>'ambito_id')::uuid<>libre or v->0->>'id'<>public.leer_ayudas(f,c)->'repetidas'->0->>'id' then raise exception 'QA_0041_REPETIDA %',v;end if;
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,titular_id) values(f,hogar,libre,'Comprar platanos',yo);
 if jsonb_array_length(public.leer_ayudas(f,c)->'repetidas')<>0 then raise exception 'QA_0041_YA_FIJA';end if;

 -- R8: tres veces movida; «Deshacer» descuenta.
 insert into public.tareas(familia_id,persona_a_cargo_id,ambito_id,titulo,ejecutor_id,plazo_fecha,por_revisar) values(f,hogar,libre,'QA movida',yo,hoy,false) returning id into t;
 for i in 1..3 loop insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id,creado_en) values(f,yo,'tarea_pospuesta','tarea',t,now()-interval '5 days'+i*interval '1 day');end loop;
 insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id,creado_en) values(f,yo,'tarea_restaurada','tarea',t,now()-interval '1 day');
 if jsonb_array_length(public.leer_ayudas(f,c)->'movidas')<>0 then raise exception 'QA_0041_DESHECHA';end if;
 insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id) values(f,yo,'tarea_pospuesta','tarea',t);
 v:=public.leer_ayudas(f,c)->'movidas';if jsonb_array_length(v)<>1 or v->0->>'veces'<>'3' or (v->0->>'ejecutor_id')::uuid<>yo then raise exception 'QA_0041_MOVIDA %',v;end if;

 -- R5 y R9: pagos del más nuevo al más antiguo; con repetición, sin responsabilidad que ofrecer.
 insert into public.fichas_de_pago(familia_id,nombre,monto_habitual) values(f,'QA luz',10000) returning id into ficha;
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,titular_id,ficha_de_pago_id) values(f,hogar,pagos,'QA luz',yo,ficha) returning id into r2;
 for i in 0..1 loop
  insert into public.tareas(familia_id,responsabilidad_id,persona_a_cargo_id,ambito_id,titulo,ejecutor_id,plazo_fecha,por_revisar) values(f,r2,hogar,pagos,'QA luz',yo,hoy-i*30,false) returning id into t;
  insert into public.pagos(familia_id,tarea_id,ficha_de_pago_id,monto,fecha,marcado_por,pagado_por) values(f,t,ficha,12000+i,hoy-i*30,yo,otra);
 end loop;
 v:=public.leer_ayudas(f,c)->'fichas'->0;
 if (v->'responsabilidad'->>'id')::uuid<>r2 or v->'pagos'->0->>'monto'<>'12000' or v->'pagos'->1->>'monto'<>'12001' or (v->'pagos'->0->>'marcado_por')::uuid<>yo or v->>'monto_habitual'<>'10000' then raise exception 'QA_0041_PAGOS %',v;end if;
 update public.responsabilidades set recurrencia='{"tipo":"mensual","cada":1,"dia_mes":5}' where id=r2;
 if public.leer_ayudas(f,c)->'fichas'->0->'responsabilidad'<>'null'::jsonb then raise exception 'QA_0041_YA_MENSUAL';end if;

 -- Respuestas: se guardan una vez, sin pisar la de otra persona; las de una sola vez van sin año.
 g:='select public.guardar_ayuda(%L,%L,%L,%L,%L,%s,''x'',''y'',%L,%L,%s,%s)';
 if pg_temp.error(format(g,f,c,'R7','responsabilidad',r,2027,'aplazada',hoy+3,1,0))<>'ok' or pg_temp.error(format(g,f,c2,'R7','responsabilidad',r,2027,'aplazada',hoy+3,1,0))<>'SUGERENCIA_CAMBIO'
  or pg_temp.error(format(g,f,c,'R7','responsabilidad',r,2027,'descartada',hoy,1,1))<>'ok' or pg_temp.error(format(g,f,c,'R7','responsabilidad',r,2027,'aplazada',hoy,1,1))<>'SUGERENCIA_CAMBIO'
  or pg_temp.error(format(g,f,c,'R13','integrante',yo,'null','descartada',hoy,0,0))<>'ok' or pg_temp.error(format(g,f,c,'R13','integrante',yo,2027,'descartada',hoy,0,0))<>'DATOS_INVALIDOS'
  or pg_temp.error(format(g,f,c,'R7','tarea',r,2027,'aplazada',hoy,1,0))<>'DATOS_INVALIDOS' or pg_temp.error(format(g,f,c,'R1','fecha_clave',r,2027,'aplazada',hoy,1,0))<>'DATOS_INVALIDOS'
  or pg_temp.error(format(g,f,c3,'R7','responsabilidad',r,2028,'aplazada',hoy,1,0))<>'FUERA_DE_FAMILIA' then raise exception 'QA_0041_RESPUESTAS';end if;
 if jsonb_array_length(public.leer_ayudas(f,c)->'guardadas')<>2 or jsonb_array_length(public.leer_anticipacion(f,c)->'guardadas')<>0 then raise exception 'QA_0041_GUARDADAS';end if;
 raise notice 'QA 0041: lectura de las siete reglas, respuestas y cumpleaños aprobados';end $$;
rollback;
