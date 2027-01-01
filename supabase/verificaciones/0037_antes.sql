-- Antes de 0037. Solo metadatos; todo debe ser true. Los md5 se comparan con 0027 y 0031.
select to_regprocedure('public.leer_anticipacion(uuid,uuid)') is not null as con_0036,to_regprocedure('public.leer_anticipacion_dia(timestamptz)') is null as sin_dia,
 position('sugerencia' in (select prosrc from pg_proc where oid=to_regprocedure('public.leer_pendientes_telefono(timestamptz)')))=0 as sin_sugerencias,
 exists(select 1 from information_schema.columns where table_schema='public' and table_name='preferencias' and column_name='canal_sugerencias') as con_canal;
