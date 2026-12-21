-- 0025 · Sello del examen de comprensión (V8-8, adenda A5 de ENCARGO-IA-V8, 21-dic-2026).
-- Custodia: las frases del examen nunca salen de la base para sellarse ni para medirse. El sello guarda aquí
-- una instantánea mínima (frases y catálogo de la familia) y su huella SHA-256; la huella es lo único que se
-- anota en el repositorio. Desde el sello, las frases no se pueden agregar, cambiar ni borrar, salvo la
-- retirada completa del examen por una persona adulta de la familia (consentimiento revocable) o la
-- eliminación de la familia. Aditiva: agrega una tabla, cinco funciones y un disparador en examen_frases;
-- no cambia ninguna función, columna ni dato existente.
create table public.examen_sellos(
  familia_id uuid primary key references public.familias(id) on delete cascade,
  sellado_en timestamptz not null default now(),
  sellado_por uuid references public.integrantes(id) on delete set null,
  version_motor text not null check (version_motor ~ '^[0-9a-z.-]{1,40}$'),
  confirmaciones jsonb not null check (confirmaciones = '{"acuerdo":true,"sin_ia":true,"voz_sin_corregir":true}'::jsonb),
  huella text not null check (huella ~ '^[0-9a-f]{64}$'),
  instantanea jsonb not null check (jsonb_typeof(instantanea)='object')
);
alter table public.examen_sellos enable row level security;
revoke all on public.examen_sellos from public, anon, authenticated, service_role;
grant select, insert, delete on public.examen_sellos to service_role;

-- Con sello, ninguna frase entra, cambia ni sale. Se permiten la retirada explícita y las cascadas
-- (eliminar la familia o la cuenta), que llegan anidadas desde la restricción de clave foránea.
create function public.examen_frases_sellado() returns trigger language plpgsql set search_path='' as $$
declare f uuid := case when tg_op='INSERT' then new.familia_id else old.familia_id end;
begin
  if pg_trigger_depth()>1 or coalesce(current_setting('remo.retirar_examen',true),'')='on' then
    return case when tg_op='DELETE' then old else new end;
  end if;
  if exists(select 1 from public.examen_sellos s where s.familia_id=f) then raise exception 'EXAMEN_SELLADO'; end if;
  return case when tg_op='DELETE' then old else new end;
end $$;
create trigger examen_frases_sellado before insert or update or delete on public.examen_frases
  for each row execute function public.examen_frases_sellado();

-- Sella el examen de la familia. Exige 50 frases (20/15/15), dos personas autoras con al menos 10 frases
-- cada una y las tres confirmaciones. Devuelve solo la huella y conteos: nunca textos.
create function public.sellar_examen(p_familia uuid, p_cuenta uuid, p_version text, p_confirmaciones jsonb)
returns jsonb language plpgsql set search_path='' as $$
declare autor uuid; inst jsonb; h text; n_autores int; minimo int;
begin
  select i.id into autor from public.integrantes i where i.familia_id=p_familia and i.cuenta_id=p_cuenta and i.estado='activo';
  if autor is null then raise exception 'NO_ES_INTEGRANTE'; end if;
  if p_version is null or p_version !~ '^[0-9a-z.-]{1,40}$' then raise exception 'DATOS'; end if;
  if p_confirmaciones is distinct from '{"acuerdo":true,"sin_ia":true,"voz_sin_corregir":true}'::jsonb then raise exception 'SIN_CONFIRMAR'; end if;
  perform pg_advisory_xact_lock(hashtextextended('examen:'||p_familia::text, 0));
  if exists(select 1 from public.examen_sellos s where s.familia_id=p_familia) then raise exception 'YA_SELLADO'; end if;
  if (select count(*) filter (where grupo='diaria')=20 and count(*) filter (where grupo='voz')=15
        and count(*) filter (where grupo='coordinacion')=15 and count(*)=50
        from public.examen_frases where familia_id=p_familia) is not true then raise exception 'EXAMEN_INCOMPLETO'; end if;
  select count(*), min(c) into n_autores, minimo from (select count(*) c from public.examen_frases where familia_id=p_familia group by integrante_id) x;
  if n_autores<2 then raise exception 'UN_SOLO_AUTOR'; end if;
  if minimo<10 then raise exception 'PARTICIPACION_INSUFICIENTE'; end if;
  inst := jsonb_build_object(
    'formato', 1,
    'zona', 'America/Santiago',
    'personas', coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'nombre',p.nombre,'tipo',p.tipo,'archivada',p.archivada_en is not null,
        'apodos',coalesce((select jsonb_agg(a.texto order by a.texto) from public.apodos a where a.familia_id=p.familia_id and a.persona_a_cargo_id=p.id),'[]'::jsonb)) order by p.id)
      from public.personas_a_cargo p where p.familia_id=p_familia),'[]'::jsonb),
    'integrantes', coalesce((select jsonb_agg(jsonb_build_object('id',i.id,'nombre',c.nombre,'activo',i.estado='activo',
        'apodos',coalesce((select jsonb_agg(a.texto order by a.texto) from public.apodos a where a.familia_id=i.familia_id and a.integrante_id=i.id),'[]'::jsonb)) order by i.id)
      from public.integrantes i join public.cuentas c on c.id=i.cuenta_id where i.familia_id=p_familia),'[]'::jsonb),
    'ambitos', coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'nombre',a.nombre,'nombre_base',a.nombre_base,'exige_plazo',a.exige_plazo,'archivada',a.archivada) order by a.id)
      from public.ambitos a where a.familia_id=p_familia),'[]'::jsonb),
    'frases', (select jsonb_agg(jsonb_build_object('id',f.id,'creada_en',to_char(f.creada_en at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),'escrita_el',f.escrita_el,'integrante_id',f.integrante_id,
        'grupo',f.grupo,'intencion',f.intencion,'texto',f.texto,'elementos',f.elementos) order by f.creada_en, f.id)
      from public.examen_frases f where f.familia_id=p_familia));
  h := encode(sha256(convert_to(inst::text,'UTF8')),'hex');
  insert into public.examen_sellos(familia_id,sellado_por,version_motor,confirmaciones,huella,instantanea)
  values(p_familia,autor,p_version,p_confirmaciones,h,inst);
  return jsonb_build_object('huella',h,'frases',50,'autores',n_autores,'version_motor',p_version);
end $$;

-- Estado del sello para la pantalla del examen: sin textos ni instantánea.
create function public.estado_sello_examen(p_familia uuid, p_cuenta uuid) returns jsonb language plpgsql stable set search_path='' as $$
declare autor uuid; r jsonb;
begin
  select i.id into autor from public.integrantes i where i.familia_id=p_familia and i.cuenta_id=p_cuenta and i.estado='activo';
  if autor is null then raise exception 'NO_ES_INTEGRANTE'; end if;
  select jsonb_build_object('huella',s.huella,'sellado_en',s.sellado_en,'version_motor',s.version_motor) into r from public.examen_sellos s where s.familia_id=p_familia;
  return r;
end $$;

-- Instantánea sellada, solo para medir en el servidor. Comprueba en la base que no cambió desde el sello.
create function public.leer_sello_examen(p_familia uuid, p_cuenta uuid) returns jsonb language plpgsql stable set search_path='' as $$
declare autor uuid; s public.examen_sellos;
begin
  select i.id into autor from public.integrantes i where i.familia_id=p_familia and i.cuenta_id=p_cuenta and i.estado='activo';
  if autor is null then raise exception 'NO_ES_INTEGRANTE'; end if;
  select * into s from public.examen_sellos x where x.familia_id=p_familia;
  if s.familia_id is null then raise exception 'SIN_SELLO'; end if;
  if encode(sha256(convert_to(s.instantanea::text,'UTF8')),'hex')<>s.huella then raise exception 'SELLO_ALTERADO'; end if;
  return jsonb_build_object('huella',s.huella,'version_motor',s.version_motor,'instantanea',s.instantanea);
end $$;

-- Retirada del consentimiento: cualquiera de las personas adultas activas borra el examen completo
-- (frases y sello) de su familia. No se puede deshacer. La huella anotada en el repositorio queda sin datos.
create function public.retirar_examen(p_familia uuid, p_cuenta uuid) returns jsonb language plpgsql set search_path='' as $$
declare autor uuid; n int; s int;
begin
  select i.id into autor from public.integrantes i where i.familia_id=p_familia and i.cuenta_id=p_cuenta and i.estado='activo';
  if autor is null then raise exception 'NO_ES_INTEGRANTE'; end if;
  perform pg_advisory_xact_lock(hashtextextended('examen:'||p_familia::text, 0));
  perform set_config('remo.retirar_examen','on',true);
  delete from public.examen_frases where familia_id=p_familia; get diagnostics n = row_count;
  delete from public.examen_sellos where familia_id=p_familia; get diagnostics s = row_count;
  perform set_config('remo.retirar_examen','',true);
  return jsonb_build_object('frases',n,'sellos',s);
end $$;

revoke all on function public.examen_frases_sellado(), public.sellar_examen(uuid,uuid,text,jsonb), public.estado_sello_examen(uuid,uuid), public.leer_sello_examen(uuid,uuid), public.retirar_examen(uuid,uuid) from public, anon, authenticated, service_role;
grant execute on function public.sellar_examen(uuid,uuid,text,jsonb), public.estado_sello_examen(uuid,uuid), public.leer_sello_examen(uuid,uuid), public.retirar_examen(uuid,uuid) to service_role;
