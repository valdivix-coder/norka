-- Antes de 0032: existen 0013, 0026 y 0027, y faltan las columnas. Solo metadatos.
select to_regclass('public.recordatorios') is not null as recordatorios_0013,to_regprocedure('public.leer_avisos(uuid,uuid)') is not null as avisos_0026,
 exists(select 1 from pg_attribute where attrelid='public.preferencias'::regclass and attname='canal_recordatorios') as preferencias_0027,
 not exists(select 1 from pg_attribute where attrelid='public.recordatorios'::regclass and attname in ('leido_en','archivado_en') and not attisdropped) as sin_columnas;
