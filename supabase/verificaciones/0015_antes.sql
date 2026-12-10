-- Solo lectura y agregados, sin filas familiares. Debe dar: false|true|true|true.
select to_regprocedure('public.cambiar_tarea(uuid,uuid,uuid,bigint,text,date,time,text,text)') is not null as funcion_existe,
 to_regprocedure('public.programar_recordatorios(timestamptz,uuid)') is not null as requiere_0013,
 to_regclass('public.actividad') is not null as requiere_0007,
 (select count(*)=6 from information_schema.columns where table_schema='public' and table_name='tareas'
   and column_name in ('estado','plazo_fecha','plazo_hora','cerrada_por','cerrada_en','revision')) as columnas_tareas;
