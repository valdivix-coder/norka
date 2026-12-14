-- 0024 · Modo examen de comprensión (V8-8). Decisión de la propietaria del 14-dic-2026: las 50 frases del
-- examen las escriben ella y la otra persona adulta dentro de remo, con su familia real y la fecha real,
-- eligiendo las respuestas desde cero (sin que ninguna IA proponga nada). No crea tareas ni toca otras tablas.
-- Las frases quedan solo aquí (RLS cerrada, solo el servidor); al sellar se exportan seudonimizadas.
create table public.examen_frases(
  id uuid primary key default gen_random_uuid(),
  creada_en timestamptz not null default now(),
  familia_id uuid not null references public.familias(id) on delete cascade,
  integrante_id uuid not null references public.integrantes(id) on delete cascade,
  escrita_el date not null,
  grupo text not null check (grupo in ('diaria','voz','coordinacion')),
  intencion text not null check (intencion in ('crear','proponer','consultar','hecho','cambiar','nota','indeterminada')),
  texto text not null check (char_length(btrim(texto)) between 1 and 600),
  elementos jsonb not null check (jsonb_typeof(elementos)='array' and jsonb_array_length(elementos) between 1 and 3)
);
create unique index examen_frases_unica on public.examen_frases(familia_id, lower(btrim(texto)));
create index examen_frases_familia on public.examen_frases(familia_id, creada_en);
alter table public.examen_frases enable row level security;
revoke all on public.examen_frases from public, anon, authenticated, service_role;
grant select, insert, delete on public.examen_frases to service_role;

-- Cupos fijos del examen: 20 del día a día, 15 por voz y 15 de coordinación.
create function public.cupo_examen(p_grupo text) returns integer language sql immutable set search_path='' as
$$ select case p_grupo when 'diaria' then 20 when 'voz' then 15 when 'coordinacion' then 15 end $$;

-- Guarda una frase. Comprueba pertenencia, catálogo de la familia, coherencia de cada acción, cupo y repetidas.
create function public.guardar_frase_examen(p_familia uuid, p_cuenta uuid, p_grupo text, p_intencion text, p_texto text, p_elementos jsonb)
returns uuid language plpgsql set search_path='' as $$
declare autor uuid; e jsonb; tipo text; persona uuid; ejecutor uuid; ambito uuid; nuevo uuid;
begin
  select i.id into autor from public.integrantes i where i.familia_id=p_familia and i.cuenta_id=p_cuenta and i.estado='activo';
  if autor is null then raise exception 'NO_ES_INTEGRANTE'; end if;
  if public.cupo_examen(p_grupo) is null then raise exception 'DATOS'; end if;
  if p_elementos is null or jsonb_typeof(p_elementos)<>'array' or jsonb_array_length(p_elementos) not between 1 and 3 then raise exception 'DATOS'; end if;
  for e in select * from jsonb_array_elements(p_elementos) loop
    if jsonb_typeof(e)<>'object' or exists(select 1 from jsonb_object_keys(e) k where k not in ('tipo','persona_a_cargo_id','ejecutor_id','ambito_id','plazo_fecha','plazo_hora')) then raise exception 'DATOS'; end if;
    tipo:=e->>'tipo';
    if tipo is null or tipo not in ('tarea','responsabilidad','propuesta','nota') then raise exception 'DATOS'; end if;
    begin
      persona:=nullif(e->>'persona_a_cargo_id','')::uuid; ejecutor:=nullif(e->>'ejecutor_id','')::uuid; ambito:=nullif(e->>'ambito_id','')::uuid;
      if e->>'plazo_fecha' is not null and (e->>'plazo_fecha' !~ '^\d{4}-\d{2}-\d{2}$' or to_char((e->>'plazo_fecha')::date,'YYYY-MM-DD')<>e->>'plazo_fecha') then raise exception 'DATOS'; end if;
    exception when others then raise exception 'DATOS';
    end;
    if persona is not null and not exists(select 1 from public.personas_a_cargo p where p.id=persona and p.familia_id=p_familia and p.archivada_en is null) then raise exception 'DATOS'; end if;
    if ejecutor is not null and not exists(select 1 from public.integrantes i where i.id=ejecutor and i.familia_id=p_familia and i.estado='activo') then raise exception 'DATOS'; end if;
    if ambito is not null and not exists(select 1 from public.ambitos a where a.id=ambito and a.familia_id=p_familia and a.nombre_base is not null) then raise exception 'DATOS'; end if;
    if e->>'plazo_hora' is not null and e->>'plazo_hora' !~ '^([01]\d|2[0-3]):[0-5]\d$' then raise exception 'DATOS'; end if;
    if tipo='nota' and (persona is not null or ejecutor is not null or ambito is not null) then raise exception 'DATOS'; end if;
    if tipo='propuesta' and ejecutor=autor then raise exception 'DATOS'; end if;
  end loop;
  -- Un examen por familia a la vez: el cupo no se puede pasar con dos envíos simultáneos.
  perform pg_advisory_xact_lock(hashtextextended('examen:'||p_familia::text, 0));
  if (select count(*) from public.examen_frases f where f.familia_id=p_familia and f.grupo=p_grupo)>=public.cupo_examen(p_grupo) then raise exception 'GRUPO_COMPLETO'; end if;
  begin
    insert into public.examen_frases(familia_id,integrante_id,escrita_el,grupo,intencion,texto,elementos)
    values(p_familia,autor,(now() at time zone 'America/Santiago')::date,p_grupo,p_intencion,btrim(p_texto),p_elementos) returning id into nuevo;
  exception when unique_violation then raise exception 'REPETIDA';
  end;
  return nuevo;
end $$;

-- Cuántas frases lleva la familia por grupo y las propias, en orden. Nunca las de la otra persona.
create function public.leer_examen(p_familia uuid, p_cuenta uuid) returns jsonb language plpgsql stable set search_path='' as $$
declare autor uuid;
begin
  select i.id into autor from public.integrantes i where i.familia_id=p_familia and i.cuenta_id=p_cuenta and i.estado='activo';
  if autor is null then raise exception 'NO_ES_INTEGRANTE'; end if;
  return jsonb_build_object(
    'conteo', (select jsonb_build_object('diaria',count(*) filter (where grupo='diaria'),'voz',count(*) filter (where grupo='voz'),'coordinacion',count(*) filter (where grupo='coordinacion'))
               from public.examen_frases where familia_id=p_familia),
    'propias', coalesce((select jsonb_agg(jsonb_build_object('id',f.id,'grupo',f.grupo,'texto',f.texto,'escrita_el',f.escrita_el) order by f.creada_en, f.id)
               from public.examen_frases f where f.familia_id=p_familia and f.integrante_id=autor),'[]'::jsonb));
end $$;

-- Borra una frase propia (para corregirla antes de sellar).
create function public.borrar_frase_examen(p_familia uuid, p_cuenta uuid, p_id uuid) returns boolean language plpgsql set search_path='' as $$
declare autor uuid;
begin
  select i.id into autor from public.integrantes i where i.familia_id=p_familia and i.cuenta_id=p_cuenta and i.estado='activo';
  if autor is null then raise exception 'NO_ES_INTEGRANTE'; end if;
  delete from public.examen_frases where id=p_id and familia_id=p_familia and integrante_id=autor;
  return found;
end $$;

revoke all on function public.cupo_examen(text), public.guardar_frase_examen(uuid,uuid,text,text,text,jsonb), public.leer_examen(uuid,uuid), public.borrar_frase_examen(uuid,uuid,uuid) from public, anon, authenticated;
grant execute on function public.cupo_examen(text), public.guardar_frase_examen(uuid,uuid,text,text,text,jsonb), public.leer_examen(uuid,uuid), public.borrar_frase_examen(uuid,uuid,uuid) to service_role;
