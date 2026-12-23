-- Antes de 0026: no existe nada de lo nuevo y sí todo lo que necesita. Solo metadatos.
select to_regprocedure('public.responder_propuesta(uuid,uuid,uuid,bigint,text,date,text)') is null as responder_ausente,
 to_regprocedure('public.leer_avisos(uuid,uuid)') is null and to_regprocedure('public.marcar_avisos(uuid,uuid,text,uuid[])') is null as avisos_ausentes,
 not exists(select 1 from pg_attribute where attrelid in (to_regclass('public.propuestas'),to_regclass('public.avisos')) and attname in ('respuesta_fecha','respuesta_nota','archivado_en') and not attisdropped) as columnas_ausentes,
 not exists(select 1 from pg_trigger where tgrelid=to_regclass('public.propuestas') and not tgisinternal) as sin_disparadores,
 to_regclass('public.avisos') is not null as avisos_0020,
 to_regprocedure('public.programar_recordatorios(timestamptz,uuid)') is not null as recordatorios_0013,
 exists(select 1 from pg_attribute where attrelid=to_regclass('public.responsabilidades') and attname='hora' and not attisdropped) as hora_0023;
