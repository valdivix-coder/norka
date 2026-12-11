do $$
declare f oid;
begin
 f:=to_regprocedure('public.cambiar_tarea(uuid,uuid,uuid,bigint,text,date,time,text,text)');
 if f is null then raise exception 'QA_0015_FUNCION_AUSENTE';end if;
 if (select prosecdef from pg_proc where oid=f) then raise exception 'QA_0015_DEFINER';end if;
 if not (select proconfig @> array['search_path=""'] from pg_proc where oid=f) then raise exception 'QA_0015_SEARCH_PATH';end if;
 if has_function_privilege('anon',f,'EXECUTE') or has_function_privilege('authenticated',f,'EXECUTE')
  or not has_function_privilege('service_role',f,'EXECUTE') then raise exception 'QA_0015_PERMISOS';end if;
 if exists(select 1 from pg_proc p cross join lateral aclexplode(coalesce(p.proacl,acldefault('f',p.proowner))) a
  where p.oid=f and a.grantee=0 and a.privilege_type='EXECUTE') then raise exception 'QA_0015_PUBLIC';end if;
 raise notice 'QA 0015 después: función invoker, search_path vacío y permisos solo para el servidor aprobados';
end $$;
