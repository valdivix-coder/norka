-- Antes de 0041. Solo metadatos; todo debe ser true.
select to_regprocedure('public.guardar_sugerencia(uuid,uuid,text,text,uuid,integer,text,text,text,date,integer,integer)') is not null as con_0036,
 to_regprocedure('public.clave_apodo(text)') is not null as con_0022,to_regprocedure('public.leer_ayudas(uuid,uuid)') is null as sin_lectura,
 to_regprocedure('public.guardar_ayuda(uuid,uuid,text,text,uuid,integer,text,text,text,date,integer,integer)') is null as sin_respuesta,
 exists(select 1 from information_schema.columns where table_schema='public' and table_name='responsabilidades' and column_name='titular_desde') as con_0035;
