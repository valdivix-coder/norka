-- Solo datos inventados; todo termina en rollback.
begin;set local role service_role;
create function pg_temp.error(q text) returns text language plpgsql as $$begin execute q;return 'ok';exception when raise_exception then return sqlerrm;end $$;
do $$declare c uuid[];f uuid;yo uuid;luz uuid;apoyo uuid;hogar uuid;nina uuid;a uuid:=gen_random_uuid();b uuid:=gen_random_uuid();z uuid:=gen_random_uuid();d uuid:=gen_random_uuid();x1 uuid:=gen_random_uuid();x2 uuid:=gen_random_uuid();v jsonb;n integer;
 hoy date:=(now() at time zone 'America/Santiago')::date;lunes date:=date_trunc('week',(now() at time zone 'America/Santiago'))::date;s7 uuid[];begin
 for n in 1..4 loop insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA '||n) returning id into yo;c:=c||yo;end loop;
 f:=(public.crear_familia(c[1],'QA 0042','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;select id into yo from public.integrantes where familia_id=f;
 update public.integrantes set cuota_objetivo=50 where id=yo;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,cuota_objetivo,color,icono) values(f,c[2],'otro','integrante','corresponsable',50,'persona-2','inicial') returning id into luz;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,color,icono) values(f,c[3],'abuelo','integrante','apoyo','persona-4','inicial') returning id into apoyo;
 select id into hogar from public.personas_a_cargo where familia_id=f and tipo='hogar';insert into public.personas_a_cargo(familia_id,nombre,tipo,color,icono) values(f,'QA Niña','hija_hijo','persona-3','persona') returning id into nina;

 -- 1. Una familia nueva no tiene casas anotadas: nada que mostrar. Con una sola no se anota dónde duerme nadie.
 v:=public.leer_casas(f,c[1]);if v->'casas'<>'[]'::jsonb or v->'personas'->0->>'nombre'<>'QA Niña' or jsonb_array_length(v->'personas')<>1 then raise exception 'QA_0042_VACIA %',v;end if;
 perform public.guardar_casa(f,c[1],a,null,' Casa A ');perform public.guardar_casa(f,c[1],a,null,'Casa A');s7:=array_fill(a,array[7]);
 if pg_temp.error(format('select public.guardar_estadia(%L,%L,%L,null,%L,%L)',f,c[1],nina,lunes,s7))<>'CASA_CAMBIO' then raise exception 'QA_0042_UNA_CASA';end if;
 -- 2. Colores en orden, sin nombres repetidos y cuatro como máximo.
 perform public.guardar_casa(f,c[2],b,null,'Casa B');
 if pg_temp.error(format('select public.guardar_casa(%L,%L,%L,null,%L)',f,c[1],z,'casa b'))<>'CASA_REPETIDA' or pg_temp.error(format('select public.guardar_casa(%L,%L,%L,3,%L)',f,c[1],a,'Otra'))<>'CASA_CAMBIO'
  or pg_temp.error(format('select public.guardar_casa(%L,%L,%L,null,%L)',f,c[3],z,'Casa C'))<>'SOLO_CORRESPONSABLES' or pg_temp.error(format('select public.guardar_casa(%L,%L,%L,null,%L)',f,c[4],z,'Casa C'))<>'FUERA_DE_FAMILIA'
  or pg_temp.error(format('select public.leer_casas(%L,%L)',f,c[4]))<>'FUERA_DE_FAMILIA' then raise exception 'QA_0042_PERMISOS';end if;
 perform public.guardar_casa(f,c[1],z,null,'Casa C');perform public.guardar_casa(f,c[1],d,null,'Casa D');
 if pg_temp.error(format('select public.guardar_casa(%L,%L,%L,null,%L)',f,c[1],gen_random_uuid(),'Casa E'))<>'DATOS_INVALIDOS' or (select string_agg(nombre,',' order by orden) from public.casas where familia_id=f)<>'Casa A,Casa B,Casa C,Casa D' then raise exception 'QA_0042_MAXIMO';end if;
 -- 3. Dónde vive cada integrante y dónde duerme cada persona a cargo. «El hogar» no tiene estadía.
 perform public.elegir_casa(f,c[1],yo,a);perform public.elegir_casa(f,c[1],luz,z);
 perform public.guardar_estadia(f,c[1],nina,null,lunes,s7);
 if pg_temp.error(format('select public.guardar_estadia(%L,%L,%L,null,%L,%L)',f,c[1],hogar,lunes,s7))<>'DATOS_INVALIDOS' or pg_temp.error(format('select public.guardar_estadia(%L,%L,%L,null,%L,%L)',f,c[1],nina,lunes+1,s7))<>'DATOS_INVALIDOS'
  or pg_temp.error(format('select public.guardar_estadia(%L,%L,%L,null,%L,%L)',f,c[1],nina,lunes,array_fill(b,array[7])))<>'ESTADIA_CAMBIO' or pg_temp.error(format('select public.guardar_estadia(%L,%L,%L,0,%L,%L)',f,c[1],nina,lunes,array_fill(gen_random_uuid(),array[7])))<>'CASA_CAMBIO' then raise exception 'QA_0042_ESTADIA';end if;
 v:=public.leer_casas(f,c[3]);if v->>'puede_cambiar'<>'false' or v->'estadias'->0->'noches'<>to_jsonb(s7) or not v->'integrantes' @> jsonb_build_array(jsonb_build_object('id',yo,'casa_id',a),jsonb_build_object('id',luz,'casa_id',z),jsonb_build_object('id',apoyo,'casa_id',null)) then raise exception 'QA_0042_LECTURA %',v;end if;
 -- 4. Avisa a las demás personas corresponsables, una vez mientras no lo lean. A quien lo hizo y a apoyo, no.
 perform public.guardar_estadia(f,c[1],nina,0,lunes,s7||array_fill(b,array[7]));perform public.guardar_estadia(f,c[1],nina,0,lunes,s7||array_fill(b,array[7]));
 v:=public.leer_avisos(f,c[2]);if v->>'sin_leer'<>'1' or v->'avisos'->0->>'tipo'<>'estadia' or v->'avisos'->0->'persona'->>'nombre'<>'QA Niña' or (v->'avisos'->0->>'de_id')::uuid<>yo then raise exception 'QA_0042_AVISO %',v;end if;
 if (select count(*) from public.avisos where familia_id=f and para_id in (yo,apoyo))<>0 or (select count(*) from public.actividad where familia_id=f and tipo='estadia_cambiada' and not en_actividad)<>2 then raise exception 'QA_0042_HISTORIAL';end if;
 -- 5. Cambios de un día: el más nuevo primero; el que queda dentro se reemplaza; quitarlo dos veces no falla.
 perform public.cambiar_noches(f,c[2],x1,nina,hoy+2,hoy+2,b,null);perform public.cambiar_noches(f,c[2],x2,nina,hoy+1,hoy+4,z,'viaje');perform public.cambiar_noches(f,c[2],x2,nina,hoy+1,hoy+4,z,'viaje');
 v:=public.leer_casas(f,c[1])->'cambios';if jsonb_array_length(v)<>1 or v->0->>'motivo'<>'viaje' then raise exception 'QA_0042_CAMBIOS %',v;end if;
 if pg_temp.error(format('select public.cambiar_noches(%L,%L,%L,%L,%L,%L,%L,null)',f,c[1],x1,nina,hoy-1,hoy,b))<>'DATOS_INVALIDOS' or pg_temp.error(format('select public.cambiar_noches(%L,%L,%L,%L,%L,%L,%L,%L)',f,c[1],x1,nina,hoy,hoy,b,'una nota'))<>'DATOS_INVALIDOS'
  or pg_temp.error(format('select public.cambiar_noches(%L,%L,%L,%L,%L,%L,%L,null)',f,c[3],x1,nina,hoy,hoy,b))<>'SOLO_CORRESPONSABLES' then raise exception 'QA_0042_LIMITES';end if;
 -- 6. Quitar una casa deja sin anotar solo lo que la usaba y libera su color.
 perform public.quitar_casa(f,c[1],z);v:=public.leer_casas(f,c[1]);
 if jsonb_array_length(v->'cambios')<>0 or not v->'integrantes' @> jsonb_build_array(jsonb_build_object('id',yo,'casa_id',a),jsonb_build_object('id',luz,'casa_id',null)) or jsonb_array_length(v->'estadias'->0->'noches')<>14 then raise exception 'QA_0042_QUITAR %',v;end if;
 perform public.quitar_casa(f,c[1],b);perform public.guardar_casa(f,c[1],gen_random_uuid(),null,'Casa B');v:=public.leer_casas(f,c[1]);
 if v->'estadias'->0->'noches'<>'[]'::jsonb or v->'casas'->1->>'orden'<>'2' then raise exception 'QA_0042_COLOR %',v;end if;
 -- 7. De vuelta en una sola casa, tampoco se ven los avisos.
 perform public.quitar_casa(f,c[1],d);perform public.quitar_casa(f,c[1],(v->'casas'->1->>'id')::uuid);v:=public.leer_avisos(f,c[2]);
 if v->>'sin_leer'<>'0' or jsonb_array_length(v->'avisos')<>0 then raise exception 'QA_0042_UNA %',v;end if;
 raise notice 'QA 0042: casas, estadías, cambios, avisos y permisos aprobados';end $$;
rollback;
