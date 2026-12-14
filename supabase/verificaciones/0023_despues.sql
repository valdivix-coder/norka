do $$declare p oid;t text;begin
 if not exists(select 1 from information_schema.columns where table_schema='public' and table_name='responsabilidades' and column_name='hora' and data_type='time without time zone' and is_nullable='YES')
  then raise exception 'QA_0023_COLUMNA';end if;
 foreach t in array array['public.aplicar_comprension_local(uuid,uuid,uuid,jsonb)','public.ajustar_resultado(uuid,uuid,text,uuid,bigint,jsonb,text[])',
  'public.generar_tareas_recurrentes(date,uuid)','public.gestionar_resultados_interpretados(uuid,uuid,uuid,jsonb,boolean)'] loop
  p:=to_regprocedure(t);
  if p is null or (select prosecdef from pg_proc where oid=p) or not exists(select 1 from pg_proc where oid=p and proconfig @> array['search_path=""'])
   or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE') then raise exception 'QA_0023_FUNCION %',t;end if;
 end loop;
 raise notice 'QA 0023: columna hora opcional, invoker, search_path vacío y execute solo service_role aprobados';end $$;
