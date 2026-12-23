-- Antes de 0027: no existe nada de lo nuevo y sí lo que necesita. Solo metadatos.
select to_regclass('public.suscripciones_push') is null and to_regclass('public.envios_telefono') is null as tablas_ausentes,
 not exists(select 1 from pg_proc where pronamespace='public'::regnamespace and proname in ('guardar_suscripcion','quitar_suscripcion','leer_ajustes_avisos','guardar_ajustes_avisos','leer_pendientes_telefono','reservar_envio','cerrar_envio','hay_envios_telefono')) as funciones_ausentes,
 not exists(select 1 from pg_attribute where attrelid=to_regclass('public.preferencias') and attname in ('hora_tu_semana','max_avisos_dia','permiso_avisos_visto_en') and not attisdropped) as columnas_ausentes,
 to_regclass('public.preferencias') is not null and to_regclass('public.sesiones') is not null as base_0003,
 to_regprocedure('public.recordatorios_por_defecto(text,date,time)') is not null as recordatorios_0013,
 exists(select 1 from pg_attribute where attrelid=to_regclass('public.avisos') and attname='archivado_en' and not attisdropped) as avisos_0026;
