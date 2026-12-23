-- Después de 0026: funciones invoker con search_path vacío y solo para el servidor; de un aviso solo cambian dos columnas.
do $$declare p oid;t text;c text;begin
 foreach t in array array['public.responder_propuesta(uuid,uuid,uuid,bigint,text,date,text)','public.leer_avisos(uuid,uuid)','public.marcar_avisos(uuid,uuid,text,uuid[])','public.avisar_propuesta()'] loop
  p:=to_regprocedure(t);
  if p is null or (select prosecdef from pg_proc where oid=p) or not exists(select 1 from pg_proc where oid=p and proconfig @> array['search_path=""'])
   or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE')
   or has_function_privilege('service_role',p,'EXECUTE') is distinct from (t<>'public.avisar_propuesta()') then raise exception 'QA_0026_FUNCION %',t;end if;
 end loop;
 if not exists(select 1 from pg_trigger where tgrelid='public.propuestas'::regclass and tgname='avisar_propuesta' and tgenabled='O') then raise exception 'QA_0026_DISPARADOR';end if;
 foreach t in array array['avisos','propuestas'] loop
  if not (select relrowsecurity from pg_class where oid=to_regclass('public.'||t)) or exists(select 1 from pg_policies where schemaname='public' and tablename=t)
   or has_table_privilege('anon','public.'||t,'SELECT,INSERT,UPDATE,DELETE') or has_table_privilege('authenticated','public.'||t,'SELECT,INSERT,UPDATE,DELETE') then raise exception 'QA_0026_RLS %',t;end if;
 end loop;
 if has_table_privilege('service_role','public.avisos','UPDATE,DELETE,TRUNCATE,TRIGGER,REFERENCES') then raise exception 'QA_0026_AVISOS';end if;
 for c in select attname from pg_attribute where attrelid='public.avisos'::regclass and attnum>0 and not attisdropped loop
  if has_column_privilege('service_role','public.avisos',c,'UPDATE') is distinct from (c in ('leido_en','archivado_en')) then raise exception 'QA_0026_COLUMNA %',c;end if;
 end loop;
 raise notice 'QA 0026: RLS cerrada, invoker, search_path vacío y privilegios mínimos aprobados';end $$;
