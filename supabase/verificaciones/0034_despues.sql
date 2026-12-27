-- Después de 0034: misma función con los mismos permisos. Solo metadatos.
do $$declare p oid:=to_regprocedure('public.proponer_acuerdo(uuid,uuid,uuid,jsonb)');begin
 if p is null or (select prosecdef from pg_proc where oid=p) or not exists(select 1 from pg_proc where oid=p and proconfig @> array['search_path=""'])
  or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE')
  or position('ACUERDO_EN_PAUSA' in (select prosrc from pg_proc where oid=p))=0 then raise exception 'QA_0034_FUNCION';end if;
 raise notice 'QA 0034: descanso, invoker, search_path vacío y privilegios aprobados';end $$;
