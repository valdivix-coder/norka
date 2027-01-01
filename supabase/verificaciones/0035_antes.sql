-- Antes de 0035. Solo metadatos; todo debe ser true.
select to_regclass('public.fechas_clave') is null as sin_fechas,to_regclass('public.guiones') is null as sin_guiones,
 to_regclass('public.guion_pasos') is null as sin_pasos,to_regclass('public.sugerencias') is null as sin_sugerencias,
 to_regprocedure('public.sembrar_anticipacion(uuid)') is null as sin_siembra,
 not exists(select 1 from information_schema.columns where table_schema='public' and table_name='responsabilidades' and column_name='titular_desde') as sin_titular_desde,
 to_regprocedure('public.inicializar_familia()') is not null as con_inicio;
