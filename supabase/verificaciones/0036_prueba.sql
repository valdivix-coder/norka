-- Solo datos inventados; todo termina en rollback.
begin;set local role service_role;
create function pg_temp.falla(q text,esperado text) returns void language plpgsql as $$begin
 begin execute q;exception when raise_exception then if sqlerrm=esperado then return;end if;raise;end;raise exception 'QA_0036_ACEPTO %',q;end $$;
do $$declare c uuid[]:='{}';x uuid;f uuid;g uuid;i uuid[];hija uuid;k uuid;nav uuid;cla uuid;amb uuid;r uuid:=gen_random_uuid();r2 uuid:=gen_random_uuid();pr uuid;j jsonb;t jsonb;hoy date:=(now() at time zone 'America/Santiago')::date;n int;begin
 for n in 1..3 loop insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA '||n) returning id into x;c:=c||x;end loop;
 f:=(public.crear_familia(c[1],'QA 0036','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 g:=(public.crear_familia(c[3],'QA 0036 B','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,cuota_objetivo,color,icono) values(f,c[2],'otro','integrante','corresponsable',0,'persona-2','inicial');
 select array_agg(q.id order by array_position(c,q.cuenta_id)) into i from public.integrantes q where familia_id=f;
 insert into public.personas_a_cargo(familia_id,tipo,nombre,color,icono,va_al_colegio) values(f,'hija_hijo','QA Emilia','persona-4','inicial',true) returning id into hija;
 select id into k from public.fechas_clave where persona_a_cargo_id=hija;select id into nav from public.fechas_clave where familia_id=f and clave='navidad';
 select id into cla from public.fechas_clave where familia_id=f and clave='inicio_de_clases';select id into amb from public.ambitos where familia_id=f and nombre_base='Hogar';

 -- 1. Lectura completa de la propia familia; nada para quien no pertenece.
 j:=public.leer_anticipacion(f,c[1]);
 if j->>'yo'<>i[1]::text or jsonb_array_length(j->'fechas')<>14 or jsonb_array_length(j->'guiones')<>13 or jsonb_array_length(j->'integrantes')<>2 or j->'guardadas'<>'[]' then raise exception 'QA_0036_LECTURA';end if;
 perform pg_temp.falla(format('select public.leer_anticipacion(%L,%L)',f,c[3]),'FUERA_DE_FAMILIA');

 -- 2. Plan propio: una responsabilidad y sus tareas, todas mías, con recordatorios y sin propuesta. Repetir no duplica.
 t:=jsonb_build_array(jsonb_build_object('titulo','QA regalo','plazo_fecha',hoy+3,'ambito_id',amb,'minutos_estimados',45),jsonb_build_object('titulo','QA torta','plazo_fecha',hoy+3,'ambito_id',amb,'minutos_estimados',null));
 for n in 1..2 loop j:=public.aceptar_plan(f,c[1],'R1',k,2027,'QA','QA',r,'QA cumpleaños',hija,amb,i[1],t);if (j->>'tareas')::int<>2 then raise exception 'QA_0036_PLAN';end if;end loop;
 if (select count(*) from public.tareas where responsabilidad_id=r and ejecutor_id=i[1] and not por_revisar)<>2 or exists(select 1 from public.propuestas where familia_id=f)
  or (select titular_id from public.responsabilidades where id=r)<>i[1] or not exists(select 1 from public.recordatorios where familia_id=f and destinatario_id=i[1])
  or (select count(*) from public.sugerencias where familia_id=f and estado='aceptada')<>1 then raise exception 'QA_0036_PROPIO';end if;
 -- 3. Si la otra persona ya lo armó, no se arma dos veces ni se puede aplazar.
 perform pg_temp.falla(format('select public.aceptar_plan(%L,%L,%L,%L,2027,%L,%L,%L,%L,%L,%L,%L,%L)',f,c[2],'R1',k,'QA','QA',r2,'QA',hija,amb,i[2],t),'SUGERENCIA_CAMBIO');
 perform pg_temp.falla(format('select public.guardar_sugerencia(%L,%L,%L,%L,%L,2027,%L,%L,%L,%L,1,0)',f,c[2],'R1','fecha_clave',k,'QA','QA','aplazada',hoy+3),'SUGERENCIA_CAMBIO');

 -- 4. Plan para otra persona: una sola propuesta y un solo aviso. Nadie queda a cargo hasta que acepte; al aceptar, todo le pasa.
 perform public.aceptar_plan(f,c[1],'R2',nav,2027,'QA','QA',r2,'QA Navidad',hija,amb,i[2],t);
 select id into pr from public.propuestas where familia_id=f and responsabilidad_id=r2 and para_id=i[2] and tipo='nueva_responsabilidad';
 if pr is null or (select count(*) from public.avisos where familia_id=f and para_id=i[2])<>1 or exists(select 1 from public.tareas where responsabilidad_id=r2 and ejecutor_id is not null) then raise exception 'QA_0036_PROPUESTA';end if;
 update public.tareas set estado='hecha',cerrada_por=i[1],cerrada_en=now() where responsabilidad_id=r2 and titulo='QA torta';
 perform public.responder_propuesta(f,c[2],pr,0,'aceptada');
 if (select titular_id from public.responsabilidades where id=r2)<>i[2] or (select ejecutor_id from public.tareas where responsabilidad_id=r2 and titulo='QA regalo')<>i[2]
  or (select ejecutor_id from public.tareas where responsabilidad_id=r2 and titulo='QA torta') is not null or not exists(select 1 from public.recordatorios where familia_id=f and destinatario_id=i[2]) then raise exception 'QA_0036_ACEPTA';end if;

 -- 5. «Ahora no» dos veces y descartar; una pantalla atrasada no pisa lo nuevo.
 perform public.guardar_sugerencia(f,c[1],'R3','pregunta_fecha',cla,2027,'QA','QA','aplazada',hoy+3,1,0);
 perform pg_temp.falla(format('select public.guardar_sugerencia(%L,%L,%L,%L,%L,2027,%L,%L,%L,%L,1,0)',f,c[2],'R3','pregunta_fecha',cla,'QA','QA','aplazada',hoy+3),'SUGERENCIA_CAMBIO');
 perform public.guardar_sugerencia(f,c[2],'R3','pregunta_fecha',cla,2027,'QA','QA','aplazada',hoy+6,2,1);perform public.guardar_sugerencia(f,c[1],'R3','pregunta_fecha',cla,2027,'QA','QA','descartada',hoy+6,2,2);
 if (select count(*) from public.sugerencias where familia_id=f and objeto_id=cla)<>1 then raise exception 'QA_0036_APLAZAR';end if;

 -- 6. Fecha del colegio: con revisión, repetible y solo en la propia familia.
 if (public.guardar_fecha_escolar(f,c[1],cla,0,'2027-03-03',null)->>'revision')::int<>1 or (public.guardar_fecha_escolar(f,c[1],cla,0,'2027-03-03',null)->>'revision')::int<>1 then raise exception 'QA_0036_FECHA';end if;
 perform pg_temp.falla(format('select public.guardar_fecha_escolar(%L,%L,%L,0,%L,null)',f,c[2],cla,'2027-03-04'),'SUGERENCIA_CAMBIO');
 perform pg_temp.falla(format('select public.guardar_fecha_escolar(%L,%L,%L,1,%L,null)',f,c[1],nav,'2027-03-04'),'SUGERENCIA_NO_DISPONIBLE');
 perform pg_temp.falla(format('select public.guardar_fecha_escolar(%L,%L,%L,1,%L,null)',g,c[3],cla,'2027-03-04'),'SUGERENCIA_NO_DISPONIBLE');
 perform pg_temp.falla(format('select public.aceptar_plan(%L,%L,%L,%L,2028,%L,%L,%L,%L,%L,%L,%L,%L)',g,c[3],'R1',k,'QA','QA',gen_random_uuid(),'QA',hija,amb,i[1],t),'SUGERENCIA_NO_DISPONIBLE');

 -- 7. Una responsabilidad que no es un plan conserva su comportamiento.
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,titular_id) values(f,hija,amb,'QA suelta',i[1]) returning id into x;
 insert into public.tareas(familia_id,responsabilidad_id,persona_a_cargo_id,ambito_id,titulo,ejecutor_id,por_revisar) values(f,x,hija,amb,'QA suelta',i[1],false);
 update public.responsabilidades set titular_id=i[2] where id=x;
 if (select ejecutor_id from public.tareas where responsabilidad_id=x)<>i[1] then raise exception 'QA_0036_SUELTA';end if;
 raise notice 'QA 0036: lectura, plan propio, propuesta única, aplazar, fechas y aislamiento aprobados';
end $$;rollback;
