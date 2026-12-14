select not exists(select 1 from information_schema.columns where table_schema='public' and table_name='responsabilidades' and column_name='hora') as hora_ausente,
 to_regprocedure('public.aplicar_comprension_local(uuid,uuid,uuid,jsonb)') is not null as base_0021,
 to_regprocedure('public.ajustar_resultado(uuid,uuid,text,uuid,bigint,jsonb,text[])') is not null as ajuste_0021,
 to_regprocedure('public.generar_tareas_recurrentes(date,uuid)') is not null as generador_0017,
 to_regprocedure('public.gestionar_resultados_interpretados(uuid,uuid,uuid,jsonb,boolean)') is not null as deshacer_0008,
 to_regclass('public.apodos') is not null as base_0022;
