do $$declare t text;p oid:=to_regprocedure('public.pedir_telefono(uuid,uuid,uuid,uuid)');begin
 if p is null or (select prosecdef from pg_proc where oid=p) or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE') then raise exception 'QA_0020_FUNCION';end if;
 foreach t in array array['avisos','pedidos_telefono'] loop
 if not (select relrowsecurity from pg_class where oid=to_regclass('public.'||t)) or exists(select 1 from pg_policies where schemaname='public' and tablename=t) or has_table_privilege('anon','public.'||t,'SELECT,INSERT,UPDATE,DELETE') or has_table_privilege('authenticated','public.'||t,'SELECT,INSERT,UPDATE,DELETE') or has_table_privilege('service_role','public.'||t,'UPDATE,DELETE,TRUNCATE,TRIGGER,REFERENCES') then raise exception 'QA_0020_PRIVILEGIOS';end if;end loop;
 raise notice 'QA 0020: RLS cerrada, invoker, privilegios mínimos aprobados';end $$;
