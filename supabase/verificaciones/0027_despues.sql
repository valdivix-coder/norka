-- Después de 0027: funciones invoker con search_path vacío y tablas cerradas; solo el servidor.
do $$declare p oid;t text;n integer:=0;begin
 for p in select oid from pg_proc where pronamespace='public'::regnamespace and proname in ('guardar_suscripcion','quitar_suscripcion','leer_ajustes_avisos','guardar_ajustes_avisos','leer_pendientes_telefono','reservar_envio','cerrar_envio','hay_envios_telefono') loop
  n:=n+1;
  if (select prosecdef from pg_proc where oid=p) or not exists(select 1 from pg_proc where oid=p and proconfig @> array['search_path=""'])
   or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE') then raise exception 'QA_0027_FUNCION %',p::regprocedure;end if;
 end loop;
 if n<>8 then raise exception 'QA_0027_FUNCIONES %',n;end if;
 foreach t in array array['suscripciones_push','envios_telefono'] loop
  if not (select relrowsecurity from pg_class where oid=to_regclass('public.'||t)) or exists(select 1 from pg_policies where schemaname='public' and tablename=t)
   or has_table_privilege('anon','public.'||t,'SELECT,INSERT,UPDATE,DELETE') or has_table_privilege('authenticated','public.'||t,'SELECT,INSERT,UPDATE,DELETE') then raise exception 'QA_0027_RLS %',t;end if;
 end loop;
 if has_table_privilege('service_role','public.envios_telefono','DELETE,TRUNCATE') then raise exception 'QA_0027_ENVIOS';end if;
 raise notice 'QA 0027: RLS cerrada, invoker, search_path vacío y privilegios mínimos aprobados';end $$;
