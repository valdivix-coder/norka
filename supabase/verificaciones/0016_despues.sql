do $$declare p oid:=to_regprocedure('public.proponer_objeto(uuid,uuid,text,uuid,bigint,uuid,uuid)');begin
 if p is null or (select prosecdef from pg_proc where oid=p) or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE') then raise exception 'QA_0016_PERMISOS';end if;
end $$;
