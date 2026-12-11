-- Solo lectura. Debe dar: pg_cron_instalado=false, generador_existe=true.
select exists(select 1 from pg_extension where extname='pg_cron') as pg_cron_instalado,
 to_regprocedure('public.generar_tareas_recurrentes(date,uuid)') is not null as generador_existe;
