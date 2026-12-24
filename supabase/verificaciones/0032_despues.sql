-- Después de 0032: columnas nuevas y funciones con los mismos permisos. Solo metadatos.
do $$declare p oid;t text;begin
 foreach t in array array['public.leer_avisos(uuid,uuid)','public.marcar_avisos(uuid,uuid,text,uuid[])'] loop
  p:=to_regprocedure(t);
  if p is null or (select prosecdef from pg_proc where oid=p) or not exists(select 1 from pg_proc where oid=p and proconfig @> array['search_path=""'])
   or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE')
   or position('public.recordatorios' in (select prosrc from pg_proc where oid=p))=0 then raise exception 'QA_0032_FUNCION %',t;end if;
 end loop;
 if (select count(*) from pg_attribute where attrelid='public.recordatorios'::regclass and attname in ('leido_en','archivado_en') and not attnotnull and not attisdropped)<>2
  or not (select relrowsecurity from pg_class where oid='public.recordatorios'::regclass)
  or has_table_privilege('anon','public.recordatorios','SELECT,INSERT,UPDATE,DELETE') or has_table_privilege('authenticated','public.recordatorios','SELECT,INSERT,UPDATE,DELETE') then raise exception 'QA_0032_TABLA';end if;
 raise notice 'QA 0032: columnas, RLS, invoker, search_path vacío y privilegios aprobados';end $$;
