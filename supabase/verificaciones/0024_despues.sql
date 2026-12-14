-- Después de 0024: RLS cerrada sin políticas, funciones invoker con search_path vacío y solo para el servidor.
do $$declare p oid;t text;begin
 foreach t in array array['public.cupo_examen(text)','public.guardar_frase_examen(uuid,uuid,text,text,text,jsonb)','public.leer_examen(uuid,uuid)','public.borrar_frase_examen(uuid,uuid,uuid)'] loop
  p:=to_regprocedure(t);
  if p is null or (select prosecdef from pg_proc where oid=p) or not exists(select 1 from pg_proc where oid=p and proconfig @> array['search_path=""'])
   or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE') then raise exception 'QA_0024_FUNCION %',t;end if;
 end loop;
 if not (select relrowsecurity from pg_class where oid=to_regclass('public.examen_frases')) or exists(select 1 from pg_policies where schemaname='public' and tablename='examen_frases')
  or has_table_privilege('anon','public.examen_frases','SELECT,INSERT,UPDATE,DELETE') or has_table_privilege('authenticated','public.examen_frases','SELECT,INSERT,UPDATE,DELETE')
  or has_table_privilege('service_role','public.examen_frases','UPDATE,TRUNCATE,TRIGGER,REFERENCES') then raise exception 'QA_0024_PRIVILEGIOS';end if;
 raise notice 'QA 0024: RLS cerrada, invoker, search_path vacío, privilegios mínimos aprobados';end $$;
