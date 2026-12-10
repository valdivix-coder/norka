-- 3.2 etapa C · proceso diario de recurrencias (§9.2.15). Requiere 0011.
-- Solo para Supabase: usa Supabase Cron (pg_cron), que corre dentro de la base existente, sin red ni
-- servicios externos. La CI de PostgreSQL aislado no tiene pg_cron y omite este archivo.
-- pg_cron trabaja en UTC. 06:00 de Santiago = 09:00 UTC (verano, UTC−3) o 10:00 UTC (invierno, UTC−4).
-- Se programan ambas horas: el generador es idempotente, así que la segunda ejecución crea 0 tareas.
-- «Hoy» siempre se calcula en America/Santiago, nunca en UTC.
create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule('remo-recurrencia-0900-utc','0 9 * * *',
 $$select public.generar_tareas_recurrentes((now() at time zone 'America/Santiago')::date)$$);
select cron.schedule('remo-recurrencia-1000-utc','0 10 * * *',
 $$select public.generar_tareas_recurrentes((now() at time zone 'America/Santiago')::date)$$);

-- Vuelta atrás (solo con orden del auditor; las tareas creadas se conservan):
-- select cron.unschedule('remo-recurrencia-0900-utc');
-- select cron.unschedule('remo-recurrencia-1000-utc');
-- drop extension if exists pg_cron;  -- borra también cualquier otro trabajo programado
