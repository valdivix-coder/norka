-- Solo datos inventados; todo termina en rollback.
begin;set local role service_role;
do $$declare ca uuid;cb uuid;cx uuid;f uuid;ia uuid;ib uuid;sa uuid;hogar uuid;amb uuid;t uuid;q uuid;r uuid;g uuid;b jsonb;v jsonb;c text;
 k text:=repeat('A',87);u text:=repeat('B',22);ep text:='https://web.push.apple.com/QA';ha text:=repeat('a',64);hb text:=repeat('b',64);
 hoy date:=(now() at time zone 'America/Santiago')::date;malo jsonb;mediodia timestamptz;noche timestamptz;begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA A') returning id into ca;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA B') returning id into cb;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA ajena') returning id into cx;
 insert into public.sesiones(cuenta_id,hash_token,caduca_en) values(ca,ha,now()+interval '5 days') returning id into sa;
 insert into public.sesiones(cuenta_id,hash_token,caduca_en) values(cb,hb,now()+interval '1 day');
 f:=(public.crear_familia(ca,'QA 0027','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 select id into ia from public.integrantes where familia_id=f;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,color,icono) values(f,cb,'otro','integrante','apoyo','persona-2','inicial') returning id into ib;
 select id into hogar from public.personas_a_cargo where familia_id=f and tipo='hogar';
 select id into amb from public.ambitos where familia_id=f and not exige_plazo order by orden limit 1;

 -- 1. Ajustes: valores por defecto sin fila, cambio parcial y rechazos.
 v:=public.leer_ajustes_avisos(f,ca);
 if v->>'silencio_desde'<>'21:00' or (v->>'maximo')::int<>6 or v->>'propuestas'<>'telefono' or (v->>'permiso_visto')::boolean or (v->>'con_tareas')::boolean then raise exception 'QA_0027_DEFECTO %',v;end if;
 v:=public.guardar_ajustes_avisos(f,ca,'{"maximo":3,"permiso_visto":true}');
 if (v->>'maximo')::int<>3 or not (v->>'permiso_visto')::boolean or v->>'silencio_hasta'<>'07:30' then raise exception 'QA_0027_CAMBIO %',v;end if;
 foreach malo in array array['{}','{"propuestas":"apagado"}','{"tu_dia":"solo_app"}','{"maximo":0}','{"maximo":21}','{"hora_tu_dia":"25:00"}','{"otro":1}','{"maximo":null}','{"permiso_visto":false}','[]']::jsonb[] loop
  begin perform public.guardar_ajustes_avisos(f,ca,malo);raise exception 'QA_0027_ACEPTA %',malo;exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 end loop;
 begin perform public.leer_ajustes_avisos(f,cx);raise exception 'QA_0027_AJENA';exception when raise_exception then if sqlerrm<>'FUERA_DE_FAMILIA' then raise;end if;end;

 -- 2. El teléfono exige sesión propia y vigente; si entra otra cuenta en él, la anterior deja de recibir.
 begin perform public.guardar_suscripcion(f,ca,hb,ep,k,u);raise exception 'QA_0027_SESION_AJENA';exception when raise_exception then if sqlerrm<>'SESION_INVALIDA' then raise;end if;end;
 perform public.guardar_suscripcion(f,ca,ha,ep,k,u);perform public.guardar_suscripcion(f,ca,ha,ep,k,u);
 if (select count(*) from public.suscripciones_push where integrante_id=ia)<>1 then raise exception 'QA_0027_DUPLICA';end if;
 perform public.guardar_suscripcion(f,cb,hb,ep,k,u);
 if exists(select 1 from public.suscripciones_push where integrante_id=ia) or not exists(select 1 from public.suscripciones_push where integrante_id=ib) then raise exception 'QA_0027_CAMBIO_CUENTA';end if;
 if public.quitar_suscripcion(ca,ep)<>0 or public.quitar_suscripcion(cb,ep)<>1 then raise exception 'QA_0027_QUITAR';end if;

 -- 3. Propuesta: se lee una vez reservada no se repite; un fallo se reintenta hasta tres veces.
 perform public.guardar_suscripcion(f,ca,ha,ep,k,u);
 insert into public.tareas(familia_id,persona_a_cargo_id,ambito_id,titulo,ejecutor_id,plazo_fecha,por_revisar) values(f,hogar,amb,'QA uno',ib,hoy,false) returning id into t;
 q:=gen_random_uuid();perform public.proponer_objeto(f,cb,'tarea',t,0,ia,q);
 select e into b from jsonb_array_elements(public.leer_pendientes_telefono(now())) e where e->>'integrante_id'=ia::text;
 if jsonb_array_length(b->'pendientes')<>1 or b->'pendientes'->0->>'titulo'<>'QA uno' or b->'pendientes'->0->>'nombre'<>'QA B' or (b->>'maximo')::int<>3 then raise exception 'QA_0027_PENDIENTE %',b;end if;
 c:=b->'pendientes'->0->>'clave';
 -- El filtro: con algo pendiente avisa de día, calla en silencio, con el canal en «solo en la app» y con el máximo cumplido.
 mediodia:=(hoy+1+time '12:00') at time zone 'America/Santiago';noche:=(hoy+1+time '23:00') at time zone 'America/Santiago';
 if not public.hay_envios_telefono(mediodia) or public.hay_envios_telefono(noche) then raise exception 'QA_0027_FILTRO';end if;
 perform public.guardar_ajustes_avisos(f,ca,'{"silencio_desde":"10:00","silencio_hasta":"13:00"}');
 if public.hay_envios_telefono(mediodia) or not public.hay_envios_telefono(noche) then raise exception 'QA_0027_FILTRO_SILENCIO';end if;
 perform public.guardar_ajustes_avisos(f,ca,'{"silencio_desde":"21:00","silencio_hasta":"07:30","propuestas":"solo_app"}');
 if public.hay_envios_telefono(mediodia) then raise exception 'QA_0027_FILTRO_CANAL';end if;
 perform public.guardar_ajustes_avisos(f,ca,'{"propuestas":"telefono"}');
 for i in 1..3 loop
  g:=gen_random_uuid();if not public.reservar_envio(f,ia,g,array[c],true) then raise exception 'QA_0027_RESERVA %',i;end if;
  if public.reservar_envio(f,ia,gen_random_uuid(),array[c],true) then raise exception 'QA_0027_DOBLE';end if;
  perform public.cerrar_envio(ia,g,false,null);
 end loop;
 if public.reservar_envio(f,ia,gen_random_uuid(),array[c],true) then raise exception 'QA_0027_CUARTO';end if;
 select e into b from jsonb_array_elements(public.leer_pendientes_telefono(now())) e where e->>'integrante_id'=ia::text;
 if jsonb_array_length(b->'pendientes')<>0 or (b->>'enviados_hoy')::int<>0 then raise exception 'QA_0027_AGOTADO %',b;end if;
 if public.hay_envios_telefono(mediodia) then raise exception 'QA_0027_FILTRO_VACIO';end if;

 -- 4. Recordatorio: vencido el instante aparece; enviado queda marcado y cuenta uno; si la tarea cambia, no se envía.
 update public.suscripciones_push set creado_en=now()-interval '3 days' where integrante_id=ia;
 insert into public.tareas(familia_id,persona_a_cargo_id,ambito_id,titulo,ejecutor_id,plazo_fecha,por_revisar) values(f,hogar,amb,'QA dos',ia,hoy,false) returning id into t;
 insert into public.recordatorios(familia_id,tarea_id,destinatario_id,regla,enviar_en) values(f,t,ia,'dia_plazo',(hoy+time '08:00') at time zone 'America/Santiago') returning id into r;
 select e into b from jsonb_array_elements(public.leer_pendientes_telefono((hoy+time '08:00') at time zone 'America/Santiago')) e where e->>'integrante_id'=ia::text;
 if not exists(select 1 from jsonb_array_elements(b->'pendientes') x where x->>'clave'='recordatorio:'||r and x->>'tarea_id'=t::text) or (b->'dia'->>'total')::int<>1 or b->'dia'->>'primera'<>'QA dos' then raise exception 'QA_0027_RECORDATORIO %',b;end if;
 -- «Tu día»: desde su hora y por dos horas, solo si hay tareas.
 perform public.guardar_ajustes_avisos(f,ca,'{"recordatorios":"solo_app","hora_tu_dia":"15:00"}');
 if public.hay_envios_telefono((hoy+time '14:59') at time zone 'America/Santiago') or not public.hay_envios_telefono((hoy+time '15:00') at time zone 'America/Santiago')
  or public.hay_envios_telefono((hoy+time '17:00') at time zone 'America/Santiago') then raise exception 'QA_0027_FILTRO_DIA';end if;
 perform public.guardar_ajustes_avisos(f,ca,'{"recordatorios":"telefono","hora_tu_dia":"07:45"}');
 update public.tareas set plazo_fecha=hoy+1 where id=t;
 select e into b from jsonb_array_elements(public.leer_pendientes_telefono((hoy+time '08:00') at time zone 'America/Santiago')) e where e->>'integrante_id'=ia::text;
 if exists(select 1 from jsonb_array_elements(b->'pendientes') x where x->>'clave'='recordatorio:'||r) then raise exception 'QA_0027_CAMBIADA';end if;
 update public.tareas set plazo_fecha=hoy where id=t;
 g:=gen_random_uuid();if not public.reservar_envio(f,ia,g,array['recordatorio:'||r],true) then raise exception 'QA_0027_RESERVA_R';end if;
 perform public.cerrar_envio(ia,g,true,null);
 if not exists(select 1 from public.recordatorios where id=r and estado='enviado' and enviado_en is not null) then raise exception 'QA_0027_MARCA';end if;
 g:=gen_random_uuid();perform public.reservar_envio(f,ia,g,array['dia:'||hoy],false);perform public.cerrar_envio(ia,g,true,null);
 select e into b from jsonb_array_elements(public.leer_pendientes_telefono(now())) e where e->>'integrante_id'=ia::text;
 if (b->>'enviados_hoy')::int<>1 or not b->'programados_hechos' ? ('dia:'||hoy) then raise exception 'QA_0027_CUENTA %',b;end if;

 -- 5. En pausa o con la sesión cerrada no recibe nada; un teléfono caducado se retira.
 update public.integrantes set en_pausa_desde=hoy,en_pausa_hasta=hoy where id=ia;
 if exists(select 1 from jsonb_array_elements(public.leer_pendientes_telefono(now())) e where e->>'integrante_id'=ia::text) then raise exception 'QA_0027_PAUSA';end if;
 update public.integrantes set en_pausa_desde=null,en_pausa_hasta=null where id=ia;
 update public.sesiones set revocada_en=now() where id=sa;
 if exists(select 1 from jsonb_array_elements(public.leer_pendientes_telefono(now())) e where e->>'integrante_id'=ia::text) then raise exception 'QA_0027_SESION_CERRADA';end if;
 perform public.cerrar_envio(ia,gen_random_uuid(),false,(select array_agg(id) from public.suscripciones_push where integrante_id=ia));
 if exists(select 1 from public.suscripciones_push where integrante_id=ia) then raise exception 'QA_0027_CADUCADA';end if;
 raise notice 'QA 0027: ajustes, teléfonos, reserva única, reintentos, recordatorios, pausa y sesión aprobados';
end $$;rollback;
