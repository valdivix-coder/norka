-- Después de 0039. Solo metadatos.
do $$declare f text;p oid;begin
 foreach f in array array['leer_fechas_clave(uuid,uuid)','activar_fecha_clave(uuid,uuid,uuid,boolean)','guardar_fecha_propia(uuid,uuid,uuid,bigint,text,jsonb,date,uuid)',
  'quitar_fecha_propia(uuid,uuid,uuid)','guardar_guion(uuid,uuid,uuid,bigint,jsonb)'] loop
  p:=to_regprocedure('public.'||f);
  if p is null or (select prosecdef from pg_proc where oid=p) or not exists(select 1 from pg_proc where oid=p and proconfig @> array['search_path=""'])
   or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE') then raise exception 'QA_0039_FUNCION %',f;end if;
 end loop;
 if has_table_privilege('anon','public.fechas_clave','SELECT,INSERT,UPDATE,DELETE') or has_table_privilege('authenticated','public.guiones','SELECT,INSERT,UPDATE,DELETE') then raise exception 'QA_0039_PERMISOS';end if;
 raise notice 'QA 0039: funciones y permisos aprobados';end $$;
