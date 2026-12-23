-- Antes de 0030: existe la función de 0004 con su orden original. Solo metadatos.
select to_regprocedure('public.color_integrante(uuid)') is not null as funcion_0004,
 position('for k in 1..8 loop' in (select prosrc from pg_proc where oid=to_regprocedure('public.color_integrante(uuid)')))>0 as orden_original;
