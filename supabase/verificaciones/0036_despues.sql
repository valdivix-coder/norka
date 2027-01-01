-- Después de 0036. Solo metadatos.
do $$declare f text;p oid;begin
 foreach f in array array['leer_anticipacion(uuid,uuid)','guardar_sugerencia(uuid,uuid,text,text,uuid,integer,text,text,text,date,integer,integer)',
  'aceptar_plan(uuid,uuid,text,uuid,integer,text,text,uuid,text,uuid,uuid,uuid,jsonb)','guardar_fecha_escolar(uuid,uuid,uuid,bigint,date,date)','plan_sigue_titular()'] loop
  p:=to_regprocedure('public.'||f);
  if p is null or (select prosecdef from pg_proc where oid=p) or not exists(select 1 from pg_proc where oid=p and proconfig @> array['search_path=""'])
   or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE') then raise exception 'QA_0036_FUNCION %',f;end if;
 end loop;
 if not exists(select 1 from pg_trigger where tgname='responsabilidades_plan_titular' and tgrelid='public.responsabilidades'::regclass and tgenabled='O') then raise exception 'QA_0036_DISPARADOR';end if;
 raise notice 'QA 0036: funciones, permisos y disparador aprobados';end $$;
