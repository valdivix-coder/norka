-- Solo QA aislada; rollback integral, cuentas @example.invalid, nombres ficticios.
begin;set local role service_role;
do $$declare ca uuid;cb uuid;f uuid;ia uuid;ib uuid;sofia uuid;hogar uuid;crianza uuid;s jsonb;t1 uuid;t2 uuid;r1 uuid;n integer;
 k1 uuid:=gen_random_uuid();k2 uuid:=gen_random_uuid();k3 uuid:=gen_random_uuid();k4 uuid:=gen_random_uuid();hoy date:=(now() at time zone 'America/Santiago')::date;
 plan_tarea jsonb;begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA Ana') returning id into ca;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA Beto') returning id into cb;
 f:=(public.crear_familia(ca,'QA V8.1','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 select id into ia from public.integrantes where familia_id=f and cuenta_id=ca;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,color,icono) values(f,cb,'otro','integrante','apoyo','persona-2','inicial') returning id into ib;
 insert into public.personas_a_cargo(familia_id,tipo,nombre,color,icono) values(f,'hija_hijo','Sofía QA','persona-3','inicial') returning id into sofia;
 select id into hogar from public.ambitos where familia_id=f and nombre_base='Hogar';select id into crianza from public.ambitos where familia_id=f and nombre_base='Crianza diaria';
 -- 1. «tengo que…»: la tarea queda a nombre de quien capturó; la persona a cargo es otro dato.
 perform public.guardar_captura(f,ca,k1,'QA tengo que llevar a Sofía a la plaza mañana','texto');
 plan_tarea:=jsonb_build_object('tipo','tarea','titulo','QA llevar a Sofía a la plaza','persona_a_cargo_id',sofia,'ambito_id',crianza,'plazo_fecha',hoy+1,'plazo_hora',null,'recurrencia',null,'dirigida_a_id',null,'por_revisar',false);
 -- Rechazos: a otra persona integrante, en una propuesta, u hora mal formada.
 begin perform public.aplicar_comprension_local(f,ca,k1,jsonb_build_array(plan_tarea||jsonb_build_object('ejecutor_id',ib)));raise exception 'QA_0023_OTRA_PERSONA';exception when raise_exception then if sqlerrm<>'PLAN_INVALIDO' then raise;end if;end;
 begin perform public.aplicar_comprension_local(f,ca,k1,jsonb_build_array(plan_tarea||jsonb_build_object('tipo','propuesta','dirigida_a_id',ib,'ejecutor_id',ia)));raise exception 'QA_0023_PROPUESTA';exception when raise_exception then if sqlerrm<>'PLAN_INVALIDO' then raise;end if;end;
 begin perform public.aplicar_comprension_local(f,ca,k1,jsonb_build_array(plan_tarea||jsonb_build_object('plazo_hora','25:00')));raise exception 'QA_0023_HORA';exception when raise_exception then if sqlerrm<>'PLAN_INVALIDO' then raise;end if;end;
 s:=public.aplicar_comprension_local(f,ca,k1,jsonb_build_array(plan_tarea||jsonb_build_object('ejecutor_id',ia),plan_tarea||jsonb_build_object('titulo','QA sin asignar','ejecutor_id',null)));
 t1:=(s->'objetos'->0->>'tarea_id')::uuid;t2:=(s->'objetos'->1->>'tarea_id')::uuid;
 if (select ejecutor_id from public.tareas where id=t1)<>ia or (select persona_a_cargo_id from public.tareas where id=t1)<>sofia or (select ejecutor_id from public.tareas where id=t2) is not null then raise exception 'QA_0023_EJECUTOR';end if;
 -- 2. Editar y deshacer lo entendido siguen disponibles para el autor aunque la tarea quede a su nombre.
 s:=public.gestionar_resultados_interpretados(f,ca,k1,jsonb_build_array(jsonb_build_object('id',t1,'tipo','tarea','revision',0,'titulo','QA llevar a Sofía a la plaza grande')),false);
 if (select titulo from public.tareas where id=t1)<>'QA llevar a Sofía a la plaza grande' then raise exception 'QA_0023_EDITAR';end if;
 -- Si otra persona ya la tomó, no se deshace desde «Entendí».
 reset role;update public.tareas set ejecutor_id=ib where id=t2;set local role service_role;
 begin perform public.gestionar_resultados_interpretados(f,ca,k1,jsonb_build_array(jsonb_build_object('id',t1,'tipo','tarea','revision',1),jsonb_build_object('id',t2,'tipo','tarea','revision',0)),true);raise exception 'QA_0023_DESHACER_AJENA';exception when raise_exception then if sqlerrm<>'CONFLICTO_REVISION' then raise;end if;end;
 reset role;update public.tareas set ejecutor_id=null where id=t2;set local role service_role;
 s:=public.gestionar_resultados_interpretados(f,ca,k1,jsonb_build_array(jsonb_build_object('id',t1,'tipo','tarea','revision',1),jsonb_build_object('id',t2,'tipo','tarea','revision',0)),true);
 if (select count(*) from public.tareas where captura_id=k1 and estado='descartada')<>3 then raise exception 'QA_0023_DESHACER';end if;
 -- 3. «Todos los días a las cinco yo…»: responsabilidad con titular autor y hora; sus tareas nacen con esa hora y a su nombre.
 perform public.guardar_captura(f,ca,k2,'QA todos los días a las cinco yo baño a Sofía','texto');
 s:=public.aplicar_comprension_local(f,ca,k2,jsonb_build_array(jsonb_build_object('tipo','responsabilidad','titulo','QA bañar a Sofía','persona_a_cargo_id',sofia,'ambito_id',crianza,
   'plazo_fecha',null,'plazo_hora','17:00','recurrencia','{"tipo":"diaria","cada":1,"dias":[]}'::jsonb,'dirigida_a_id',null,'ejecutor_id',ia,'por_revisar',false)));
 r1:=(s->'objetos'->0->>'responsabilidad_id')::uuid;
 if (select titular_id from public.responsabilidades where id=r1)<>ia or (select hora from public.responsabilidades where id=r1)<>'17:00'::time then raise exception 'QA_0023_RESPONSABILIDAD';end if;
 s:=public.generar_tareas_recurrentes(hoy,f);
 select count(*) into n from public.tareas where responsabilidad_id=r1;
 if n<13 or exists(select 1 from public.tareas where responsabilidad_id=r1 and (plazo_hora<>'17:00'::time or ejecutor_id<>ia or plazo_fecha is null)) then raise exception 'QA_0023_GENERADAS % %',n,s;end if;
 -- Sin hora, la responsabilidad y sus tareas siguen sin hora (comportamiento anterior intacto).
 perform public.guardar_captura(f,ca,k3,'QA los lunes regar','texto');
 s:=public.aplicar_comprension_local(f,ca,k3,jsonb_build_array(jsonb_build_object('tipo','responsabilidad','titulo','QA regar','persona_a_cargo_id',sofia,'ambito_id',hogar,
   'recurrencia','{"tipo":"diaria","cada":1,"dias":[]}'::jsonb,'por_revisar',false)));
 r1:=(s->'objetos'->0->>'responsabilidad_id')::uuid;
 perform public.generar_tareas_recurrentes(hoy,f);
 if (select titular_id from public.responsabilidades where id=r1) is not null or exists(select 1 from public.tareas where responsabilidad_id=r1 and (plazo_hora is not null or ejecutor_id is not null)) then raise exception 'QA_0023_SIN_HORA';end if;
 -- 4. Una tarea que se repite y queda completa en un toque: quien la hacía pasa a ser titular.
 perform public.guardar_captura(f,ca,k4,'QA todos los domingos tengo que ordenar mochilas','texto');
 s:=public.aplicar_comprension_local(f,ca,k4,jsonb_build_array(jsonb_build_object('tipo','tarea','titulo','QA ordenar mochilas','ejecutor_id',ia,'por_revisar',true)));
 t1:=(s->'objetos'->0->>'tarea_id')::uuid;
 s:=public.ajustar_resultado(f,ca,'tarea',t1,0,jsonb_build_object('persona_a_cargo_id',sofia,'ambito_id',crianza,'recurrencia','{"tipo":"semanal","cada":1,"dias":["domingo"]}'::jsonb),null);
 if s->>'tipo'<>'responsabilidad' or (select titular_id from public.responsabilidades where id=(s->>'id')::uuid)<>ia then raise exception 'QA_0023_CONVERTIR %',s;end if;
 -- Ajustar sigue sin permitir asignar.
 begin perform public.ajustar_resultado(f,ca,'responsabilidad',(s->>'id')::uuid,0,jsonb_build_object('titular_id',ib),null);raise exception 'QA_0023_ASIGNAR';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 raise notice 'QA 0023: quien habla como ejecutor o titular, nunca otra persona; hora de lo que se repite; editar, deshacer y convertir aprobados';
end $$;
rollback;
