-- Después de 0030: mismo contrato, invoker, search_path vacío y solo para el servidor. Solo metadatos.
do $$declare p oid:=to_regprocedure('public.color_integrante(uuid)');begin
 if p is null or (select prosecdef from pg_proc where oid=p) or not exists(select 1 from pg_proc where oid=p and proconfig @> array['search_path=""'])
  or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE')
  or position('array[7,4,5,6,8,3,2,1]' in (select prosrc from pg_proc where oid=p))=0 then raise exception 'QA_0030_FUNCION';end if;
 raise notice 'QA 0030: orden nuevo, invoker, search_path vacío y privilegios aprobados';end $$;
