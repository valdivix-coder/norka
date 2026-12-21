-- Antes de 0025: el sello no existe; la 0024 y las tablas de las que depende, sí.
select to_regclass('public.examen_sellos') is null as tabla_ausente,
 to_regprocedure('public.sellar_examen(uuid,uuid,text,jsonb)') is null as sellar_ausente,
 to_regprocedure('public.guardar_frase_examen(uuid,uuid,text,text,text,jsonb)') is not null as examen_0024,
 to_regclass('public.apodos') is not null as apodos_0022,
 not exists(select 1 from pg_trigger where tgrelid=to_regclass('public.examen_frases') and not tgisinternal) as sin_disparadores;
