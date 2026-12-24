-- Después de 0031: invoker, search_path vacío, solo para el servidor y con acuerdos. Solo metadatos.
do $$declare p oid:=to_regprocedure('public.leer_pendientes_telefono(timestamptz)');begin
 if p is null or (select prosecdef or provolatile<>'s' from pg_proc where oid=p) or not exists(select 1 from pg_proc where oid=p and proconfig @> array['search_path=""'])
  or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE')
  or position('acuerdo_vigente' in (select prosrc from pg_proc where oid=p))=0 then raise exception 'QA_0031_FUNCION';end if;
 raise notice 'QA 0031: lectura con acuerdos, invoker, search_path vacío y privilegios aprobados';end $$;
