-- Solo datos inventados; todo termina en rollback.
begin;set local role service_role;
do $$declare ca uuid;cb uuid;f uuid;ia uuid;ib uuid;hogar uuid;pagos uuid;libre uuid;t uuid;t2 uuid;r1 uuid;r2 uuid;r3 uuid;futuro uuid;b jsonb;n integer;
 hoy date:=(now() at time zone 'America/Santiago')::date;ayer date:=hoy-1;begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA A') returning id into ca;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA B') returning id into cb;
 f:=(public.crear_familia(ca,'QA 0032','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 select id into ia from public.integrantes where familia_id=f;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,color,icono) values(f,cb,'otro','integrante','apoyo','persona-2','inicial') returning id into ib;
 select id into hogar from public.personas_a_cargo where familia_id=f and tipo='hogar';
 select id into pagos from public.ambitos where familia_id=f and nombre='Pagos y finanzas';
 select id into libre from public.ambitos where familia_id=f and not exige_plazo order by orden limit 1;
 -- Pago de ayer: avisó 3 días antes y el mismo día. Otra tarea de ayer. Una de mañana, cuyo aviso no llega todavía.
 insert into public.tareas(familia_id,persona_a_cargo_id,ambito_id,titulo,ejecutor_id,plazo_fecha,por_revisar) values(f,hogar,pagos,'QA pago',ia,ayer,false) returning id into t;
 insert into public.tareas(familia_id,persona_a_cargo_id,ambito_id,titulo,ejecutor_id,plazo_fecha,por_revisar) values(f,hogar,libre,'QA otra',ia,ayer,false) returning id into t2;
 insert into public.recordatorios(familia_id,tarea_id,destinatario_id,regla,enviar_en,estado,enviado_en) values(f,t,ia,'pagos_3_dias',(ayer-3+time '09:00') at time zone 'America/Santiago','enviado',now()) returning id into r1;
 insert into public.recordatorios(familia_id,tarea_id,destinatario_id,regla,enviar_en) values(f,t,ia,'pagos_dia',(ayer+time '09:00') at time zone 'America/Santiago') returning id into r2;
 insert into public.recordatorios(familia_id,tarea_id,destinatario_id,regla,enviar_en) values(f,t2,ia,'dia_plazo',(ayer+time '08:00') at time zone 'America/Santiago') returning id into r3;
 insert into public.recordatorios(familia_id,tarea_id,destinatario_id,regla,enviar_en) values(f,t2,ia,'dia_plazo',(hoy+1+time '08:00') at time zone 'America/Santiago') returning id into futuro;

 b:=public.leer_avisos(f,ca);
 if (b->>'sin_leer')::int<>2 or jsonb_array_length(b->'avisos')<>2 or (b->'avisos'->0->>'id')::uuid<>r2 or b->'avisos'->0->>'tipo'<>'recordatorio'
  or b->'avisos'->0->'tarea'->>'titulo'<>'QA pago' or (b->'avisos'->0->'tarea'->>'plazo_fecha')::date<>ayer or (b->'avisos'->1->>'id')::uuid<>r3 then raise exception 'QA_0032_LISTA %',b;end if;
 -- Es solo mío: nadie más lo ve ni lo marca, y el que no ha llegado tampoco se marca.
 if jsonb_array_length(public.leer_avisos(f,cb)->'avisos')<>0 then raise exception 'QA_0032_AJENO';end if;
 begin perform public.marcar_avisos(f,cb,'archivar',array[r2]);raise exception 'QA_0032_MARCAR_AJENO';exception when raise_exception then if sqlerrm<>'AVISO_NO_ENCONTRADO' then raise;end if;end;
 begin perform public.marcar_avisos(f,ca,'leer',array[futuro]);raise exception 'QA_0032_FUTURO';exception when raise_exception then if sqlerrm<>'AVISO_NO_ENCONTRADO' then raise;end if;end;
 -- Leer, archivar (sin que reaparezca el anterior de la misma tarea) y recuperar.
 n:=public.marcar_avisos(f,ca,'leer',array[r3]);if n<>1 or (public.leer_avisos(f,ca)->>'sin_leer')::int<>1 then raise exception 'QA_0032_LEER';end if;
 if public.marcar_avisos(f,ca,'archivar',array[r2])<>1 then raise exception 'QA_0032_ARCHIVAR';end if;
 b:=public.leer_avisos(f,ca);if jsonb_array_length(b->'avisos')<>1 or (b->>'sin_leer')::int<>0 then raise exception 'QA_0032_REAPARECE';end if;
 n:=public.marcar_avisos(f,ca,'recuperar',array[r2]);if n<>1 or jsonb_array_length(public.leer_avisos(f,ca)->'avisos')<>2 then raise exception 'QA_0032_RECUPERAR';end if;
 update public.recordatorios set leido_en=null where id in (r2,r3);
 perform public.marcar_avisos(f,ca,'leer');
 if (public.leer_avisos(f,ca)->>'sin_leer')::int<>0 or (select leido_en from public.recordatorios where id=futuro) is not null then raise exception 'QA_0032_LEER_TODO';end if;
 -- «Apagado» no lo muestra; «Solo en la app», sí.
 perform public.guardar_ajustes_avisos(f,ca,'{"recordatorios":"apagado"}');if jsonb_array_length(public.leer_avisos(f,ca)->'avisos')<>0 then raise exception 'QA_0032_APAGADO';end if;
 perform public.guardar_ajustes_avisos(f,ca,'{"recordatorios":"solo_app"}');if jsonb_array_length(public.leer_avisos(f,ca)->'avisos')<>2 then raise exception 'QA_0032_SOLO_APP';end if;
 -- Desaparece al cerrarla, al cambiar su plazo o al pasar a otra persona.
 update public.tareas set plazo_fecha=hoy+9 where id=t;if jsonb_array_length(public.leer_avisos(f,ca)->'avisos')<>1 then raise exception 'QA_0032_PLAZO';end if;
 update public.tareas set ejecutor_id=ib where id=t2;if jsonb_array_length(public.leer_avisos(f,ca)->'avisos')<>0 or jsonb_array_length(public.leer_avisos(f,cb)->'avisos')<>0 then raise exception 'QA_0032_TRASPASO';end if;
 update public.tareas set ejecutor_id=ia where id=t2;update public.recordatorios set enviar_en=enviar_en where id=r3;
 update public.tareas set estado='descartada' where id=t2;if jsonb_array_length(public.leer_avisos(f,ca)->'avisos')<>0 then raise exception 'QA_0032_CERRADA';end if;
 -- Los avisos de siempre siguen igual.
 insert into public.avisos(familia_id,para_id,de_id,tipo,objeto_tipo,objeto_id) values(f,ia,ib,'pedir_telefono','integrante',ib) returning id into t;
 b:=public.leer_avisos(f,ca);if jsonb_array_length(b->'avisos')<>1 or b->'avisos'->0->'tarea'<>'null'::jsonb or public.marcar_avisos(f,ca,'archivar',array[t])<>1 then raise exception 'QA_0032_AVISOS';end if;
 raise notice 'QA 0032: lista, uno por tarea, privacidad, leer, archivar, recuperar, preferencias y cambios aprobados';
end $$;
rollback;
