do $$declare p oid;t text;begin
 foreach t in array array['public.aplicar_comprension_local(uuid,uuid,uuid,jsonb)','public.ajustar_resultado(uuid,uuid,text,uuid,bigint,jsonb,text[])','public.olvidar_pistas(uuid,uuid)'] loop
  p:=to_regprocedure(t);
  if p is null or (select prosecdef from pg_proc where oid=p) or not exists(select 1 from pg_proc where oid=p and proconfig @> array['search_path=""'])
   or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE') then raise exception 'QA_0021_FUNCION %',t;end if;
 end loop;
 if not (select relrowsecurity from pg_class where oid=to_regclass('public.pistas_ambito')) or exists(select 1 from pg_policies where schemaname='public' and tablename='pistas_ambito')
  or has_table_privilege('anon','public.pistas_ambito','SELECT,INSERT,UPDATE,DELETE') or has_table_privilege('authenticated','public.pistas_ambito','SELECT,INSERT,UPDATE,DELETE')
  or has_table_privilege('service_role','public.pistas_ambito','TRUNCATE,TRIGGER,REFERENCES') then raise exception 'QA_0021_PRIVILEGIOS';end if;
 raise notice 'QA 0021: RLS cerrada, invoker, search_path vacío, privilegios mínimos aprobados';end $$;
