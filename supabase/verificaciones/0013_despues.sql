do $$
declare f oid; g oid; h oid;
begin
 f:=to_regprocedure('public.recordatorios_por_defecto(text,date,time)');
 g:=to_regprocedure('public.programar_recordatorios(timestamptz,uuid)');
 h:=to_regprocedure('public.tareas_plazo_obligatorio()');
 if to_regclass('public.recordatorios') is null or f is null or g is null or h is null then raise exception 'QA_0013_OBJETOS_AUSENTES';end if;
 if to_regclass('public.recordatorios_vigentes_unicos') is null or to_regclass('public.recordatorios_pendientes_idx') is null then raise exception 'QA_0013_INDICES';end if;
 if not exists(select 1 from pg_index where indexrelid='public.recordatorios_vigentes_unicos'::regclass and indisunique and indpred is not null) then raise exception 'QA_0013_UNICO';end if;
 if not exists(select 1 from pg_trigger where tgname='tareas_plazo_obligatorio' and tgrelid='public.tareas'::regclass and not tgisinternal and tgenabled<>'D') then raise exception 'QA_0013_DISPARADOR';end if;
 if not (select relrowsecurity from pg_class where oid='public.recordatorios'::regclass) then raise exception 'QA_0013_RLS';end if;
 if has_table_privilege('anon','public.recordatorios','SELECT') or has_table_privilege('authenticated','public.recordatorios','SELECT')
  or not has_table_privilege('service_role','public.recordatorios','SELECT') then raise exception 'QA_0013_PERMISOS_TABLA';end if;
 if (select bool_or(prosecdef) from pg_proc where oid in (f,g,h)) then raise exception 'QA_0013_DEFINER';end if;
 if exists(select 1 from unnest(array[f,g]) o where has_function_privilege('anon',o,'EXECUTE') or has_function_privilege('authenticated',o,'EXECUTE') or not has_function_privilege('service_role',o,'EXECUTE')) then raise exception 'QA_0013_PERMISOS';end if;
 if exists(select 1 from pg_proc p cross join lateral aclexplode(coalesce(p.proacl,acldefault('f',p.proowner))) a where p.oid in (f,g,h) and a.grantee=0 and a.privilege_type='EXECUTE') then raise exception 'QA_0013_PUBLIC';end if;
 if exists(select 1 from pg_proc where oid in (f,g,h) and not (proconfig @> array['search_path=""'])) then raise exception 'QA_0013_SEARCH_PATH';end if;
 raise notice 'QA 0013 después: tabla, índices, disparador, funciones invoker, search_path, RLS y permisos aprobados';
end $$;
