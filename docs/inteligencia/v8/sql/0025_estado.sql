-- Estado de 0025, solo catálogo: no lee ni cuenta filas del examen. Sirve antes y después de cada llamada.
with e as (select
 (to_regclass('public.examen_sellos') is not null)::int as tabla,
 (select count(*) from pg_proc where pronamespace='public'::regnamespace and proname in ('sellar_examen','estado_sello_examen','leer_sello_examen','retirar_examen','examen_frases_sellado')) as funciones,
 (select count(*) from pg_trigger where tgrelid='public.examen_frases'::regclass and not tgisinternal) as disparadores,
 (select count(*) from supabase_migrations.schema_migrations where name like '%0025%' or name like '%examen_sello%') as historial,
 (select count(*) from pg_stat_activity where datname=current_database() and pid<>pg_backend_pid() and backend_type='client backend' and xact_start<clock_timestamp()-interval '10 seconds')
 +(select count(*) from pg_locks where relation='public.examen_frases'::regclass and pid<>pg_backend_pid() and mode in ('ShareRowExclusiveLock','ExclusiveLock','AccessExclusiveLock')) as en_curso,
 pg_has_role(current_user,'pg_read_all_stats','USAGE') as ve_sesiones)
select case
 when not ve_sesiones then 'SIN_PERMISO_PARA_VER_SESIONES'
 when en_curso>0 then 'EN_CURSO'
 when (tabla,funciones,disparadores,historial)=(0,0,0,0) then 'LIMPIO'
 when (tabla,funciones,disparadores,historial)=(1,5,1,1) then 'APLICADA'
 else 'PARCIAL' end as estado,* from e;
