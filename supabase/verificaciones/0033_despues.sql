-- Después de 0033: columna nueva y funciones con los mismos permisos. Solo metadatos.
do $$declare p oid;t text;begin
 foreach t in array array['public.proponer_objeto(uuid,uuid,text,uuid,bigint,uuid,uuid)','public.responder_propuesta(uuid,uuid,uuid,bigint,text,date,text)'] loop
  p:=to_regprocedure(t);
  if p is null or (select prosecdef from pg_proc where oid=p) or not exists(select 1 from pg_proc where oid=p and proconfig @> array['search_path=""'])
   or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE')
   or position('plazo_al_responder' in (select prosrc from pg_proc where oid=p))=0 then raise exception 'QA_0033_FUNCION %',t;end if;
 end loop;
 if not exists(select 1 from pg_attribute where attrelid='public.propuestas'::regclass and attname='plazo_al_responder' and not attnotnull and not attisdropped)
  or not (select relrowsecurity from pg_class where oid='public.propuestas'::regclass)
  or has_table_privilege('anon','public.propuestas','SELECT,INSERT,UPDATE,DELETE') or has_table_privilege('authenticated','public.propuestas','SELECT,INSERT,UPDATE,DELETE') then raise exception 'QA_0033_TABLA';end if;
 raise notice 'QA 0033: columna, RLS, invoker, search_path vacío y privilegios aprobados';end $$;
