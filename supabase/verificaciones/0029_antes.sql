-- Antes de 0029: no existe nada de lo nuevo y sí todo lo que necesita. Solo metadatos.
select to_regclass('public.acuerdos') is null and to_regclass('public.acuerdo_aceptaciones') is null as tablas_ausentes,
 to_regprocedure('public.proponer_acuerdo(uuid,uuid,uuid,jsonb)') is null and to_regprocedure('public.responder_acuerdo(uuid,uuid,uuid,text)') is null
  and to_regprocedure('public.leer_acuerdo(uuid,uuid)') is null and to_regprocedure('public.acuerdo_al_dia(uuid,jsonb)') is null as funciones_ausentes,
 to_regprocedure('public.repartir_cuotas(uuid)') is not null as cuotas_0004,
 exists(select 1 from pg_attribute where attrelid=to_regclass('public.avisos') and attname='archivado_en' and not attisdropped) as avisos_0026;
