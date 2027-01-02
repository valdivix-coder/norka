-- Después de 0042. Solo metadatos.
do $$declare f text;p oid;begin
 foreach f in array array['leer_casas(uuid,uuid)','corresponsable_de(uuid,uuid)','anotar_estadia(uuid,uuid,uuid)','guardar_casa(uuid,uuid,uuid,bigint,text)','quitar_casa(uuid,uuid,uuid)','elegir_casa(uuid,uuid,uuid,uuid)','guardar_estadia(uuid,uuid,uuid,bigint,date,uuid[])','cambiar_noches(uuid,uuid,uuid,uuid,date,date,uuid,text)','quitar_noches(uuid,uuid,uuid)','leer_avisos(uuid,uuid)'] loop
  p:=to_regprocedure('public.'||f);
  if p is null or (select prosecdef from pg_proc where oid=p) or not exists(select 1 from pg_proc where oid=p and proconfig @> array['search_path=""'])
   or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE') then raise exception 'QA_0042_FUNCION %',f;end if;
 end loop;
 if exists(select 1 from unnest(array['casas','estadias','estadia_excepciones']) x where not (select relrowsecurity from pg_class where oid=('public.'||x)::regclass) or has_table_privilege('anon','public.'||x,'SELECT') or has_table_privilege('authenticated','public.'||x,'SELECT') or not has_table_privilege('service_role','public.'||x,'SELECT,INSERT')) then raise exception 'QA_0042_TABLAS';end if;
 raise notice 'QA 0042: tablas, funciones y permisos aprobados';end $$;
