-- Solo QA aislada; rollback integral, cuentas @example.invalid, nombres ficticios.
begin;set local role service_role;
do $$declare ca uuid;cb uuid;cc uuid;f uuid;g uuid;ia uuid;ib uuid;sofia uuid;ajena uuid;salud uuid;ambajeno uuid;x uuid;r jsonb;i int;ok boolean;
 e jsonb;begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','Ana QA') returning id into ca;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','Francisco QA') returning id into cb;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','Caro QA') returning id into cc;
 f:=(public.crear_familia(ca,'QA examen','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 g:=(public.crear_familia(cc,'QA examen ajena','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 select id into ia from public.integrantes where familia_id=f and cuenta_id=ca;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,color,icono) values(f,cb,'otro','integrante','apoyo','persona-2','inicial') returning id into ib;
 insert into public.personas_a_cargo(familia_id,tipo,nombre,color,icono) values(f,'hija_hijo','Sofía','persona-3','inicial') returning id into sofia;
 insert into public.personas_a_cargo(familia_id,tipo,nombre,color,icono) values(g,'hija_hijo','Ajena','persona-3','inicial') returning id into ajena;
 select id into salud from public.ambitos where familia_id=f and nombre_base='Salud';
 select id into ambajeno from public.ambitos where familia_id=g and nombre_base='Salud';
 e:=jsonb_build_array(jsonb_build_object('tipo','tarea','persona_a_cargo_id',sofia,'ejecutor_id',ia,'ambito_id',salud,'plazo_fecha','2026-12-15','plazo_hora','16:00'));
 x:=public.guardar_frase_examen(f,ca,'diaria','crear','Tengo que llevar a la Sofi al dentista mañana a las 4',e);
 if (select escrita_el from public.examen_frases where id=x)<>(now() at time zone 'America/Santiago')::date or (select integrante_id from public.examen_frases where id=x)<>ia then raise exception 'QA_0024_GUARDAR';end if;
 -- Repetida (sin importar mayúsculas ni espacios), otra familia, persona/ámbito/ejecutor ajenos, nota con datos, propuesta a sí misma.
 begin perform public.guardar_frase_examen(f,cb,'voz','crear','  tengo que llevar a la sofi al dentista mañana a las 4 ',e);raise exception 'QA_0024_REPETIDA';exception when raise_exception then if sqlerrm<>'REPETIDA' then raise;end if;end;
 begin perform public.guardar_frase_examen(f,cc,'diaria','crear','Otra',e);raise exception 'QA_0024_AJENA';exception when raise_exception then if sqlerrm<>'NO_ES_INTEGRANTE' then raise;end if;end;
 begin perform public.guardar_frase_examen(f,ca,'diaria','crear','Persona ajena',jsonb_build_array(jsonb_build_object('tipo','tarea','persona_a_cargo_id',ajena)));raise exception 'QA_0024_PERSONA';exception when raise_exception then if sqlerrm<>'DATOS' then raise;end if;end;
 begin perform public.guardar_frase_examen(f,ca,'diaria','crear','Ámbito ajeno',jsonb_build_array(jsonb_build_object('tipo','tarea','ambito_id',ambajeno)));raise exception 'QA_0024_AMBITO';exception when raise_exception then if sqlerrm<>'DATOS' then raise;end if;end;
 begin perform public.guardar_frase_examen(f,ca,'diaria','nota','Nota con persona',jsonb_build_array(jsonb_build_object('tipo','nota','persona_a_cargo_id',sofia)));raise exception 'QA_0024_NOTA';exception when raise_exception then if sqlerrm<>'DATOS' then raise;end if;end;
 begin perform public.guardar_frase_examen(f,ca,'coordinacion','proponer','Propuesta a mí',jsonb_build_array(jsonb_build_object('tipo','propuesta','ejecutor_id',ia)));raise exception 'QA_0024_PROPUESTA';exception when raise_exception then if sqlerrm<>'DATOS' then raise;end if;end;
 begin perform public.guardar_frase_examen(f,ca,'diaria','crear','Fecha mala',jsonb_build_array(jsonb_build_object('tipo','tarea','plazo_fecha','2026-02-30')));raise exception 'QA_0024_FECHA';exception when raise_exception then if sqlerrm<>'DATOS' then raise;end if;end;
 begin perform public.guardar_frase_examen(f,ca,'diaria','crear','Id malo',jsonb_build_array(jsonb_build_object('tipo','tarea','persona_a_cargo_id','no-es-uuid')));raise exception 'QA_0024_UUID';exception when raise_exception then if sqlerrm<>'DATOS' then raise;end if;end;
 begin perform public.guardar_frase_examen(f,ca,'diaria','crear','Clave extra',jsonb_build_array(jsonb_build_object('tipo','tarea','titulo','x')));raise exception 'QA_0024_CLAVE';exception when raise_exception then if sqlerrm<>'DATOS' then raise;end if;end;
 begin perform public.guardar_frase_examen(f,ca,'dos casas','crear','Grupo malo',e);raise exception 'QA_0024_GRUPO';exception when raise_exception then if sqlerrm<>'DATOS' then raise;end if;end;
 -- Propuesta al otro adulto: válida.
 perform public.guardar_frase_examen(f,ca,'coordinacion','proponer','Francisco, ¿puedes comprar pan?',jsonb_build_array(jsonb_build_object('tipo','propuesta','ejecutor_id',ib)));
 -- Cupo: el grupo voz admite 15 y rechaza la 16.
 for i in 1..15 loop perform public.guardar_frase_examen(f,cb,'voz','nota','dictado '||i,jsonb_build_array(jsonb_build_object('tipo','nota')));end loop;
 begin perform public.guardar_frase_examen(f,cb,'voz','nota','dictado 16',jsonb_build_array(jsonb_build_object('tipo','nota')));raise exception 'QA_0024_CUPO';exception when raise_exception then if sqlerrm<>'GRUPO_COMPLETO' then raise;end if;end;
 -- Lectura: conteo de toda la familia, pero solo las frases propias.
 r:=public.leer_examen(f,ca);
 if r->'conteo'<>'{"diaria":1,"voz":15,"coordinacion":1}'::jsonb or jsonb_array_length(r->'propias')<>2 then raise exception 'QA_0024_LEER %',r;end if;
 if jsonb_array_length(public.leer_examen(f,cb)->'propias')<>15 then raise exception 'QA_0024_LEER_OTRA';end if;
 begin perform public.leer_examen(f,cc);raise exception 'QA_0024_LEER_AJENA';exception when raise_exception then if sqlerrm<>'NO_ES_INTEGRANTE' then raise;end if;end;
 -- Borrar: solo la propia.
 -- Pasos separados: Postgres no garantiza el orden de evaluación de un «or».
 ok:=public.borrar_frase_examen(f,cb,x);
 if ok or not exists(select 1 from public.examen_frases where id=x) then raise exception 'QA_0024_BORRAR_AJENA';end if;
 ok:=public.borrar_frase_examen(f,ca,x);
 if not ok or exists(select 1 from public.examen_frases where id=x) then raise exception 'QA_0024_BORRAR';end if;
 -- Retirada de la familia: ya no escribe, no lee y no recibe propuestas.
 update public.integrantes set estado='retirado' where id=ib;
 begin perform public.guardar_frase_examen(f,cb,'diaria','crear','Ya me fui',jsonb_build_array(jsonb_build_object('tipo','nota')));raise exception 'QA_0024_RETIRADA';exception when raise_exception then if sqlerrm<>'NO_ES_INTEGRANTE' then raise;end if;end;
 begin perform public.leer_examen(f,cb);raise exception 'QA_0024_RETIRADA_LEER';exception when raise_exception then if sqlerrm<>'NO_ES_INTEGRANTE' then raise;end if;end;
 begin perform public.guardar_frase_examen(f,ca,'coordinacion','proponer','Francisco, ¿puedes ir al banco?',jsonb_build_array(jsonb_build_object('tipo','propuesta','ejecutor_id',ib)));raise exception 'QA_0024_RETIRADA_PROPUESTA';exception when raise_exception then if sqlerrm<>'DATOS' then raise;end if;end;
 -- No crea tareas, propuestas ni actividad.
 if exists(select 1 from public.tareas where familia_id=f) or exists(select 1 from public.actividad where familia_id=f and tipo not in ('familia_creada')) then raise exception 'QA_0024_EFECTOS';end if;
 raise notice 'QA 0024: pertenencia, catálogo, coherencia, cupo, repetidas, lectura propia, borrado y retiro aprobados';
end $$;
rollback;
