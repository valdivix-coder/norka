-- Antes de 0042. Solo metadatos; todo debe ser true.
select to_regprocedure('public.recordatorios_de_tarea(text,date,time,boolean)') is not null as con_0040,to_regclass('public.casas') is null as sin_casas,to_regclass('public.estadias') is null as sin_estadias,
 to_regclass('public.estadia_excepciones') is null as sin_cambios,to_regprocedure('public.leer_casas(uuid,uuid)') is null as sin_lectura,
 not exists(select 1 from information_schema.columns where table_schema='public' and table_name='integrantes' and column_name='casa_id') as sin_columna;
