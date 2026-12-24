-- Antes de 0031: existen 0027 y 0029, y la lectura aún no incluye acuerdos. Solo metadatos.
select to_regprocedure('public.leer_pendientes_telefono(timestamptz)') is not null as avisos_0027,to_regclass('public.acuerdos') is not null as acuerdos_0029,
 position('acuerdo' in (select prosrc from pg_proc where oid=to_regprocedure('public.leer_pendientes_telefono(timestamptz)')))=0 as sin_acuerdos;
