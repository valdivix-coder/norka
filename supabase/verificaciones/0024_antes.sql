-- Antes de 0024: la tabla y las funciones no existen; las tablas de las que depende, sí.
select to_regclass('public.examen_frases') is null as tabla_ausente,
 to_regprocedure('public.guardar_frase_examen(uuid,uuid,text,text,text,jsonb)') is null as guardar_ausente,
 to_regprocedure('public.leer_examen(uuid,uuid)') is null as leer_ausente,
 exists(select 1 from information_schema.columns where table_schema='public' and table_name='ambitos' and column_name='nombre_base') as ambitos_base,
 exists(select 1 from information_schema.columns where table_schema='public' and table_name='personas_a_cargo' and column_name='archivada_en') as personas_archivo;
