-- Solo lectura, en Supabase. Debe terminar con el aviso «QA 0012 después …».
do $$
declare cmd constant text:=$c$select public.generar_tareas_recurrentes((now() at time zone 'America/Santiago')::date)$c$;
begin
 if not exists(select 1 from pg_extension where extname='pg_cron') then raise exception 'QA_0012_SIN_PG_CRON';end if;
 if (select count(*) from cron.job where jobname like 'remo-recurrencia-%')<>2 then raise exception 'QA_0012_TRABAJOS';end if;
 if not exists(select 1 from cron.job where jobname='remo-recurrencia-0900-utc' and schedule='0 9 * * *' and command=cmd and active)
  or not exists(select 1 from cron.job where jobname='remo-recurrencia-1000-utc' and schedule='0 10 * * *' and command=cmd and active)
  then raise exception 'QA_0012_PROGRAMA';end if;
 raise notice 'QA 0012 después: pg_cron instalado y dos trabajos activos (09:00 y 10:00 UTC) con el comando exacto';
end $$;
