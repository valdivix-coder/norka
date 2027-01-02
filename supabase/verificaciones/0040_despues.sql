-- Después de 0040. Solo metadatos.
do $$declare f text;p oid;begin
 foreach f in array array['recordatorios_de_tarea(text,date,time,boolean)','programar_recordatorios(timestamptz,uuid)','leer_avisos(uuid,uuid)','leer_pendientes_telefono(timestamptz)','leer_seguimiento(uuid,uuid)','crear_proxima(uuid,uuid,uuid,uuid,date)'] loop
  p:=to_regprocedure('public.'||f);
  if p is null or (select prosecdef from pg_proc where oid=p) or not exists(select 1 from pg_proc where oid=p and proconfig @> array['search_path=""'])
   or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE') then raise exception 'QA_0040_FUNCION %',f;end if;
 end loop;
 if not exists(select 1 from pg_constraint where conname='recordatorios_regla_check' and pg_get_constraintdef(oid) like '%pedir_hora%')
  or not exists(select 1 from information_schema.columns where table_schema='public' and table_name='tareas' and column_name='pedir_hora' and is_nullable='NO') then raise exception 'QA_0040_COLUMNA';end if;
 raise notice 'QA 0040: funciones y permisos aprobados';end $$;
