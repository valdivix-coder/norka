-- Agregados de integridad únicamente; no muestra familias, ids ni nombres.
select count(*) as grupos_base_duplicados from (select 1 from public.ambitos where nombre in ('Salud','Colegio','Pagos y finanzas','Crianza diaria','Hogar','Mascotas','Trámites','Compras') group by familia_id,nombre having count(*)>1) q;
select to_regclass('public.plantillas_familia') is null as tabla_ausente,to_regprocedure('public.editar_familia(uuid,uuid,text,uuid,bigint,jsonb)') is null as funcion_ausente;

select count(*) as columnas_nuevas_presentes from information_schema.columns where table_schema='public' and ((table_name in ('responsabilidades','tareas','ambitos','plantillas_familia') and column_name='archivada_en') or (table_name='ambitos' and column_name in ('archivada','nombre_base')));
