-- Antes de 0033: existen 0016 y 0026, y falta la columna. Solo metadatos.
select to_regprocedure('public.proponer_objeto(uuid,uuid,text,uuid,bigint,uuid,uuid)') is not null as proponer_0016,
 to_regprocedure('public.responder_propuesta(uuid,uuid,uuid,bigint,text,date,text)') is not null as responder_0026,
 (select md5(prosrc) from pg_proc where oid=to_regprocedure('public.proponer_objeto(uuid,uuid,text,uuid,bigint,uuid,uuid)')) as md5_proponer,
 (select md5(prosrc) from pg_proc where oid=to_regprocedure('public.responder_propuesta(uuid,uuid,uuid,bigint,text,date,text)')) as md5_responder,
 not exists(select 1 from pg_attribute where attrelid='public.propuestas'::regclass and attname='plazo_al_responder' and not attisdropped) as sin_columna;
