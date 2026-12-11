-- GENERADO desde tests/arnes/casos-recurrencia.json por tests/arnes/recurrencia-sql.mjs. No editar a mano.
-- Conformidad del predicado SQL con el núcleo TypeScript: mismas fechas en la ventana de 14 días.
do $$
declare c record; obtenido date[];
begin
 for c in select * from (values
 ('diaria-14','{"tipo":"diaria","cada":1,"dias":[],"dia_mes":null}'::jsonb,'2026-12-10'::date,'2026-12-10'::date,array['2026-12-10'::date,'2026-12-11'::date,'2026-12-12'::date,'2026-12-13'::date,'2026-12-14'::date,'2026-12-15'::date,'2026-12-16'::date,'2026-12-17'::date,'2026-12-18'::date,'2026-12-19'::date,'2026-12-20'::date,'2026-12-21'::date,'2026-12-22'::date,'2026-12-23'::date]::date[]),
 ('diaria-cada-3','{"tipo":"diaria","cada":3,"dias":[]}'::jsonb,'2026-12-10'::date,'2026-12-11'::date,array['2026-12-13'::date,'2026-12-16'::date,'2026-12-19'::date,'2026-12-22'::date]::date[]),
 ('cada-n-cruza-anio','{"tipo":"cada_n","cada":2,"dias":[]}'::jsonb,'2026-12-31'::date,'2026-12-30'::date,array['2026-12-31'::date,'2027-01-02'::date,'2027-01-04'::date,'2027-01-06'::date,'2027-01-08'::date,'2027-01-10'::date,'2027-01-12'::date]::date[]),
 ('semanal-lunes-a-viernes','{"tipo":"semanal","cada":1,"dias":["lunes","martes","miércoles","jueves","viernes"],"dia_mes":null}'::jsonb,'2026-12-10'::date,'2026-12-10'::date,array['2026-12-10'::date,'2026-12-11'::date,'2026-12-14'::date,'2026-12-15'::date,'2026-12-16'::date,'2026-12-17'::date,'2026-12-18'::date,'2026-12-21'::date,'2026-12-22'::date,'2026-12-23'::date]::date[]),
 ('semanal-sabado-cada-2','{"tipo":"semanal","cada":2,"dias":["sábado"],"dia_mes":null}'::jsonb,'2026-12-10'::date,'2026-12-10'::date,array['2026-12-12'::date]::date[]),
 ('semanal-ancla-futura','{"tipo":"semanal","cada":1,"dias":["domingo"],"dia_mes":null}'::jsonb,'2026-12-13'::date,'2026-12-10'::date,array['2026-12-13'::date,'2026-12-20'::date]::date[]),
 ('semanal-cruza-anio','{"tipo":"semanal","cada":1,"dias":["jueves"],"dia_mes":null}'::jsonb,'2026-12-10'::date,'2026-12-28'::date,array['2026-12-31'::date,'2027-01-07'::date]::date[]),
 ('mensual-31-en-febrero','{"tipo":"mensual","cada":1,"dias":[],"dia_mes":31}'::jsonb,'2026-01-15'::date,'2027-02-20'::date,array['2027-02-28'::date]::date[]),
 ('mensual-31-en-enero','{"tipo":"mensual","cada":1,"dias":[],"dia_mes":31}'::jsonb,'2026-01-01'::date,'2027-01-25'::date,array['2027-01-31'::date]::date[]),
 ('mensual-30-en-abril','{"tipo":"mensual","cada":1,"dias":[],"dia_mes":30}'::jsonb,'2026-01-01'::date,'2027-04-25'::date,array['2027-04-30'::date]::date[]),
 ('mensual-29-bisiesto','{"tipo":"mensual","cada":1,"dias":[],"dia_mes":29}'::jsonb,'2027-12-01'::date,'2028-02-20'::date,array['2028-02-29'::date]::date[]),
 ('mensual-cada-2-mes-impar','{"tipo":"mensual","cada":2,"dias":[],"dia_mes":5}'::jsonb,'2026-12-10'::date,'2027-01-01'::date,array[]::date[]),
 ('mensual-cada-2-mes-par','{"tipo":"mensual","cada":2,"dias":[],"dia_mes":5}'::jsonb,'2026-12-10'::date,'2027-02-01'::date,array['2027-02-05'::date]::date[]),
 ('mensual-antes-del-ancla','{"tipo":"mensual","cada":1,"dias":[],"dia_mes":5}'::jsonb,'2026-12-10'::date,'2026-12-01'::date,array[]::date[]),
 ('anual-29-feb-no-bisiesto','{"tipo":"anual","cada":1,"dias":[],"dia_mes":29,"mes":2}'::jsonb,'2026-01-01'::date,'2027-02-20'::date,array['2027-02-28'::date]::date[]),
 ('anual-29-feb-bisiesto','{"tipo":"anual","cada":1,"dias":[],"dia_mes":29,"mes":2}'::jsonb,'2026-01-01'::date,'2028-02-20'::date,array['2028-02-29'::date]::date[]),
 ('anual-cada-2-anio-impar','{"tipo":"anual","cada":2,"dias":[],"dia_mes":15,"mes":3}'::jsonb,'2026-01-01'::date,'2027-03-10'::date,array[]::date[]),
 ('anual-cada-2-anio-par','{"tipo":"anual","cada":2,"dias":[],"dia_mes":15,"mes":3}'::jsonb,'2026-01-01'::date,'2028-03-10'::date,array['2028-03-15'::date]::date[]),
 ('inicio-explicito','{"tipo":"diaria","cada":7,"dias":[],"inicio":"2026-12-12"}'::jsonb,'2026-12-01'::date,'2026-12-10'::date,array['2026-12-12'::date,'2026-12-19'::date]::date[]),
 ('catalogo-semanal-sin-dias','{"tipo":"semanal","cada":1,"dias":[],"dia_mes":null}'::jsonb,'2026-12-10'::date,'2026-12-10'::date,array[]::date[]),
 ('catalogo-mensual-sin-dia','{"tipo":"mensual","cada":1,"dias":[],"dia_mes":null}'::jsonb,'2026-12-10'::date,'2026-12-10'::date,array[]::date[]),
 ('catalogo-anual-sin-mes','{"tipo":"anual","cada":1,"dias":[],"dia_mes":null}'::jsonb,'2026-12-10'::date,'2026-12-10'::date,array[]::date[]),
 ('anual-sin-mes-con-dia','{"tipo":"anual","cada":1,"dias":[],"dia_mes":10}'::jsonb,'2026-12-10'::date,'2026-12-10'::date,array[]::date[]),
 ('invalida-cada-0','{"tipo":"diaria","cada":0,"dias":[]}'::jsonb,'2026-12-10'::date,'2026-12-10'::date,array[]::date[]),
 ('invalida-tipo','{"tipo":"quincenal","cada":1,"dias":[]}'::jsonb,'2026-12-10'::date,'2026-12-10'::date,array[]::date[]),
 ('invalida-dia-mes-32','{"tipo":"mensual","cada":1,"dias":[],"dia_mes":32}'::jsonb,'2026-12-10'::date,'2026-12-10'::date,array[]::date[])
 ) as v(id,rec,ancla,hoy,esperado) loop
  select coalesce(array_agg(d::date order by d),'{}') into obtenido
   from generate_series(c.hoy,c.hoy+13,interval '1 day') d where public.es_ocurrencia(c.rec,c.ancla,d::date);
  if obtenido is distinct from c.esperado then raise exception 'QA_0011_CONFORMIDAD % esperado % obtenido %',c.id,c.esperado,obtenido; end if;
 end loop;
 raise notice 'QA 0011 conformidad: % casos idénticos al núcleo',26;
end $$;
