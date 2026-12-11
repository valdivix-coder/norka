-- Datos ficticios aislados; nunca ejecutar en el proyecto real.
begin;
set local role service_role;
do $$
declare
 a uuid; b uuid; ca uuid; cb uuid; ia uuid; h uuid; hb uuid; amb uuid; ambb uuid;
 rd uuid; rs uuid; rv uuid; rm uuid; rp uuid; rx uuid; rb uuid; r jsonb; n integer;
begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()::text||'@example.invalid','QA A') returning id into ca;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()::text||'@example.invalid','QA B') returning id into cb;
 a:=(public.crear_familia(ca,'QA recurrencia A','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 b:=(public.crear_familia(cb,'QA recurrencia B','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 select id into ia from public.integrantes where familia_id=a and cuenta_id=ca;
 select id into h from public.personas_a_cargo where familia_id=a and tipo='hogar';
 select id into hb from public.personas_a_cargo where familia_id=b and tipo='hogar';
 select id into amb from public.ambitos where familia_id=a and nombre='Hogar';
 select id into ambb from public.ambitos where familia_id=b and nombre='Hogar';
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,titular_id,recurrencia,minutos_estimados,creado_en)
  values(a,h,amb,'QA diaria',ia,'{"tipo":"diaria","cada":1,"dias":[],"dia_mes":null}',15,'2026-12-10 12:00-03') returning id into rd;
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,recurrencia,creado_en)
  values(a,h,amb,'QA semanal','{"tipo":"semanal","cada":1,"dias":["lunes","martes","miércoles","jueves","viernes"],"dia_mes":null}','2026-12-10 12:00-03') returning id into rs;
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,recurrencia,creado_en)
  values(a,h,amb,'QA semanal incompleta','{"tipo":"semanal","cada":1,"dias":[],"dia_mes":null}','2026-12-10 12:00-03') returning id into rv;
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,recurrencia,creado_en)
  values(a,h,amb,'QA mensual incompleta','{"tipo":"mensual","cada":1,"dias":[],"dia_mes":null}','2026-12-10 12:00-03') returning id into rm;
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,recurrencia,estado,creado_en)
  values(a,h,amb,'QA pausada','{"tipo":"diaria","cada":1,"dias":[]}','pausada','2026-12-10 12:00-03') returning id into rp;
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,recurrencia,estado,creado_en)
  values(a,h,amb,'QA archivada','{"tipo":"diaria","cada":1,"dias":[]}','archivada','2026-12-10 12:00-03') returning id into rx;
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,recurrencia,creado_en)
  values(b,hb,ambb,'QA otra familia','{"tipo":"diaria","cada":1,"dias":[]}','2026-12-10 12:00-03') returning id into rb;
 -- Creada a las 23:30 de Chile del 10-dic (02:30 UTC del 11): el ancla es el 10-dic, no el 11.
 update public.responsabilidades set creado_en='2026-12-11 02:30+00' where id=rs;

 r:=public.generar_tareas_recurrentes('2026-12-10'::date,a);
 if (r->>'creadas')::int<>24 then raise exception 'QA_0011_PRIMERA % ',r;end if; -- 14 diarias + 10 hábiles
 if exists(select 1 from public.tareas where familia_id=b) then raise exception 'QA_0011_OTRA_FAMILIA';end if;
 if exists(select 1 from public.tareas where responsabilidad_id in (rv,rm,rp,rx)) then raise exception 'QA_0011_INCOMPLETA_O_INACTIVA';end if;
 if exists(select 1 from public.tareas where responsabilidad_id=rd and (ejecutor_id is distinct from ia or minutos_estimados<>15 or por_revisar or estado<>'pendiente' or plazo_fecha<>ocurrencia or titulo<>'QA diaria' or persona_a_cargo_id<>h or ambito_id<>amb)) then raise exception 'QA_0011_VALORES';end if;
 if (select min(ocurrencia) from public.tareas where responsabilidad_id=rs)<>'2026-12-10' then raise exception 'QA_0011_ANCLA_SANTIAGO';end if;
 if exists(select 1 from public.tareas where responsabilidad_id=rs and plazo_hora is not null) then raise exception 'QA_0011_HORA_INVENTADA';end if;

 r:=public.generar_tareas_recurrentes('2026-12-10'::date,a);
 if (r->>'creadas')::int<>0 then raise exception 'QA_0011_REEJECUCION %',r;end if;

 -- Una tarea pospuesta conserva su ocurrencia: el proceso no la vuelve a crear.
 update public.tareas set plazo_fecha='2026-12-30',estado='pospuesta' where responsabilidad_id=rd and ocurrencia='2026-12-12';
 r:=public.generar_tareas_recurrentes('2026-12-11'::date,null);
 if (r->>'creadas')::int<>16 then raise exception 'QA_0011_DIA_SIGUIENTE %',r;end if; -- A: diaria y semanal del jueves 24-dic; B: 14 diarias
 if (select count(*) from public.tareas where responsabilidad_id=rd and ocurrencia='2026-12-12')<>1 then raise exception 'QA_0011_POSPUESTA';end if;

 begin
  insert into public.tareas(familia_id,titulo,ocurrencia) values(a,'QA sin responsabilidad','2026-12-10');
  raise exception 'QA_0011_SIN_CHECK';
 exception when check_violation then null; end;
 begin
  perform public.generar_tareas_recurrentes(null,a); raise exception 'QA_0011_SIN_VALIDAR_HOY';
 exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if; end;
 select count(*) into n from public.tareas where familia_id=a;
 if n<>26 then raise exception 'QA_0011_RECUENTO %',n;end if;
 raise notice 'QA 0011: ventana de 14 días, ancla en Santiago, incompletas e inactivas sin tareas, aislamiento, reejecución sin duplicados y pospuestas conservadas';
end $$;
rollback;
