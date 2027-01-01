-- Antes de 0036. Solo metadatos; todo debe ser true.
select to_regclass('public.sugerencias') is not null as con_0035,to_regprocedure('public.leer_anticipacion(uuid,uuid)') is null as sin_lectura,
 to_regprocedure('public.plan_sigue_titular()') is null as sin_disparador,to_regprocedure('public.programar_recordatorios(timestamptz,uuid)') is not null as con_recordatorios,
 not exists(select 1 from information_schema.columns where table_schema='public' and table_name='sugerencias' and column_name='responsabilidad_id') as sin_columna;
