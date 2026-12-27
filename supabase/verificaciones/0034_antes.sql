-- Antes de 0034: existe la función de 0029, todavía sin descanso. Solo metadatos.
select to_regprocedure('public.proponer_acuerdo(uuid,uuid,uuid,jsonb)') is not null as proponer_0029,
 (select md5(prosrc) from pg_proc where oid=to_regprocedure('public.proponer_acuerdo(uuid,uuid,uuid,jsonb)')) as md5_proponer,
 (select position('ACUERDO_EN_PAUSA' in prosrc)=0 from pg_proc where oid=to_regprocedure('public.proponer_acuerdo(uuid,uuid,uuid,jsonb)')) as sin_descanso;
