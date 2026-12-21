-- NO USAR: deshabilitado por la adenda A5 (21-dic-2026). El examen se sella y se mide en custodia.
-- V8-8 · Exportar el examen de comprensión (solo lectura). Se corre UNA vez, al sellar, con autorización de la propietaria.
-- Reemplaza :familia por el id de la familia del examen. El resultado (un JSON) se guarda en evals/privado/,
-- que no entra al repositorio, y se convierte con: node evals/examen-a-corpus.mjs evals/privado/examen.json evals/corpus-v8-humano.json
-- Los nombres reales salen solo hacia ese archivo local; el corpus que se publica va seudonimizado.
select jsonb_build_object(
  'familia', coalesce((select jsonb_agg(x) from (
      select p.id, p.nombre, p.tipo,
             coalesce((select jsonb_agg(a.texto order by a.creado_en) from public.apodos a where a.familia_id = p.familia_id and a.persona_a_cargo_id = p.id), '[]') as apodos
        from public.personas_a_cargo p where p.familia_id = :'familia'::uuid
      union all
      select i.id, c.nombre, 'integrante',
             coalesce((select jsonb_agg(a.texto order by a.creado_en) from public.apodos a where a.familia_id = i.familia_id and a.integrante_id = i.id), '[]')
        from public.integrantes i join public.cuentas c on c.id = i.cuenta_id where i.familia_id = :'familia'::uuid
    ) x), '[]'),
  'ambitos', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'nombre_base', a.nombre_base)) from public.ambitos a where a.familia_id = :'familia'::uuid), '[]'),
  'frases', coalesce((select jsonb_agg(jsonb_build_object('grupo', f.grupo, 'escrita_el', f.escrita_el, 'integrante_id', f.integrante_id,
        'texto', f.texto, 'intencion', f.intencion, 'elementos', f.elementos) order by f.creada_en, f.id)
      from public.examen_frases f where f.familia_id = :'familia'::uuid), '[]')
) as examen;
