-- Solo datos inventados; todo termina en rollback.
begin;set local role service_role;
do $$declare ca uuid;cb uuid;cc uuid;cx uuid;f uuid;g uuid;ia uuid;ib uuid;ic uuid;hogar uuid;amb uuid;t uuid;r uuid;q uuid;q2 uuid;cap uuid;
 s jsonb;b jsonb;a uuid;n integer;v text;hoy date:=(now() at time zone 'America/Santiago')::date;begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA A') returning id into ca;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA B') returning id into cb;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA C') returning id into cc;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA ajena') returning id into cx;
 f:=(public.crear_familia(ca,'QA 0026','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 g:=(public.crear_familia(cx,'QA 0026 ajena','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 select id into ia from public.integrantes where familia_id=f;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,color,icono) values(f,cb,'otro','integrante','apoyo','persona-2','inicial') returning id into ib;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,color,icono) values(f,cc,'otro','integrante','apoyo','persona-3','inicial') returning id into ic;
 select id into hogar from public.personas_a_cargo where familia_id=f and tipo='hogar';
 select id into amb from public.ambitos where familia_id=f and not exige_plazo order by orden limit 1;

 -- 1. Tarea: el aviso nace con la propuesta y solo lo ve quien la recibe.
 insert into public.tareas(familia_id,persona_a_cargo_id,ambito_id,titulo,ejecutor_id,plazo_fecha,por_revisar) values(f,hogar,amb,'QA uno',ia,hoy+2,false) returning id into t;
 q:=gen_random_uuid();perform public.proponer_objeto(f,ca,'tarea',t,0,ib,q);perform public.proponer_objeto(f,ca,'tarea',t,0,ib,q);
 b:=public.leer_avisos(f,cb);
 if (b->>'sin_leer')::int<>1 or jsonb_array_length(b->'avisos')<>1 or b->'avisos'->0->'propuesta'->>'titulo'<>'QA uno' or b->'avisos'->0->>'tipo'<>'propuesta' then raise exception 'QA_0026_AVISO';end if;
 if jsonb_array_length(public.leer_avisos(f,ca)->'avisos')<>0 or jsonb_array_length(public.leer_avisos(f,cc)->'avisos')<>0 then raise exception 'QA_0026_AVISO_DE_OTRO';end if;
 a:=(b->'avisos'->0->>'id')::uuid;

 -- 2. Solo responde quien la recibió: ni quien la envió, ni otra persona de la familia, ni otra familia.
 begin perform public.responder_propuesta(f,ca,q,0,'aceptada');raise exception 'QA_0026_AUTOR';exception when raise_exception then if sqlerrm<>'PROPUESTA_NO_ENCONTRADA' then raise;end if;end;
 begin perform public.responder_propuesta(f,cc,q,0,'declinada');raise exception 'QA_0026_TERCERO';exception when raise_exception then if sqlerrm<>'PROPUESTA_NO_ENCONTRADA' then raise;end if;end;
 begin perform public.responder_propuesta(f,cx,q,0,'aceptada');raise exception 'QA_0026_AJENA';exception when raise_exception then if sqlerrm<>'FUERA_DE_FAMILIA' then raise;end if;end;
 begin perform public.responder_propuesta(g,cx,q,0,'aceptada');raise exception 'QA_0026_CRUCE';exception when raise_exception then if sqlerrm<>'PROPUESTA_NO_ENCONTRADA' then raise;end if;end;
 begin perform public.leer_avisos(f,cx);raise exception 'QA_0026_LEER_AJENA';exception when raise_exception then if sqlerrm<>'FUERA_DE_FAMILIA' then raise;end if;end;
 begin perform public.marcar_avisos(f,ca,'archivar',array[a]);raise exception 'QA_0026_MARCAR_AJENO';exception when raise_exception then if sqlerrm<>'AVISO_NO_ENCONTRADO' then raise;end if;end;
 -- 3. Datos inválidos: nada de motivo al declinar; ajustar exige fecha o nota.
 foreach v in array array['declinada','aceptada'] loop
  begin perform public.responder_propuesta(f,cb,q,0,v,null,'motivo');raise exception 'QA_0026_MOTIVO';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 end loop;
 begin perform public.responder_propuesta(f,cb,q,0,'ajustada',null,'  ');raise exception 'QA_0026_VACIO';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 begin perform public.responder_propuesta(f,cb,q,0,'enviada');raise exception 'QA_0026_ESTADO';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 begin perform public.responder_propuesta(f,cb,q,5,'aceptada');raise exception 'QA_0026_REVISION';exception when raise_exception then if sqlerrm<>'CONFLICTO_REVISION' then raise;end if;end;
 if (select ejecutor_id from public.tareas where id=t)<>ia or (select estado from public.propuestas where id=q)<>'enviada' then raise exception 'QA_0026_EFECTO_PARCIAL';end if;

 -- 4. Aceptar, y repetir el mismo envío sin duplicar.
 s:=public.responder_propuesta(f,cb,q,0,'aceptada');
 if s->>'estado'<>'aceptada' or (s->>'revision')::int<>1 or public.responder_propuesta(f,cb,q,0,'aceptada')<>s then raise exception 'QA_0026_ACEPTAR';end if;
 if not exists(select 1 from public.tareas where id=t and ejecutor_id=ib and revision=1 and plazo_fecha=hoy+2) then raise exception 'QA_0026_EJECUTOR';end if;
 begin perform public.responder_propuesta(f,cb,q,1,'declinada');raise exception 'QA_0026_CAMBIO';exception when raise_exception then if sqlerrm<>'YA_RESPONDIDA' then raise;end if;end;
 if (public.leer_avisos(f,cb)->>'sin_leer')::int<>0 then raise exception 'QA_0026_LEIDO';end if;
 b:=public.leer_avisos(f,ca);
 if jsonb_array_length(b->'avisos')<>1 or b->'avisos'->0->>'tipo'<>'respuesta' or b->'avisos'->0->'propuesta'->>'estado'<>'aceptada' or (b->'avisos'->0->>'de_id')::uuid<>ib then raise exception 'QA_0026_RESPUESTA';end if;
 if (select count(*) from public.actividad where objeto_id=q and tipo='propuesta_aceptada' and en_actividad and actor_id=ib)<>1 then raise exception 'QA_0026_ACTIVIDAD';end if;

 -- 5. Declinar: no cambia nada y no aparece en Actividad.
 insert into public.tareas(familia_id,persona_a_cargo_id,ambito_id,titulo,ejecutor_id,por_revisar) values(f,hogar,amb,'QA dos',ia,false) returning id into t;
 q:=gen_random_uuid();perform public.proponer_objeto(f,ca,'tarea',t,0,ib,q);perform public.responder_propuesta(f,cb,q,0,'declinada');
 if not exists(select 1 from public.tareas where id=t and ejecutor_id=ia and revision=0) or exists(select 1 from public.actividad where objeto_id=q and tipo<>'propuesta_enviada' and en_actividad) then raise exception 'QA_0026_DECLINAR';end if;

 -- 6. Ajustar con otra fecha. Desde 0033 no se admite una nota, y lo declinado no se repite: se usa otra tarea.
 insert into public.tareas(familia_id,persona_a_cargo_id,ambito_id,titulo,ejecutor_id,por_revisar) values(f,hogar,amb,'QA dos bis',ia,false) returning id into t;
 q:=gen_random_uuid();perform public.proponer_objeto(f,ca,'tarea',t,0,ib,q);
 begin perform public.responder_propuesta(f,cb,q,0,'ajustada',hoy+5,' QA nota ');raise exception 'QA_0026_NOTA';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 perform public.responder_propuesta(f,cb,q,0,'ajustada',hoy+5);
 if not exists(select 1 from public.tareas where id=t and ejecutor_id=ib and plazo_fecha=hoy+5 and revision=1) or not exists(select 1 from public.propuestas where id=q and respuesta_fecha=hoy+5 and respuesta_nota is null) then raise exception 'QA_0026_AJUSTAR';end if;

 -- 7. Dos personas reciben lo mismo: la segunda no se lo quita a la primera, pero puede declinar.
 insert into public.tareas(familia_id,persona_a_cargo_id,ambito_id,titulo,ejecutor_id,por_revisar) values(f,hogar,amb,'QA tres',ia,false) returning id into t;
 q:=gen_random_uuid();q2:=gen_random_uuid();perform public.proponer_objeto(f,ca,'tarea',t,0,ib,q);perform public.proponer_objeto(f,ca,'tarea',t,0,ic,q2);
 perform public.responder_propuesta(f,cb,q,0,'aceptada');
 begin perform public.responder_propuesta(f,cc,q2,0,'aceptada');raise exception 'QA_0026_QUITAR';exception when raise_exception then if sqlerrm<>'OBJETO_TOMADO' then raise;end if;end;
 perform public.responder_propuesta(f,cc,q2,0,'declinada');
 if (select ejecutor_id from public.tareas where id=t)<>ib then raise exception 'QA_0026_TOMADA';end if;

 -- 8. Una tarea ya hecha no se acepta.
 insert into public.tareas(familia_id,persona_a_cargo_id,ambito_id,titulo,ejecutor_id,por_revisar) values(f,hogar,amb,'QA cuatro',ia,false) returning id into t;
 q:=gen_random_uuid();perform public.proponer_objeto(f,ca,'tarea',t,0,ib,q);perform public.cambiar_tarea(f,ca,t,0,'hecha');
 begin perform public.responder_propuesta(f,cb,q,0,'aceptada');raise exception 'QA_0026_CERRADA';exception when raise_exception then if sqlerrm<>'OBJETO_NO_DISPONIBLE' then raise;end if;end;

 -- 9. Responsabilidad: pasan la titularidad y las repeticiones de hoy en adelante; lo atrasado queda.
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,titular_id,recurrencia,creado_en) values(f,hogar,amb,'QA cinco',ia,'{"tipo":"diaria","cada":1,"dias":[],"dia_mes":null}',now()-interval '5 days') returning id into r;
 perform public.generar_tareas_recurrentes(hoy-2,f);perform public.generar_tareas_recurrentes(hoy,f);
 if (select count(*) from public.tareas where responsabilidad_id=r)<10 then raise exception 'QA_0026_PREPARACION';end if;
 q:=gen_random_uuid();perform public.proponer_objeto(f,ca,'responsabilidad',r,0,ib,q);
 begin perform public.responder_propuesta(f,cb,q,0,'ajustada',hoy+1);raise exception 'QA_0026_FECHA_RESP';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 perform public.responder_propuesta(f,cb,q,0,'ajustada',null,' Me sirve tener los datos ');
 if (select titular_id from public.responsabilidades where id=r)<>ib or exists(select 1 from public.tareas where responsabilidad_id=r and plazo_fecha>=hoy and ejecutor_id<>ib)
  or not exists(select 1 from public.tareas where responsabilidad_id=r and plazo_fecha<hoy) or exists(select 1 from public.tareas where responsabilidad_id=r and plazo_fecha<hoy and ejecutor_id<>ia) then raise exception 'QA_0026_TITULAR';end if;

 -- 10. Lo dictado para otra persona nace en pausa y empieza al aceptarlo.
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,recurrencia,estado) values(f,hogar,amb,'QA seis','{"tipo":"diaria","cada":1,"dias":[],"dia_mes":null}','pausada') returning id into r;
 insert into public.propuestas(familia_id,de_id,para_id,tipo,responsabilidad_id) values(f,ia,ib,'nueva_responsabilidad',r) returning id into q;
 perform public.responder_propuesta(f,cb,q,0,'aceptada');
 if not exists(select 1 from public.responsabilidades where id=r and titular_id=ib and estado='activa') or not exists(select 1 from public.tareas where responsabilidad_id=r and ejecutor_id=ib) then raise exception 'QA_0026_ACTIVAR';end if;

 -- 11. Una propuesta deshecha desaparece de la bandeja y del contador.
 insert into public.tareas(familia_id,persona_a_cargo_id,ambito_id,titulo,ejecutor_id,por_revisar) values(f,hogar,amb,'QA siete',ia,false) returning id into t;
 q:=gen_random_uuid();perform public.proponer_objeto(f,ca,'tarea',t,0,ic,q);
 n:=(public.leer_avisos(f,cc)->>'sin_leer')::int;delete from public.propuestas where id=q;
 if (public.leer_avisos(f,cc)->>'sin_leer')::int<>n-1 then raise exception 'QA_0026_DESHECHA';end if;

 -- 12. Leer todo, archivar y recuperar.
 if (public.leer_avisos(f,ca)->>'sin_leer')::int<1 then raise exception 'QA_0026_PREPARA_LEER';end if;
 perform public.marcar_avisos(f,ca,'leer');b:=public.leer_avisos(f,ca);n:=jsonb_array_length(b->'avisos');
 if (b->>'sin_leer')::int<>0 or public.marcar_avisos(f,ca,'leer')<>0 then raise exception 'QA_0026_LEER';end if;
 a:=(b->'avisos'->0->>'id')::uuid;
 if public.marcar_avisos(f,ca,'archivar',array[a])<>1 then raise exception 'QA_0026_ARCHIVAR';end if;
 if jsonb_array_length(public.leer_avisos(f,ca)->'avisos')<>n-1 then raise exception 'QA_0026_ARCHIVAR_LISTA';end if;
 if public.marcar_avisos(f,ca,'recuperar',array[a])<>1 then raise exception 'QA_0026_RECUPERAR';end if;
 if jsonb_array_length(public.leer_avisos(f,ca)->'avisos')<>n then raise exception 'QA_0026_RECUPERAR_LISTA';end if;
 begin perform public.marcar_avisos(f,ca,'archivar');raise exception 'QA_0026_ARCHIVAR_TODO';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 -- 13. El servidor no puede reescribir ni borrar avisos.
 begin update public.avisos set para_id=ic where familia_id=f;raise exception 'QA_0026_REESCRIBIR';exception when insufficient_privilege then null;end;
 begin delete from public.avisos where familia_id=f;raise exception 'QA_0026_BORRAR';exception when insufficient_privilege then null;end;
 raise notice 'QA 0026: solo responde quien recibe, aceptar, ajustar, declinar, reintento, tercera persona, repeticiones, pausa, avisos y aislamiento aprobados';
end $$;
rollback;
