-- Solo lectura, en Supabase. Debe terminar con el aviso «QA 0014 después …».
do $$
declare cmd constant text:=$c$select public.programar_recordatorios(now())$c$;
begin
 if (select count(*) from cron.job where jobname like 'remo-recordatorios-%')<>2 then raise exception 'QA_0014_TRABAJOS';end if;
 if not exists(select 1 from cron.job where jobname='remo-recordatorios-0905-utc' and schedule='5 9 * * *' and command=cmd and active)
  or not exists(select 1 from cron.job where jobname='remo-recordatorios-1005-utc' and schedule='5 10 * * *' and command=cmd and active)
  then raise exception 'QA_0014_PROGRAMA';end if;
 raise notice 'QA 0014 después: dos trabajos de recordatorios activos (09:05 y 10:05 UTC) con el comando exacto';
end $$;
