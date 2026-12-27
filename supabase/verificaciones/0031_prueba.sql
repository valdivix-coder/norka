-- Solo datos inventados; todo termina en rollback.
begin;set local role service_role;
do $$declare c uuid[]:='{}';i uuid[]:='{}';x uuid;f uuid;n int;h text;q uuid;v jsonb;g uuid;hoy date:=(now() at time zone 'America/Santiago')::date;mediodia timestamptz;begin
 mediodia:=(hoy+1+time '12:00') at time zone 'America/Santiago';
 for n in 1..3 loop
  h:=repeat(n::text,64);insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA '||n) returning id into x;c:=c||x;
  insert into public.sesiones(cuenta_id,hash_token,caduca_en) values(x,h,now()+interval '9 days');
  if n=1 then f:=(public.crear_familia(x,'QA 0031','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;select id into x from public.integrantes where familia_id=f;
  else insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,cuota_objetivo,color,icono) values(f,x,'otro','integrante',
    case n when 2 then 'corresponsable' else 'apoyo' end,case n when 2 then 0 end,'persona-'||n,'inicial') returning id into x;end if;
  i:=i||x;perform public.guardar_suscripcion(f,c[n],h,'https://web.push.apple.com/QA'||n,repeat('A',87),repeat('B',22));
 end loop;
 perform public.repartir_cuotas(f);

 -- 1. La propuesta llega solo a la otra persona corresponsable: no a quien propone ni a apoyos. Sin porcentajes en el aviso.
 q:=gen_random_uuid();perform public.proponer_acuerdo(f,c[1],q,jsonb_build_object(i[1],60,i[2],40));
 select e->'pendientes' into v from jsonb_array_elements(public.leer_pendientes_telefono(now())) e where e->>'integrante_id'=i[2]::text;
 if jsonb_array_length(v)<>1 or v->0->>'tipo'<>'acuerdo' or v->0->>'nombre'<>'QA 1' or v->0->>'clave' !~ '^aviso:' or v->0->>'titulo' is not null then raise exception 'QA_0031_PROPUESTA %',v;end if;
 if exists(select 1 from jsonb_array_elements(public.leer_pendientes_telefono(now())) e where e->>'integrante_id' in (i[1]::text,i[3]::text) and jsonb_array_length(e->'pendientes')>0) then raise exception 'QA_0031_AJENOS';end if;
 -- 2. El filtro de cada minuto lo ve; con «Solo en la app» o pasadas 48 horas, no.
 if not public.hay_envios_telefono(mediodia) or public.hay_envios_telefono(mediodia+interval '3 days') then raise exception 'QA_0031_FILTRO';end if;
 perform public.guardar_ajustes_avisos(f,c[2],'{"propuestas":"solo_app"}');if public.hay_envios_telefono(mediodia) then raise exception 'QA_0031_CANAL';end if;
 perform public.guardar_ajustes_avisos(f,c[2],'{"propuestas":"telefono"}');
 -- 3. Retirada, no avisa a nadie.
 perform public.responder_acuerdo(f,c[1],q,'retirar');if public.hay_envios_telefono(mediodia) then raise exception 'QA_0031_RETIRADA';end if;
 -- 4. Declinada: solo a quien propuso y sin decir quién. Una vez enviada no se repite.
 q:=gen_random_uuid();perform public.proponer_acuerdo(f,c[1],q,jsonb_build_object(i[1],60,i[2],40));perform public.responder_acuerdo(f,c[2],q,'declinar');
 select jsonb_agg(p||jsonb_build_object('para',e->>'integrante_id')) into v from jsonb_array_elements(public.leer_pendientes_telefono(now())) e,jsonb_array_elements(e->'pendientes') p;
 if jsonb_array_length(v)<>1 or v->0->>'para'<>i[1]::text or v->0->>'tipo'<>'acuerdo_declinado' or v->0->>'nombre' is not null then raise exception 'QA_0031_DECLINADA %',v;end if;
 g:=gen_random_uuid();if not public.reservar_envio(f,i[1],g,array[v->0->>'clave'],true) then raise exception 'QA_0031_RESERVA';end if;
 perform public.cerrar_envio(i[1],g,true,null);if public.hay_envios_telefono(mediodia) then raise exception 'QA_0031_REPITE';end if;
 -- 5. Aceptada: avisa que rige. Si cambian los corresponsables, una propuesta abierta deja de avisarse.
 -- Es otro reparto: desde 0034, el que se acaba de declinar descansa 30 días.
 q:=gen_random_uuid();perform public.proponer_acuerdo(f,c[1],q,jsonb_build_object(i[1],65,i[2],35));perform public.responder_acuerdo(f,c[2],q,'aceptar');
 select jsonb_agg(p||jsonb_build_object('para',e->>'integrante_id')) into v from jsonb_array_elements(public.leer_pendientes_telefono(now())) e,jsonb_array_elements(e->'pendientes') p;
 if jsonb_array_length(v)<>1 or v->0->>'para'<>i[1]::text or v->0->>'tipo'<>'acuerdo_vigente' then raise exception 'QA_0031_VIGENTE %',v;end if;
 update public.avisos set leido_en=now() where familia_id=f;
 perform public.proponer_acuerdo(f,c[1],gen_random_uuid(),jsonb_build_object(i[1],50,i[2],50));
 update public.integrantes set participacion='corresponsable',cuota_objetivo=0 where id=i[3];
 if public.hay_envios_telefono(mediodia) then raise exception 'QA_0031_VENCIDO';end if;
 raise notice 'QA 0031: propuesta, resultado, canal, retiro, repetición, 48 horas y vencimiento aprobados';
end $$;rollback;
