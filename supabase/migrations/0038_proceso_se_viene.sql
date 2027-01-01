-- 5.4 · Proceso diario de «Se viene», a las 06:00 de Santiago (§6.9). Requiere 0028 y 0037. Solo Supabase; la CI aislada lo omite.
-- Una llamada al día, y solo si alguna persona tiene avisos activos. El horario de invierno y el de verano caen en 10 y 9 UTC.
select cron.schedule('remo-se-viene','0 9,10 * * *',$$
 select net.http_post(url:=u.decrypted_secret,body:='{"proceso":"se_viene"}'::jsonb,
  headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||s.decrypted_secret),timeout_milliseconds:=20000)
 from vault.decrypted_secrets u join vault.decrypted_secrets s on s.name='remo_avisos_secreto'
 where u.name='remo_avisos_url' and extract(hour from now() at time zone 'America/Santiago')=6 and exists(select 1 from public.suscripciones_push)$$);
-- Vuelta atrás: select cron.unschedule('remo-se-viene');
