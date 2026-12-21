-- Después de 0025: RLS cerrada sin políticas, funciones invoker con search_path vacío y solo para el servidor.
do $$declare p oid;t text;begin
 foreach t in array array['public.sellar_examen(uuid,uuid,text,jsonb)','public.estado_sello_examen(uuid,uuid)','public.leer_sello_examen(uuid,uuid)','public.retirar_examen(uuid,uuid)'] loop
  p:=to_regprocedure(t);
  if p is null or (select prosecdef from pg_proc where oid=p) or not exists(select 1 from pg_proc where oid=p and proconfig @> array['search_path=""'])
   or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE') then raise exception 'QA_0025_FUNCION %',t;end if;
 end loop;
 p:=to_regprocedure('public.examen_frases_sellado()');
 if p is null or (select prosecdef from pg_proc where oid=p) or not exists(select 1 from pg_proc where oid=p and proconfig @> array['search_path=""'])
  or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or has_function_privilege('service_role',p,'EXECUTE') then raise exception 'QA_0025_DISPARADOR';end if;
 if not exists(select 1 from pg_trigger where tgrelid=to_regclass('public.examen_frases') and tgname='examen_frases_sellado' and tgenabled='O') then raise exception 'QA_0025_DISPARADOR_AUSENTE';end if;
 if not (select relrowsecurity from pg_class where oid=to_regclass('public.examen_sellos')) or exists(select 1 from pg_policies where schemaname='public' and tablename='examen_sellos')
  or has_table_privilege('anon','public.examen_sellos','SELECT,INSERT,UPDATE,DELETE') or has_table_privilege('authenticated','public.examen_sellos','SELECT,INSERT,UPDATE,DELETE')
  or has_table_privilege('service_role','public.examen_sellos','UPDATE,TRUNCATE,TRIGGER,REFERENCES') then raise exception 'QA_0025_PRIVILEGIOS';end if;
 raise notice 'QA 0025: RLS cerrada, invoker, search_path vacío, privilegios mínimos aprobados';end $$;
