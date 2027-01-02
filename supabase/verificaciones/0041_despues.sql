-- Después de 0041. Solo metadatos.
do $$declare f text;p oid;begin
 foreach f in array array['leer_ayudas(uuid,uuid)','guardar_ayuda(uuid,uuid,text,text,uuid,integer,text,text,text,date,integer,integer)','completar_cumpleanos(uuid,uuid,text,uuid,integer,integer)'] loop
  p:=to_regprocedure('public.'||f);
  if p is null or (select prosecdef from pg_proc where oid=p) or not exists(select 1 from pg_proc where oid=p and proconfig @> array['search_path=""'])
   or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE') then raise exception 'QA_0041_FUNCION %',f;end if;
 end loop;
 raise notice 'QA 0041: funciones y permisos aprobados';end $$;
