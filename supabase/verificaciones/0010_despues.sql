do $$
declare f oid:=to_regprocedure('public.activar_plantilla(uuid,uuid,uuid,uuid,text,text,text,jsonb,integer,integer,text,uuid)');
begin
 if f is null or to_regclass('public.responsabilidades_plantilla_unica') is null then raise exception 'QA_0010_OBJETOS_AUSENTES';end if;
 if (select prosecdef from pg_proc where oid=f) then raise exception 'QA_0010_DEFINER';end if;
 if has_function_privilege('anon',f,'EXECUTE') or has_function_privilege('authenticated',f,'EXECUTE')
  or not has_function_privilege('service_role',f,'EXECUTE') then raise exception 'QA_0010_PERMISOS';end if;
 if exists(select 1 from pg_proc p cross join lateral aclexplode(coalesce(p.proacl,acldefault('f',p.proowner))) a
  where p.oid=f and a.grantee=0 and a.privilege_type='EXECUTE') then raise exception 'QA_0010_PUBLIC';end if;
 if not exists(select 1 from pg_index where indexrelid='public.responsabilidades_plantilla_unica'::regclass and indisunique and indpred is not null) then raise exception 'QA_0010_INDICE';end if;
 if exists(select 1 from pg_class where oid in ('public.responsabilidades'::regclass,'public.propuestas'::regclass,'public.actividad'::regclass) and not relrowsecurity) then raise exception 'QA_0010_RLS';end if;
 raise notice 'QA 0010 después: índice, función invoker, RLS y permisos aprobados';
end $$;
