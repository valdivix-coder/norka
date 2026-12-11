do $$declare p oid:=to_regprocedure('public.editar_familia(uuid,uuid,text,uuid,bigint,jsonb)');begin
 if p is null or (select prosecdef from pg_proc where oid=p) or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE') then raise exception 'QA_0017_PERMISOS';end if;
 if not (select relrowsecurity from pg_class where oid='public.plantillas_familia'::regclass) or exists(select 1 from pg_policies where schemaname='public' and tablename='plantillas_familia') or has_table_privilege('anon','public.plantillas_familia','SELECT') or has_table_privilege('authenticated','public.plantillas_familia','SELECT') then raise exception 'QA_0017_RLS';end if;
 if position('nombre_base=p_ambito' in pg_get_functiondef('public.activar_plantilla(uuid,uuid,uuid,uuid,text,text,text,jsonb,integer,integer,text,uuid)'::regprocedure))=0 then raise exception 'QA_0017_AMBITO_ESTABLE';end if;
 p:=to_regprocedure('public.activar_plantilla_propia(uuid,uuid,uuid,uuid,uuid,text,uuid)');
 if p is null or (select prosecdef from pg_proc where oid=p) or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE') then raise exception 'QA_0017_PROPIA_PERMISOS';end if;
 p:=to_regprocedure('public.recuperar_archivo(uuid,uuid,text,uuid,bigint)');
 if p is null or (select prosecdef from pg_proc where oid=p) or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE') then raise exception 'QA_0017_RECUPERAR_PERMISOS';end if;
 raise notice 'QA 0017: función invoker, permisos, RLS cerrada y ámbito estable aprobados';end $$;
