do $$
declare f oid; g oid;
begin
 f:=to_regprocedure('public.es_ocurrencia(jsonb,date,date)');
 g:=to_regprocedure('public.generar_tareas_recurrentes(date,uuid)');
 if f is null or g is null or to_regclass('public.tareas_ocurrencia_unica') is null then raise exception 'QA_0011_OBJETOS_AUSENTES';end if;
 if not exists(select 1 from information_schema.columns where table_schema='public' and table_name='tareas' and column_name='ocurrencia' and data_type='date') then raise exception 'QA_0011_COLUMNA';end if;
 if (select bool_or(prosecdef) from pg_proc where oid in (f,g)) then raise exception 'QA_0011_DEFINER';end if;
 if exists(select 1 from unnest(array[f,g]) o where has_function_privilege('anon',o,'EXECUTE') or has_function_privilege('authenticated',o,'EXECUTE') or not has_function_privilege('service_role',o,'EXECUTE')) then raise exception 'QA_0011_PERMISOS';end if;
 if exists(select 1 from pg_proc p cross join lateral aclexplode(coalesce(p.proacl,acldefault('f',p.proowner))) a where p.oid in (f,g) and a.grantee=0 and a.privilege_type='EXECUTE') then raise exception 'QA_0011_PUBLIC';end if;
 if not exists(select 1 from pg_index where indexrelid='public.tareas_ocurrencia_unica'::regclass and indisunique and indpred is not null) then raise exception 'QA_0011_INDICE';end if;
 if not (select relrowsecurity from pg_class where oid='public.tareas'::regclass) then raise exception 'QA_0011_RLS';end if;
 if exists(select 1 from pg_proc where oid in (f,g) and not (proconfig @> array['search_path=""'])) then raise exception 'QA_0011_SEARCH_PATH';end if;
 raise notice 'QA 0011 después: columna, índice, funciones invoker, search_path, RLS y permisos aprobados';
end $$;
