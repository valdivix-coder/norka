-- Solo lectura y agregados, sin filas familiares. Etapa B de 3.2: debe dar false|false|false|0.
select exists(select 1 from information_schema.columns where table_schema='public' and table_name='tareas' and column_name='ocurrencia') as columna_existe,
 to_regprocedure('public.es_ocurrencia(jsonb,date,date)') is not null as predicado_existe,
 to_regprocedure('public.generar_tareas_recurrentes(date,uuid)') is not null as generador_existe,
 (select count(*) from public.responsabilidades where recurrencia is not null and estado='activa') as responsabilidades_recurrentes_activas;
