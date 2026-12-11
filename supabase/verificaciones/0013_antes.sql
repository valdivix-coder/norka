-- Solo lectura y agregados, sin filas familiares. Debe dar: false|false|0|true.
select to_regclass('public.recordatorios') is not null as tabla_existe,
 to_regprocedure('public.programar_recordatorios(timestamptz,uuid)') is not null as programador_existe,
 (select count(*) from public.tareas t join public.ambitos a on a.familia_id=t.familia_id and a.id=t.ambito_id
   where a.exige_plazo and t.plazo_fecha is null and not t.por_revisar and t.estado in ('pendiente','pospuesta')) as tareas_incompatibles,
 to_regprocedure('public.generar_tareas_recurrentes(date,uuid)') is not null as requiere_0011;
