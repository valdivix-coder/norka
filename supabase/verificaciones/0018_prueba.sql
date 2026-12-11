-- Solo PostgreSQL aislado. Nunca en el proyecto real. Cuentas @example.invalid y datos bancarios inventados; rollback integral.
begin;
set local role service_role;
do $$
declare ca uuid;cb uuid;cc uuid;f uuid;g uuid;a uuid;b uuid;c uuid;pagos_f uuid;hogar_f uuid;persona uuid;personag uuid;
 r uuid;r2 uuid;rg uuid;t uuid;t2 uuid;t3 uuid;tg uuid;fi uuid:=gen_random_uuid();fi2 uuid:=gen_random_uuid();fg uuid:=gen_random_uuid();
 p uuid:=gen_random_uuid();s jsonb;s2 jsonb;manana date:=(now() at time zone 'America/Santiago')::date+1;
begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA A') returning id into ca;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA B') returning id into cb;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA C') returning id into cc;
 f:=(public.crear_familia(ca,'QA pagos','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 g:=(public.crear_familia(cc,'QA ajena','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 select id into a from public.integrantes where familia_id=f and cuenta_id=ca;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,cuota_objetivo,color,icono)
  values(f,cb,'otro','integrante','apoyo',null,'persona-2','inicial') returning id into b;
 select id into c from public.integrantes where familia_id=g and cuenta_id=cc;
 select id into pagos_f from public.ambitos where familia_id=f and nombre='Pagos y finanzas';
 select id into hogar_f from public.ambitos where familia_id=f and nombre='Hogar';
 select id into persona from public.personas_a_cargo where familia_id=f and tipo='hogar';
 select id into personag from public.personas_a_cargo where familia_id=g and tipo='hogar';
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,titular_id) values(f,persona,pagos_f,'QA arriendo',a) returning id into r;
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,titular_id) values(f,persona,hogar_f,'QA sin ficha',a) returning id into r2;
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,titular_id)
  select g,personag,id,'QA ajena',c from public.ambitos where familia_id=g and nombre='Hogar' returning id into rg;
 insert into public.tareas(familia_id,responsabilidad_id,persona_a_cargo_id,ambito_id,titulo,plazo_fecha,ejecutor_id,por_revisar)
  values(f,r,persona,pagos_f,'QA pagar arriendo',manana,a,false) returning id into t;
 insert into public.tareas(familia_id,responsabilidad_id,persona_a_cargo_id,ambito_id,titulo,plazo_fecha,ejecutor_id,por_revisar)
  values(f,r2,persona,hogar_f,'QA sin ficha',manana,a,false) returning id into t2;
 insert into public.tareas(familia_id,responsabilidad_id,persona_a_cargo_id,ambito_id,titulo,plazo_fecha,ejecutor_id,por_revisar)
  values(f,r,persona,pagos_f,'QA pagar arriendo 2',manana,a,false) returning id into t3;
 insert into public.tareas(familia_id,titulo,ejecutor_id,por_revisar) values(g,'QA ajena',c,false) returning id into tg;

 -- RUT: módulo 11.
 if not public.rut_valido('11111111-1') or not public.rut_valido('12345678-5') or public.rut_valido('12345678-K')
  or public.rut_valido('12.345.678-5') or public.rut_valido(null) then raise exception 'QA_0018_RUT';end if;

 -- Crear: normaliza RUT, correo y número; reintento idéntico no duplica; otro contenido con el mismo id se rechaza.
 s:=public.guardar_ficha_pago(f,ca,fi,-1,jsonb_build_object('nombre',' QA Arriendo ','destinatario','QA Inmobiliaria','banco','Banco QA',
   'tipo_cuenta','corriente','numero_cuenta','00 1234-5678','rut','12.345.678-5','correo','QA@Example.Invalid','monto_habitual',450000,'enlace_portal','https://portal.example.invalid/pagar'));
 if s->'ficha'->>'nombre'<>'QA Arriendo' or s->'ficha'->>'rut'<>'12345678-5' or s->'ficha'->>'numero_cuenta'<>'001234-5678'
  or s->'ficha'->>'correo'<>'qa@example.invalid' or (s->'ficha'->>'monto_habitual')::int<>450000 or (s->'ficha'->>'revision')::int<>0
  or s->'responsabilidad'<>'null'::jsonb then raise exception 'QA_0018_CREAR %',s;end if;
 if public.guardar_ficha_pago(f,ca,fi,-1,jsonb_build_object('nombre','QA Arriendo','rut','12345678-5','monto_habitual',450000))->'ficha'<>s->'ficha'
  then raise exception 'QA_0018_REINTENTO';end if;
 if (select count(*) from public.fichas_de_pago where id=fi)<>1 or (select count(*) from public.actividad where objeto_id=fi)<>1
  or (select bool_or(en_actividad) from public.actividad where objeto_id=fi) then raise exception 'QA_0018_DUPLICADO';end if;
 begin perform public.guardar_ficha_pago(f,ca,fi,-1,'{"nombre":"QA otra"}');raise exception 'QA_0018_ID';exception when raise_exception then if sqlerrm<>'ID_EN_USO' then raise;end if;end;

 -- Datos inválidos: nada se guarda.
 begin perform public.guardar_ficha_pago(f,ca,gen_random_uuid(),-1,'{"nombre":"QA","rut":"12345678-K"}');raise exception 'QA_0018_RUT_INVALIDO';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 begin perform public.guardar_ficha_pago(f,ca,gen_random_uuid(),-1,'{"nombre":"QA","enlace_portal":"http://portal.example.invalid"}');raise exception 'QA_0018_HTTP';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 begin perform public.guardar_ficha_pago(f,ca,gen_random_uuid(),-1,'{"nombre":"QA","enlace_portal":"https://u:clave@portal.example.invalid"}');raise exception 'QA_0018_CREDENCIAL';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 begin perform public.guardar_ficha_pago(f,ca,gen_random_uuid(),-1,'{"nombre":"QA","monto_habitual":12.5}');raise exception 'QA_0018_DECIMAL';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 begin perform public.guardar_ficha_pago(f,ca,gen_random_uuid(),-1,'{"nombre":"QA","monto_habitual":"1000"}');raise exception 'QA_0018_MONTO_TEXTO';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 begin perform public.guardar_ficha_pago(f,ca,gen_random_uuid(),-1,'{"nombre":"QA","clave":"1234"}');raise exception 'QA_0018_CAMPO';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 begin perform public.guardar_ficha_pago(f,ca,gen_random_uuid(),-1,'{"nombre":"  "}');raise exception 'QA_0018_NOMBRE';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 begin perform public.guardar_ficha_pago(f,ca,gen_random_uuid(),-1,'{"nombre":"QA","tipo_cuenta":"tarjeta"}');raise exception 'QA_0018_TIPO';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 if (select count(*) from public.fichas_de_pago where familia_id=f)<>1 then raise exception 'QA_0018_EFECTO_PARCIAL';end if;

 -- Editar con revisión; una revisión vieja no pisa. Borrar un dato es dejarlo vacío.
 s:=public.guardar_ficha_pago(f,cb,fi,0,'{"monto_habitual":460000,"correo":""}');
 if (s->'ficha'->>'revision')::int<>1 or (s->'ficha'->>'monto_habitual')::int<>460000 or s->'ficha'->'correo'<>'null'::jsonb
  or s->'ficha'->>'banco'<>'Banco QA' then raise exception 'QA_0018_EDITAR %',s;end if;
 begin perform public.guardar_ficha_pago(f,ca,fi,0,'{"monto_habitual":1}');raise exception 'QA_0018_REVISION';exception when raise_exception then if sqlerrm<>'CONFLICTO_REVISION' then raise;end if;end;

 -- Aislamiento: otra familia no lee ni usa la ficha.
 begin perform public.guardar_ficha_pago(f,cc,fi,1,'{"nombre":"QA fuga"}');raise exception 'QA_0018_FUGA';exception when raise_exception then if sqlerrm<>'FUERA_DE_FAMILIA' then raise;end if;end;
 begin perform public.vincular_ficha_pago(g,cc,rg,0,fi);raise exception 'QA_0018_FICHA_AJENA';exception when raise_exception then if sqlerrm<>'FICHA_INVALIDA' then raise;end if;end;
 begin perform public.vincular_ficha_pago(f,ca,rg,0,fi);raise exception 'QA_0018_RESP_AJENA';exception when raise_exception then if sqlerrm<>'REGISTRO_AUSENTE' then raise;end if;end;

 -- Vincular: con revisión; repetir el mismo vínculo no cambia nada.
 s:=public.vincular_ficha_pago(f,ca,r,0,fi);
 if (s->>'ficha_de_pago_id')::uuid<>fi or (s->>'revision')::int<>1 then raise exception 'QA_0018_VINCULAR %',s;end if;
 if public.vincular_ficha_pago(f,ca,r,0,fi)<>s then raise exception 'QA_0018_VINCULAR_REPETIDO';end if;
 -- Crear y vincular en un paso; repetirlo entero tampoco duplica.
 s:=public.guardar_ficha_pago(f,ca,fi2,-1,'{"nombre":"QA Luz"}',r2,0);
 if (s->'responsabilidad'->>'ficha_de_pago_id')::uuid<>fi2 then raise exception 'QA_0018_CREAR_VINCULAR %',s;end if;
 if public.guardar_ficha_pago(f,ca,fi2,-1,'{"nombre":"QA Luz"}',r2,0)<>s then raise exception 'QA_0018_CREAR_VINCULAR_REPETIDO';end if;
 -- Desvincular conserva la ficha.
 s:=public.vincular_ficha_pago(f,ca,r2,1,null);
 if s->'ficha_de_pago_id'<>'null'::jsonb or not exists(select 1 from public.fichas_de_pago where id=fi2) then raise exception 'QA_0018_DESVINCULAR';end if;

 -- Registrar un pago: pago y cierre de la tarea en un solo paso, con quién pagó.
 s:=public.registrar_pago(f,ca,p,t,0,460000,b);
 if s->>'estado'<>'hecha' or (s->>'revision')::int<>1 or (s->>'cerrada_por')::uuid<>a or (s->'pago'->>'monto')::int<>460000
  or (s->'pago'->>'pagado_por')::uuid<>b or (s->'pago'->>'marcado_por')::uuid<>a or (s->'pago'->>'ficha_de_pago_id')::uuid<>fi
  or (s->'pago'->>'ambito_id')::uuid<>pagos_f or s->'pago'->>'metodo'<>'manual' then raise exception 'QA_0018_PAGO %',s;end if;
 -- Reintento del mismo intento: mismo resultado, sin duplicados.
 if public.registrar_pago(f,ca,p,t,0,460000,b)<>s then raise exception 'QA_0018_PAGO_REINTENTO';end if;
 if (select count(*) from public.pagos where tarea_id=t)<>1 then raise exception 'QA_0018_PAGO_DUPLICADO';end if;
 if (select count(*) from public.actividad where familia_id=f and tipo='pago_registrado' and objeto_id=p and en_actividad)<>1
  or exists(select 1 from public.actividad where familia_id=f and objeto_id=t and tipo='tarea_hecha') then raise exception 'QA_0018_ACTIVIDAD';end if;
 begin perform public.registrar_pago(f,ca,p,t,0,1,b);raise exception 'QA_0018_PAGO_ID';exception when raise_exception then if sqlerrm<>'ID_EN_USO' then raise;end if;end;
 begin perform public.registrar_pago(f,ca,gen_random_uuid(),t,1,460000,a);raise exception 'QA_0018_DOS_PAGOS';exception when raise_exception then if sqlerrm<>'TAREA_CERRADA' then raise;end if;end;
 begin perform public.registrar_pago(f,ca,gen_random_uuid(),t3,5,460000,a);raise exception 'QA_0018_PAGO_REVISION';exception when raise_exception then if sqlerrm<>'CONFLICTO_REVISION' then raise;end if;end;
 begin perform public.registrar_pago(f,ca,gen_random_uuid(),t2,0,1000,a);raise exception 'QA_0018_SIN_FICHA';exception when raise_exception then if sqlerrm<>'SIN_FICHA' then raise;end if;end;
 begin perform public.registrar_pago(f,ca,gen_random_uuid(),t3,0,1000,c);raise exception 'QA_0018_PAGADOR_AJENO';exception when raise_exception then if sqlerrm<>'PAGADOR_INVALIDO' then raise;end if;end;
 begin perform public.registrar_pago(f,ca,gen_random_uuid(),t3,0,0,a);raise exception 'QA_0018_MONTO_CERO';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 begin perform public.registrar_pago(f,cc,gen_random_uuid(),t3,0,1000,a);raise exception 'QA_0018_PAGO_FUGA';exception when raise_exception then if sqlerrm<>'FUERA_DE_FAMILIA' then raise;end if;end;
 begin perform public.registrar_pago(f,ca,gen_random_uuid(),tg,0,1000,a);raise exception 'QA_0018_TAREA_AJENA';exception when raise_exception then if sqlerrm<>'TAREA_NO_ENCONTRADA' then raise;end if;end;
 if (select estado from public.tareas where id=t3)<>'pendiente' or (select revision from public.tareas where id=t3)<>0
  or exists(select 1 from public.pagos where tarea_id=t3) then raise exception 'QA_0018_EFECTO_PARCIAL_PAGO';end if;

 -- Los pagos no se editan ni se borran.
 begin update public.pagos set monto=1 where id=p;raise exception 'QA_0018_PAGO_EDITABLE';exception when insufficient_privilege then null;end;
 begin delete from public.pagos where id=p;raise exception 'QA_0018_PAGO_BORRABLE';exception when insufficient_privilege then null;end;
 -- La FK nueva: una responsabilidad no apunta a una ficha de otra familia.
 begin update public.responsabilidades set ficha_de_pago_id=fi where id=rg;raise exception 'QA_0018_FK';exception when foreign_key_violation then null;end;
 raise notice 'QA 0018: RUT, normalización, idempotencia, revisión, vínculo, pago atómico, aislamiento e inmutabilidad aprobados';
end $$;
rollback;
