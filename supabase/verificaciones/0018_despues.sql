-- Solo metadatos. Termina sin error si funciones, permisos, RLS y la FK pendiente quedaron como se espera.
do $$
declare p oid; nombre text;
begin
 foreach nombre in array array['public.rut_valido(text)','public.vincular_ficha_pago(uuid,uuid,uuid,bigint,uuid)',
   'public.guardar_ficha_pago(uuid,uuid,uuid,bigint,jsonb,uuid,bigint)','public.registrar_pago(uuid,uuid,uuid,uuid,bigint,integer,uuid)'] loop
  p:=to_regprocedure(nombre);
  if p is null then raise exception 'QA_0018_FUNCION_AUSENTE %',nombre;end if;
  if (select prosecdef from pg_proc where oid=p) then raise exception 'QA_0018_DEFINER %',nombre;end if;
  if not (select proconfig @> array['search_path=""'] from pg_proc where oid=p) then raise exception 'QA_0018_SEARCH_PATH %',nombre;end if;
  if has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE')
   or not has_function_privilege('service_role',p,'EXECUTE') then raise exception 'QA_0018_PERMISOS %',nombre;end if;
  if exists(select 1 from pg_proc x cross join lateral aclexplode(coalesce(x.proacl,acldefault('f',x.proowner))) a
   where x.oid=p and a.grantee=0 and a.privilege_type='EXECUTE') then raise exception 'QA_0018_PUBLIC %',nombre;end if;
 end loop;
 foreach nombre in array array['public.fichas_de_pago','public.pagos'] loop
  if not (select relrowsecurity from pg_class where oid=nombre::regclass) or exists(select 1 from pg_policies where schemaname||'.'||tablename=nombre)
   or has_table_privilege('anon',nombre,'SELECT') or has_table_privilege('authenticated',nombre,'SELECT')
   or has_table_privilege('anon',nombre,'INSERT') or has_table_privilege('authenticated',nombre,'INSERT') then raise exception 'QA_0018_RLS %',nombre;end if;
 end loop;
 if has_table_privilege('service_role','public.pagos','UPDATE') or has_table_privilege('service_role','public.pagos','DELETE') then raise exception 'QA_0018_PAGOS_INMUTABLES';end if;
 if not exists(select 1 from pg_constraint where conname='responsabilidades_ficha_de_pago_fk' and conrelid='public.responsabilidades'::regclass and contype='f') then
  raise exception 'QA_0018_FK_AUSENTE';end if;
 raise notice 'QA 0018 después: cuatro funciones invoker con search_path vacío y solo para el servidor; RLS cerrada; pagos sin editar ni borrar; FK presente';
end $$;
