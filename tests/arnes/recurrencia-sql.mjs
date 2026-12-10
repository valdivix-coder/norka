// Genera la verificación SQL de conformidad desde el vector compartido. La prueba del arnés
// vuelve a generarla y exige que supabase/verificaciones/0011_conformidad.sql sea idéntico.
const lit=(v)=>"'"+String(v).replaceAll("'","''")+"'";
export function renderConformidad(vector){
 const filas=vector.casos.map(c=>` (${lit(c.id)},${lit(JSON.stringify(c.recurrencia))}::jsonb,${lit(c.ancla)}::date,${lit(c.hoy)}::date,array[${c.esperado.map(f=>lit(f)+"::date").join(",")}]::date[])`).join(",\n");
 return `-- GENERADO desde tests/arnes/casos-recurrencia.json por tests/arnes/recurrencia-sql.mjs. No editar a mano.
-- Conformidad del predicado SQL con el núcleo TypeScript: mismas fechas en la ventana de 14 días.
do $$
declare c record; obtenido date[];
begin
 for c in select * from (values
${filas}
 ) as v(id,rec,ancla,hoy,esperado) loop
  select coalesce(array_agg(d::date order by d),'{}') into obtenido
   from generate_series(c.hoy,c.hoy+13,interval '1 day') d where public.es_ocurrencia(c.rec,c.ancla,d::date);
  if obtenido is distinct from c.esperado then raise exception 'QA_0011_CONFORMIDAD % esperado % obtenido %',c.id,c.esperado,obtenido; end if;
 end loop;
 raise notice 'QA 0011 conformidad: % casos idénticos al núcleo',${vector.casos.length};
end $$;
`;
}
