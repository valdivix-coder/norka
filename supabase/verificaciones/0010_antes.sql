-- Solo lectura, sin identificadores ni datos de familias. Etapa B: debe dar 0/true/true.
select count(*) as grupos_duplicados from (
 select 1 from public.responsabilidades where plantilla is not null and estado<>'archivada'
 group by familia_id,persona_a_cargo_id,plantilla having count(*)>1
) d;
select to_regclass('public.responsabilidades_plantilla_unica') is null as indice_ausente,
 to_regprocedure('public.activar_plantilla(uuid,uuid,uuid,uuid,text,text,text,jsonb,integer,integer,text,uuid)') is null as funcion_ausente;
