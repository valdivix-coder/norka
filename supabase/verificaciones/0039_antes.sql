-- Antes de 0039. Solo metadatos; todo debe ser true.
select to_regprocedure('public.leer_anticipacion(uuid,uuid)') is not null as con_0036,to_regprocedure('public.leer_fechas_clave(uuid,uuid)') is null as sin_lectura,
 to_regprocedure('public.guardar_guion(uuid,uuid,uuid,bigint,jsonb)') is null as sin_guion,not has_table_privilege('service_role','public.fechas_clave','DELETE') as sin_borrado,
 exists(select 1 from information_schema.columns where table_schema='public' and table_name='ambitos' and column_name='archivada') as con_archivo;
