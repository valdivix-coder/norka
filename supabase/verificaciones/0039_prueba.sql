-- Solo datos inventados; todo termina en rollback.
begin;set local role service_role;
-- Devuelve el error de una llamada, o «ok».
create function pg_temp.error(q text) returns text language plpgsql as $$begin execute q;return 'ok';exception when raise_exception then return sqlerrm;end $$;
do $$declare c uuid;c2 uuid;f uuid;f2 uuid;v jsonb;nav uuid;madre uuid;padre uuid;g uuid;g2 uuid;a uuid;ajeno uuid;x uuid:=gen_random_uuid();y uuid:=gen_random_uuid();pasos jsonb;antes jsonb;b text;begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA 1') returning id into c;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA 2') returning id into c2;
 f:=(public.crear_familia(c,'QA 0039','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;f2:=(public.crear_familia(c2,'QA 0039 B','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 select id,guion_id into nav,g from public.fechas_clave where familia_id=f and clave='navidad';select id into madre from public.fechas_clave where familia_id=f and clave='dia_de_la_madre';
 select id into a from public.ambitos where familia_id=f and nombre_base='Compras';select id into ajeno from public.ambitos where familia_id=f2 and nombre_base='Compras';
 b:=format('select public.%%s(%L,%L,',f,c);

 -- 1. Lectura, solo para la familia.
 v:=public.leer_fechas_clave(f,c);
 if jsonb_array_length(v->'guiones')<>13 or jsonb_array_length(v->'ambitos')<>8 or jsonb_array_length(v->'anticipacion'->'fechas')<>12 then raise exception 'QA_0039_LECTURA';end if;
 if pg_temp.error(format('select public.leer_fechas_clave(%L,%L)',f,c2))<>'FUERA_DE_FAMILIA' then raise exception 'QA_0039_AJENA';end if;

 -- 2. Interruptor: repetirlo no suma revisión; apagada queda aunque llegue una hija o hijo.
 perform public.activar_fecha_clave(f,c,nav,false);v:=public.activar_fecha_clave(f,c,nav,false);if v->>'revision'<>'1' or (select activa from public.fechas_clave where id=nav) then raise exception 'QA_0039_INTERRUPTOR';end if;
 if pg_temp.error(format(b||'%L,true)','activar_fecha_clave',(select id from public.fechas_clave where familia_id=f2 and clave='navidad')))<>'FECHA_NO_DISPONIBLE'
  or pg_temp.error(format('select public.activar_fecha_clave(%L,%L,%L,true)',f,c2,nav))<>'FUERA_DE_FAMILIA' then raise exception 'QA_0039_INTERRUPTOR_AJENO';end if;

 -- 3. Propia con repetición, copiando tareas; repetir el envío no duplica.
 perform public.guardar_fecha_propia(f,c,x,null,' Aniversario ','{"tipo":"fija","dia":29,"mes":2}',null,g);perform public.guardar_fecha_propia(f,c,x,null,'Aniversario','{"tipo":"fija","dia":29,"mes":2}',null,g);
 select guion_id into g2 from public.fechas_clave where id=x and titulo='Aniversario';
 if g2 is null or g2=g or (select count(*) from public.guion_pasos where guion_id=g2)<>7 or (select count(*) from public.fechas_clave where familia_id=f and tipo='propia')<>1 or (select aparece_dias from public.guiones where id=g2)<>52 then raise exception 'QA_0039_PROPIA';end if;
 perform public.guardar_fecha_propia(f,c,x,0,'Viaje','{"tipo":"ingresada"}','2030-05-01',null);
 if (select nombre from public.guiones where id=g2)<>'Viaje' or pg_temp.error(format(b||'%L,0,''Otro'',''{"tipo":"ingresada"}'',''2030-05-01'',null)','guardar_fecha_propia',x))<>'FECHA_CAMBIO' then raise exception 'QA_0039_CAMBIO';end if;
 if pg_temp.error(format(b||'%L,0,''Otro'',''{"tipo":"ingresada"}'',''2030-05-01'',null)','guardar_fecha_propia',madre))<>'FECHA_NO_DISPONIBLE' or pg_temp.error(format('select public.guardar_fecha_propia(%L,%L,%L,1,''Otro'',''{"tipo":"ingresada"}'',''2030-05-01'',null)',f2,c2,x))<>'FECHA_NO_DISPONIBLE' then raise exception 'QA_0039_NO_PROPIA';end if;
 foreach b in array array['{}','{"tipo":"fija","dia":32,"mes":1}','{"tipo":"ingresada"}','{"tipo":"pascua"}'] loop
  if pg_temp.error(format('select public.guardar_fecha_propia(%L,%L,%L,null,''Z'',%L,null,null)',f,c,y,b))<>'DATOS_INVALIDOS' then raise exception 'QA_0039_REGLA %',b;end if;end loop;
 b:=format('select public.%%s(%L,%L,',f,c);

 -- 4. Tareas: cambiar una, quitar otra y agregar una conserva minutos; el aviso se adelanta si hace falta.
 select jsonb_agg(jsonb_build_object('id',id,'titulo',case orden when 2 then 'QA cambiado' else titulo end,'dias_antes',dias_antes,'ambito_id',ambito_id) order by orden) into pasos from public.guion_pasos where guion_id=g and orden<>7;
 pasos:=jsonb_build_array(jsonb_build_object('id',null,'titulo','QA nueva','dias_antes',60,'ambito_id',a))||pasos;
 v:=public.guardar_guion(f,c,g,0,pasos);
 if v->>'revision'<>'1' or (select count(*) from public.guion_pasos where guion_id=g)<>7 or (select aparece_dias from public.guiones where id=g)<>67
  or not exists(select 1 from public.guion_pasos where guion_id=g and titulo='QA cambiado' and minutos_estimados=120 and orden=3) or (select count(*) from public.guion_pasos where guion_id=g2)<>7 then raise exception 'QA_0039_GUION';end if;
 if pg_temp.error(format(b||'%L,0,''[]'')','guardar_guion',g))<>'FECHA_CAMBIO' or pg_temp.error(format('select public.guardar_guion(%L,%L,%L,1,''[]'')',f2,c2,g))<>'FECHA_NO_DISPONIBLE' then raise exception 'QA_0039_GUION_AJENO';end if;
 if pg_temp.error(format(b||'%L,1,%L)','guardar_guion',g,jsonb_build_array(jsonb_build_object('id',null,'titulo','QA','dias_antes',1,'ambito_id',ajeno))))<>'DATOS_INVALIDOS'
  or pg_temp.error(format(b||'%L,1,%L)','guardar_guion',g,jsonb_build_array(jsonb_build_object('id',null,'titulo',' ','dias_antes',1,'ambito_id',a))))<>'DATOS_INVALIDOS'
  or pg_temp.error(format(b||'%L,1,%L)','guardar_guion',g,jsonb_build_array(jsonb_build_object('id',null,'titulo','QA','dias_antes','x','ambito_id',a))))<>'DATOS_INVALIDOS'
  or pg_temp.error(format(b||'%L,1,%L)','guardar_guion',g,jsonb_build_array(jsonb_build_object('id',null,'titulo','QA','dias_antes',174,'ambito_id',a))))<>'DATOS_INVALIDOS'
  or pg_temp.error(format(b||'%L,1,%L)','guardar_guion',g,(select jsonb_agg(jsonb_build_object('id',id,'titulo','QA','dias_antes',1,'ambito_id',a)) from public.guion_pasos where guion_id=g2)))<>'FECHA_CAMBIO' then raise exception 'QA_0039_PASOS';end if;
 perform public.guardar_guion(f,c,g,1,'[]');if exists(select 1 from public.guion_pasos where guion_id=g) then raise exception 'QA_0039_VACIO';end if;

 -- 5. Quitar: solo las propias, con sus tareas; repetirlo no falla.
 if pg_temp.error(format(b||'%L)','quitar_fecha_propia',madre))<>'FECHA_NO_DISPONIBLE' then raise exception 'QA_0039_QUITAR_CATALOGO';end if;
 perform public.quitar_fecha_propia(f2,c2,x);if not exists(select 1 from public.fechas_clave where id=x) then raise exception 'QA_0039_QUITAR_AJENA';end if;
 perform public.quitar_fecha_propia(f,c,x);perform public.quitar_fecha_propia(f,c,x);
 if exists(select 1 from public.fechas_clave where id=x) or exists(select 1 from public.guiones where id=g2) or exists(select 1 from public.guion_pasos where guion_id=g2) then raise exception 'QA_0039_QUITAR';end if;
 raise notice 'QA 0039: interruptor, fechas propias, tareas y aislamiento aprobados';
end $$;rollback;
