-- 3.3 · Recordatorios en el proceso diario (§9.2.15). Requiere 0012 y 0013.
-- Solo para Supabase (pg_cron); la CI de PostgreSQL aislado omite este archivo.
-- Corre 5 minutos después de la generación de tareas de 0012 (09:05 y 10:05 UTC = 06:05 de Chile
-- en verano o invierno). Idempotente: la segunda ejecución del día no crea nada.
select cron.schedule('remo-recordatorios-0905-utc','5 9 * * *',
 $$select public.programar_recordatorios(now())$$);
select cron.schedule('remo-recordatorios-1005-utc','5 10 * * *',
 $$select public.programar_recordatorios(now())$$);

-- Vuelta atrás (solo con orden del auditor; los recordatorios ya programados se conservan):
-- select cron.unschedule('remo-recordatorios-0905-utc');
-- select cron.unschedule('remo-recordatorios-1005-utc');
