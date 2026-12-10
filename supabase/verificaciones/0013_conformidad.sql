-- GENERADO desde tests/arnes/casos-recordatorios.json por tests/arnes/recordatorios-sql.mjs. No editar a mano.
-- Conformidad de public.recordatorios_por_defecto con el núcleo TypeScript: mismas reglas e instantes.
do $$
declare c record; obtenido text;
begin
 for c in select * from (values
 ('pagos-verano','Pagos y finanzas'::text,'2026-12-15'::date,null::time,'pagos_3_dias@2026-12-12T12:00:00.000Z pagos_dia@2026-12-15T12:00:00.000Z'::text),
 ('pagos-invierno-con-hora-ignorada','Pagos y finanzas'::text,'2026-07-15'::date,'14:00'::time,'pagos_3_dias@2026-07-12T13:00:00.000Z pagos_dia@2026-07-15T13:00:00.000Z'::text),
 ('pagos-cruza-adelanto-septiembre','Pagos y finanzas'::text,'2026-09-08'::date,null::time,'pagos_3_dias@2026-09-05T13:00:00.000Z pagos_dia@2026-09-08T12:00:00.000Z'::text),
 ('pagos-cruza-atraso-abril','Pagos y finanzas'::text,'2026-04-06'::date,null::time,'pagos_3_dias@2026-04-03T12:00:00.000Z pagos_dia@2026-04-06T13:00:00.000Z'::text),
 ('pagos-cruza-anio','Pagos y finanzas'::text,'2027-01-02'::date,null::time,'pagos_3_dias@2026-12-30T12:00:00.000Z pagos_dia@2027-01-02T12:00:00.000Z'::text),
 ('salud-verano-sin-hora','Salud'::text,'2026-12-15'::date,null::time,'dia_plazo@2026-12-15T11:00:00.000Z'::text),
 ('salud-invierno-sin-hora','Salud'::text,'2026-07-15'::date,null::time,'dia_plazo@2026-07-15T12:00:00.000Z'::text),
 ('sin-ambito-sin-hora',null::text,'2026-12-15'::date,null::time,'dia_plazo@2026-12-15T11:00:00.000Z'::text),
 ('hora-antes-verano','Hogar'::text,'2026-12-15'::date,'18:30'::time,'hora_antes@2026-12-15T20:30:00.000Z'::text),
 ('hora-antes-invierno','Colegio'::text,'2026-06-10'::date,'10:00'::time,'hora_antes@2026-06-10T13:00:00.000Z'::text),
 ('hora-antes-madrugada-dia-anterior','Hogar'::text,'2026-12-15'::date,'00:30'::time,'hora_antes@2026-12-15T02:30:00.000Z'::text),
 ('hora-inexistente-adelanto','Hogar'::text,'2026-09-06'::date,'00:30'::time,'hora_antes@2026-09-06T03:30:00.000Z'::text),
 ('hora-tras-adelanto','Hogar'::text,'2026-09-06'::date,'01:00'::time,'hora_antes@2026-09-06T03:00:00.000Z'::text),
 ('hora-repetida-atraso','Hogar'::text,'2026-04-04'::date,'23:30'::time,'hora_antes@2026-04-05T02:30:00.000Z'::text),
 ('hora-antes-del-atraso','Hogar'::text,'2026-04-04'::date,'22:30'::time,'hora_antes@2026-04-05T00:30:00.000Z'::text),
 ('sin-plazo','Pagos y finanzas'::text,null::date,null::time,''::text)
 ) as v(id,ambito,fecha,hora,esperado) loop
  select coalesce(string_agg(r.regla||'@'||to_char(r.enviar_en at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),' ' order by r.enviar_en),'')
   into obtenido from public.recordatorios_por_defecto(c.ambito,c.fecha,c.hora) r;
  if obtenido is distinct from c.esperado then raise exception 'QA_0013_CONFORMIDAD % esperado % obtenido %',c.id,c.esperado,obtenido; end if;
 end loop;
 raise notice 'QA 0013 conformidad: % casos idénticos al núcleo',16;
end $$;
