-- Solo datos inventados; todo termina en rollback.
begin;set local role service_role;
create function pg_temp.falla(q text,esperado text) returns void language plpgsql as $$begin
 begin execute q;exception when others then if sqlstate=esperado then return;end if;raise;end;raise exception 'QA_0035_ACEPTO %',q;end $$;
do $$declare c uuid[]:='{}';x uuid;f uuid;g uuid;yo uuid;otro uuid;hija uuid;h uuid;r uuid;n int;antes timestamptz;begin
 for n in 1..3 loop insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA '||n) returning id into x;c:=c||x;end loop;
 f:=(public.crear_familia(c[1],'QA 0035','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 g:=(public.crear_familia(c[3],'QA 0035 B','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 select id into yo from public.integrantes where familia_id=f;

 -- 1. Una familia nueva nace con 13 guiones, 41 pasos, 8 celebraciones y 3 períodos sin fecha.
 if (select count(*) from public.guiones where familia_id=f)<>13 or (select count(*) from public.guion_pasos where familia_id=f)<>41
  or (select count(*) from public.fechas_clave where familia_id=f and tipo='celebracion')<>8
  or (select count(*) from public.fechas_clave where familia_id=f and tipo='periodo_escolar' and fecha_inicio is null)<>3 then raise exception 'QA_0035_SIEMBRA';end if;
 if (select count(*) from public.fechas_clave where familia_id=f and tipo='celebracion' and activa)<>5 then raise exception 'QA_0035_SIN_HIJOS';end if;
 if exists(select 1 from public.guion_pasos p join public.ambitos a on a.id=p.ambito_id where p.familia_id=f and a.nombre_base not in ('Hogar','Compras','Colegio'))
  or (select count(*) from public.guion_pasos where familia_id=f and solo_colegio)<>1 then raise exception 'QA_0035_PASOS';end if;

 -- 2. Cada persona trae su cumpleaños, con su plan. El hogar no cumple años.
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,cuota_objetivo,color,icono) values(f,c[2],'otro','integrante','corresponsable',0,'persona-2','inicial') returning id into otro;
 insert into public.personas_a_cargo(familia_id,tipo,nombre,color,icono) values(f,'mascota','QA Luna','persona-3','inicial');
 if (select count(*) from public.fechas_clave where familia_id=f and tipo='celebracion' and activa)<>5 then raise exception 'QA_0035_MASCOTA_ACTIVA';end if;
 -- 3. Lo que la familia apagó a mano no se vuelve a encender solo.
 update public.fechas_clave set revision=1 where familia_id=f and clave='halloween';
 insert into public.personas_a_cargo(familia_id,tipo,nombre,color,icono) values(f,'hija_hijo','QA Emilia','persona-4','inicial') returning id into hija;
 insert into public.personas_a_cargo(familia_id,tipo,nombre,color,icono) values(f,'adulto_dependiente','QA Nora','persona-5','inicial');
 if (select count(*) from public.fechas_clave where familia_id=f and tipo='celebracion' and activa)<>7
  or (select activa from public.fechas_clave where familia_id=f and clave='halloween') then raise exception 'QA_0035_CON_HIJOS';end if;
 if (select string_agg(u.clave,',' order by u.clave) from public.fechas_clave k join public.guiones u on u.id=k.guion_id where k.familia_id=f and k.tipo='cumpleanos')
  <>'cumpleanos_adulto,cumpleanos_adulto,cumpleanos_adulto,cumpleanos_hija_hijo,cumpleanos_mascota' then raise exception 'QA_0035_CUMPLE';end if;

 -- 4. Sembrar otra vez no duplica ni devuelve lo que se cambió.
 update public.guiones set nombre='QA editado',revision=1 where familia_id=f and clave='navidad';
 delete from public.guion_pasos where familia_id=f and guion_id=(select id from public.guiones where familia_id=f and clave='navidad') and orden=1;
 perform public.sembrar_anticipacion(f);
 if (select count(*) from public.guiones where familia_id=f)<>13 or (select count(*) from public.guion_pasos where familia_id=f)<>40 or (select count(*) from public.fechas_clave where familia_id=f)<>16
  or not exists(select 1 from public.guiones where familia_id=f and nombre='QA editado') then raise exception 'QA_0035_REPETIR';end if;

 -- 5. Familia que existía antes de 0035: se completa sola y con las celebraciones de hijos.
 delete from public.guion_pasos where familia_id=f;
 execute 'reset role';delete from public.fechas_clave where familia_id=f;delete from public.guiones where familia_id=f;execute 'set local role service_role';
 perform public.sembrar_anticipacion(f);
 if (select count(*) from public.fechas_clave where familia_id=f)<>16 or (select count(*) from public.fechas_clave where familia_id=f and tipo='celebracion' and activa)<>8 then raise exception 'QA_0035_EXISTENTE';end if;

 -- 6. Nada cruza de una familia a otra y los datos incompletos no entran.
 select id into h from public.guiones where familia_id=g and clave='navidad';
 perform pg_temp.falla(format('insert into public.fechas_clave(familia_id,tipo,titulo,regla,guion_id) values(%L,%L,%L,%L,%L)',f,'propia','QA','{"tipo":"ingresada"}',h),'23503');
 perform pg_temp.falla(format('insert into public.fechas_clave(familia_id,tipo,persona_a_cargo_id) values(%L,%L,%L)',g,'cumpleanos',hija),'23505');
 perform pg_temp.falla(format('insert into public.fechas_clave(familia_id,tipo) values(%L,%L)',f,'cumpleanos'),'23514');
 perform pg_temp.falla(format('insert into public.fechas_clave(familia_id,tipo,titulo) values(%L,%L,%L)',f,'propia','QA'),'23514');
 perform pg_temp.falla(format('update public.fechas_clave set fecha_inicio=%L,fecha_fin=%L where familia_id=%L and clave=%L','2027-07-05','2027-07-04',f,'vacaciones_de_invierno'),'23514');
 insert into public.fechas_clave(familia_id,tipo,titulo,regla,fecha_inicio) values(f,'propia','QA viaje','{"tipo":"ingresada"}','2027-04-10'),(f,'propia','QA aniversario','{"tipo":"fija","dia":4,"mes":6}',null);

 -- 7. Una sugerencia por regla, objeto y año. La pregunta y el plan del colegio conviven; sin año tampoco se repite.
 select id into h from public.fechas_clave where familia_id=f and clave='inicio_de_clases';
 insert into public.sugerencias(familia_id,regla,objeto_tipo,objeto_id,anio,texto,motivo,mostrar_desde) values(f,'R3','pregunta_fecha',h,2027,'QA','QA','2027-01-15'),(f,'R3','fecha_clave',h,2027,'QA','QA','2027-01-25'),(f,'R3','fecha_clave',h,2028,'QA','QA','2028-01-25'),(f,'R7','responsabilidad',h,null,'QA','QA','2027-01-25');
 perform pg_temp.falla(format('insert into public.sugerencias(familia_id,regla,objeto_tipo,objeto_id,anio,texto,motivo,mostrar_desde) values(%L,%L,%L,%L,2027,%L,%L,%L)',f,'R3','fecha_clave',h,'QA','QA','2027-01-26'),'23505');
 perform pg_temp.falla(format('insert into public.sugerencias(familia_id,regla,objeto_tipo,objeto_id,texto,motivo,mostrar_desde) values(%L,%L,%L,%L,%L,%L,%L)',f,'R7','responsabilidad',h,'QA','QA','2027-01-26'),'23505');
 perform pg_temp.falla(format('update public.sugerencias set veces_aplazada=3 where familia_id=%L',f),'23514');

 -- 8. Desde cuándo está como está el titular: cambia solo al cambiar de titular.
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,titular_desde) select f,hija,id,'QA control',now()-interval '9 days' from public.ambitos where familia_id=f and nombre_base='Salud' returning id,titular_desde into r,antes;
 update public.responsabilidades set titulo='QA control 2' where id=r;
 if (select titular_desde from public.responsabilidades where id=r)<>antes then raise exception 'QA_0035_TITULAR_IGUAL';end if;
 update public.responsabilidades set titular_id=yo where id=r;
 if (select titular_desde from public.responsabilidades where id=r)<>now() then raise exception 'QA_0035_TITULAR_CAMBIA';end if;
 raise notice 'QA 0035: catálogo, cumpleaños, familias existentes, aislamiento, clave única y titular aprobados';
end $$;rollback;
