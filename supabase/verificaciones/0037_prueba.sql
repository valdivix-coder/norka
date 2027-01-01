-- Solo datos inventados; todo termina en rollback.
begin;set local role service_role;
create function pg_temp.pend(quien uuid,cuando timestamptz) returns jsonb language sql as $$
 select e->'pendientes' from jsonb_array_elements(public.leer_pendientes_telefono(cuando)) e where e->>'integrante_id'=quien::text $$;
do $$declare c uuid[]:='{}';i uuid[]:='{}';x uuid;f uuid;sola uuid;h text;v jsonb;g uuid;n int;filas jsonb;k uuid[];hoy date:=(now() at time zone 'America/Santiago')::date;t timestamptz;begin
 for n in 1..3 loop
  h:=repeat(n::text,64);insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA '||n) returning id into x;c:=c||x;
  insert into public.sesiones(cuenta_id,hash_token,caduca_en) values(x,h,now()+interval '9 days');
  if n=3 then sola:=(public.crear_familia(x,'QA 0037 B','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;continue;end if;
  if n=1 then f:=(public.crear_familia(x,'QA 0037','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;select id into x from public.integrantes where familia_id=f;
  else insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,cuota_objetivo,color,icono) values(f,x,'otro','integrante','corresponsable',0,'persona-2','inicial') returning id into x;end if;
  i:=i||x;perform public.guardar_suscripcion(f,c[n],h,'https://web.push.apple.com/QA'||n,repeat('A',87),repeat('B',22));
 end loop;
 t:=(hoy+1+time '12:00') at time zone 'America/Santiago';

 -- 1. El proceso diario lee solo familias con teléfono activo.
 v:=public.leer_anticipacion_dia(now());
 if not exists(select 1 from jsonb_array_elements(v) e where e->>'familia_id'=f::text and jsonb_array_length(e->'datos'->'fechas')=13) or exists(select 1 from jsonb_array_elements(v) e where e->>'familia_id'=sola::text) then raise exception 'QA_0037_DIA';end if;

 -- 2. Guarda en orden, sin duplicar ni aceptar fechas de otra familia.
 k:=array[(select id from public.fechas_clave where integrante_id=i[2]),(select id from public.fechas_clave where familia_id=f and clave='navidad'),(select id from public.fechas_clave where familia_id=f and clave='ano_nuevo')];
 select jsonb_agg(jsonb_build_object('regla',case when o=1 then 'R1' else 'R2' end,'objeto_tipo','fecha_clave','objeto_id',q,'anio',2030,'texto','QA '||o,'motivo','QA') order by o) into filas from unnest(k) with ordinality z(q,o);
 if public.guardar_sugerencias_nuevas(f,filas)<>3 or public.guardar_sugerencias_nuevas(f,filas)<>0 or public.guardar_sugerencias_nuevas(sola,filas)<>0 then raise exception 'QA_0037_GUARDAR';end if;

 -- 3. Una por persona: la primera. A quien cumple años le llega la siguiente, nunca la suya.
 if (pg_temp.pend(i[1],clock_timestamp()+interval '1 minute')->0->>'titulo')<>'QA 1' or jsonb_array_length(pg_temp.pend(i[1],t))<>1 or (pg_temp.pend(i[2],t)->0->>'titulo')<>'QA 2'
  or (pg_temp.pend(i[2],t)->0->>'objeto_id')<>k[2]::text or (pg_temp.pend(i[2],t)->0->>'tipo')<>'sugerencia' then raise exception 'QA_0037_UNA % %',pg_temp.pend(i[1],t),pg_temp.pend(i[2],t);end if;
 if not public.hay_envios_telefono(t) then raise exception 'QA_0037_FILTRO';end if;

 -- 4. Enviada una, ese día no sale otra; al día siguiente, la que sigue.
 g:=gen_random_uuid();if not public.reservar_envio(f,i[1],g,array[pg_temp.pend(i[1],t)->0->>'clave'],true) then raise exception 'QA_0037_RESERVA';end if;perform public.cerrar_envio(i[1],g,true,null);
 if pg_temp.pend(i[1],clock_timestamp())<>'[]' or (pg_temp.pend(i[1],t)->0->>'titulo')<>'QA 2' then raise exception 'QA_0037_DIARIA % %',pg_temp.pend(i[1],clock_timestamp()),pg_temp.pend(i[1],t);end if;

 -- 5. Respondida, desactivada o pasadas 72 horas, no avisa.
 perform public.guardar_sugerencia(f,c[1],'R2','fecha_clave',k[2],2030,'QA','QA','aplazada',hoy+3,1,0);
 if (pg_temp.pend(i[1],t)->0->>'titulo')<>'QA 3' then raise exception 'QA_0037_RESPONDIDA';end if;
 update public.fechas_clave set activa=false where id=k[3];if pg_temp.pend(i[1],t)<>'[]' then raise exception 'QA_0037_INACTIVA';end if;update public.fechas_clave set activa=true where id=k[3];
 if pg_temp.pend(i[1],now()+interval '4 days')<>'[]' then raise exception 'QA_0037_VIEJA';end if;

 -- 6. «Solo en la app» la deja fuera del teléfono; otros valores no entran.
 if public.leer_ajustes_avisos(f,c[1])->>'sugerencias'<>'telefono' then raise exception 'QA_0037_AJUSTE';end if;
 perform public.guardar_ajustes_avisos(f,c[1],'{"sugerencias":"solo_app"}');perform public.guardar_ajustes_avisos(f,c[2],'{"sugerencias":"solo_app"}');
 if public.hay_envios_telefono(t) or public.leer_ajustes_avisos(f,c[1])->>'sugerencias'<>'solo_app' then raise exception 'QA_0037_CANAL';end if;
 begin perform public.guardar_ajustes_avisos(f,c[1],'{"sugerencias":"siempre"}');raise exception 'QA_0037_VALOR';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 raise notice 'QA 0037: proceso diario, una al día, cumpleaños propio, canal y caducidad aprobados';
end $$;rollback;
