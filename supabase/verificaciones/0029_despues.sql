-- Después de 0029: tablas cerradas, funciones invoker con search_path vacío y solo para el servidor.
do $$declare p oid;t text;begin
 foreach t in array array['public.acuerdo_al_dia(uuid,jsonb)','public.proponer_acuerdo(uuid,uuid,uuid,jsonb)','public.responder_acuerdo(uuid,uuid,uuid,text)','public.leer_acuerdo(uuid,uuid)'] loop
  p:=to_regprocedure(t);
  if p is null or (select prosecdef from pg_proc where oid=p) or not exists(select 1 from pg_proc where oid=p and proconfig @> array['search_path=""'])
   or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE') then raise exception 'QA_0029_FUNCION %',t;end if;
 end loop;
 foreach t in array array['acuerdos','acuerdo_aceptaciones'] loop
  if not (select relrowsecurity from pg_class where oid=to_regclass('public.'||t)) or exists(select 1 from pg_policies where schemaname='public' and tablename=t)
   or has_table_privilege('anon','public.'||t,'SELECT,INSERT,UPDATE,DELETE') or has_table_privilege('authenticated','public.'||t,'SELECT,INSERT,UPDATE,DELETE')
   or has_table_privilege('service_role','public.'||t,'DELETE,TRUNCATE,TRIGGER,REFERENCES') then raise exception 'QA_0029_RLS %',t;end if;
 end loop;
 if has_table_privilege('service_role','public.acuerdo_aceptaciones','UPDATE') then raise exception 'QA_0029_ACEPTACIONES';end if;
 raise notice 'QA 0029: RLS cerrada, invoker, search_path vacío y privilegios mínimos aprobados';end $$;
