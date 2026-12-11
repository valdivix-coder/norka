// Genera la verificación SQL de conformidad desde el vector compartido. La prueba del arnés
// vuelve a generarla y exige que supabase/verificaciones/0013_conformidad.sql sea idéntico.
const lit=(v)=>v===null?"null":"'"+String(v).replaceAll("'","''")+"'";
export function renderConformidadRecordatorios(vector){
 const filas=vector.casos.map(c=>` (${lit(c.id)},${lit(c.ambito)}::text,${lit(c.plazo_fecha)}::date,${lit(c.plazo_hora)}::time,${lit(c.esperado.map(e=>e.regla+"@"+e.enviar_en).join(" "))}::text)`).join(",\n");
 return `-- GENERADO desde tests/arnes/casos-recordatorios.json por tests/arnes/recordatorios-sql.mjs. No editar a mano.
-- Conformidad de public.recordatorios_por_defecto con el núcleo TypeScript: mismas reglas e instantes.
do $$
declare c record; obtenido text;
begin
 for c in select * from (values
${filas}
 ) as v(id,ambito,fecha,hora,esperado) loop
  select coalesce(string_agg(r.regla||'@'||to_char(r.enviar_en at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),' ' order by r.enviar_en),'')
   into obtenido from public.recordatorios_por_defecto(c.ambito,c.fecha,c.hora) r;
  if obtenido is distinct from c.esperado then raise exception 'QA_0013_CONFORMIDAD % esperado % obtenido %',c.id,c.esperado,obtenido; end if;
 end loop;
 raise notice 'QA 0013 conformidad: % casos idénticos al núcleo',${vector.casos.length};
end $$;
`;
}
