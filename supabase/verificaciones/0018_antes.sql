-- Solo metadatos y conteos; no muestra familias, ids, nombres ni datos bancarios.
-- Debe dar una fila: true|true|true|0|true|true.
select to_regclass('public.fichas_de_pago') is null as tabla_fichas_ausente,
 to_regclass('public.pagos') is null as tabla_pagos_ausente,
 to_regprocedure('public.registrar_pago(uuid,uuid,uuid,uuid,bigint,integer,uuid)') is null as funcion_ausente,
 (select count(*) from public.responsabilidades where ficha_de_pago_id is not null) as responsabilidades_con_ficha,
 to_regprocedure('public.programar_recordatorios(timestamptz,uuid)') is not null as requiere_0013,
 to_regclass('public.actividad') is not null as requiere_0007;
