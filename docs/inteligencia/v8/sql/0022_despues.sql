do $$declare p oid;t text;begin
 foreach t in array array['public.clave_apodo(text)','public.guardar_apodos(uuid,uuid,uuid,uuid,text[])'] loop
  p:=to_regprocedure(t);
  if p is null or (select prosecdef from pg_proc where oid=p) or not exists(select 1 from pg_proc where oid=p and proconfig @> array['search_path=""'])
   or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE') then raise exception 'QA_0022_FUNCION %',t;end if;
 end loop;
 if not (select relrowsecurity from pg_class where oid=to_regclass('public.apodos')) or exists(select 1 from pg_policies where schemaname='public' and tablename='apodos')
  or has_table_privilege('anon','public.apodos','SELECT,INSERT,UPDATE,DELETE') or has_table_privilege('authenticated','public.apodos','SELECT,INSERT,UPDATE,DELETE')
  or has_table_privilege('service_role','public.apodos','UPDATE,TRUNCATE,TRIGGER,REFERENCES') then raise exception 'QA_0022_PRIVILEGIOS';end if;
 raise notice 'QA 0022: RLS cerrada, invoker, search_path vacío, privilegios mínimos aprobados';end $$;
