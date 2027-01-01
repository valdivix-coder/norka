-- Después de 0035. Solo metadatos: tablas cerradas, funciones invoker y cada familia con su catálogo, sin leer nombres.
do $$declare t text;p oid;f text;begin
 foreach t in array array['guiones','guion_pasos','fechas_clave','sugerencias'] loop
  if not (select relrowsecurity from pg_class where oid=('public.'||t)::regclass) or has_table_privilege('anon','public.'||t,'select') or has_table_privilege('authenticated','public.'||t,'select,insert,update,delete')
   or not has_table_privilege('service_role','public.'||t,'insert') then raise exception 'QA_0035_TABLA %',t;end if;
 end loop;
 if has_table_privilege('service_role','public.sugerencias','delete') or has_table_privilege('service_role','public.fechas_clave','truncate') then raise exception 'QA_0035_BORRADO';end if;
 foreach f in array array['sembrar_anticipacion(uuid)','fecha_de_cumpleanos()','anotar_cambio_titular()','inicializar_familia()'] loop
  p:=to_regprocedure('public.'||f);
  if p is null or (select prosecdef from pg_proc where oid=p) or not exists(select 1 from pg_proc where oid=p and proconfig @> array['search_path=""'])
   or has_function_privilege('anon',p,'EXECUTE') or has_function_privilege('authenticated',p,'EXECUTE') or not has_function_privilege('service_role',p,'EXECUTE') then raise exception 'QA_0035_FUNCION %',f;end if;
 end loop;
 if exists(select 1 from public.familias x where (select count(*) from public.guiones g where g.familia_id=x.id and clave is not null)<>13
  or (select count(*) from public.fechas_clave c where c.familia_id=x.id and clave is not null)<>11) then raise exception 'QA_0035_CATALOGO';end if;
 if exists(select 1 from public.integrantes i where not exists(select 1 from public.fechas_clave c where c.integrante_id=i.id))
  or exists(select 1 from public.personas_a_cargo i where tipo<>'hogar' and not exists(select 1 from public.fechas_clave c where c.persona_a_cargo_id=i.id)) then raise exception 'QA_0035_CUMPLEANOS';end if;
 raise notice 'QA 0035: tablas, permisos, funciones y catálogo aprobados';end $$;
