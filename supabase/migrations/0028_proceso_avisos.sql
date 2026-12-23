-- 4.3 · Proceso de cada minuto (§9.2.16). Requiere 0027. Solo Supabase (pg_cron, pg_net y Vault); la CI aislada lo omite.
-- Antes de aplicarla deben existir en Vault, creados a mano y nunca en el repositorio:
--   remo_avisos_url (https://…/api/avisos/enviar) y remo_avisos_secreto (igual a AVISOS_SECRETO del servidor).
-- La revisión ocurre dentro de la base. Solo si hay algo que enviar ahora se llama al servidor.
create extension if not exists pg_net;
select cron.schedule('remo-avisos-telefono','* * * * *',$$
 select net.http_post(url:=u.decrypted_secret,body:='{}'::jsonb,
  headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||s.decrypted_secret),timeout_milliseconds:=20000)
 from vault.decrypted_secrets u join vault.decrypted_secrets s on s.name='remo_avisos_secreto'
 where u.name='remo_avisos_url' and public.hay_envios_telefono(now())$$);
-- El historial de pg_cron no se limpia solo: se conserva una semana de este trabajo.
select cron.schedule('remo-avisos-historial','20 8 * * *',$$
 delete from cron.job_run_details d using cron.job j where j.jobid=d.jobid and j.jobname='remo-avisos-telefono' and d.end_time<now()-interval '7 days'$$);
-- Vuelta atrás: select cron.unschedule('remo-avisos-telefono'); select cron.unschedule('remo-avisos-historial');
