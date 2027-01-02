-- Antes de 0040. Solo metadatos; todo debe ser true.
select to_regprocedure('public.leer_anticipacion_dia(timestamptz)') is not null as con_0037,to_regprocedure('public.crear_proxima(uuid,uuid,uuid,uuid,date)') is null as sin_proxima,
 to_regprocedure('public.recordatorios_de_tarea(text,date,time,boolean)') is null as sin_regla_nueva,
 exists(select 1 from pg_constraint where conname='recordatorios_regla_check' and conrelid='public.recordatorios'::regclass) as con_restriccion,
 not exists(select 1 from information_schema.columns where table_schema='public' and table_name='tareas' and column_name='pedir_hora') as sin_columna;
