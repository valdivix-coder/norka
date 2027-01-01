-- Después de 0037. Solo metadatos.
do $$declare f text;p oid;begin
 foreach f in array array['leer_pendientes_telefono(timestamptz)','hay_envios_telefono(timestamptz)','leer_ajustes_avisos(uuid,uuid)','guardar_ajustes_avisos(uuid,uuid,jsonb)',
  'leer_anticipacion_dia(timestamptz)','guardar_sugerencias_nuevas(uuid,jsonb)'] loop
  p:=to_regprocedure('public.'||f);
  if p is null or (select prosecdef from pg_proc where oid=p) or not exists(select 1 from pg_proc where oid=p and proconfig @> array['search_path=""'])
   or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE') then raise exception 'QA_0037_FUNCION %',f;end if;
  if f not like '%anticipacion%' and position('sugerencia' in (select prosrc from pg_proc where oid=p))=0 then raise exception 'QA_0037_CUERPO %',f;end if;
 end loop;
 raise notice 'QA 0037: funciones y permisos aprobados';end $$;
