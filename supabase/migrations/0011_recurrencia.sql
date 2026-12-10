-- BORRADOR · 3.2 etapa A. No aplicar sin revisión S-4 del SHA-256 exacto ni sin autorización de la propietaria.
-- Solo objetos aditivos; independiente de 0008. No programa ninguna tarea periódica (eso va aparte, tras S-7).
-- es_ocurrencia replica src/core/usecases/recurrencia.ts; el vector tests/arnes/casos-recurrencia.json obliga a que coincidan.

alter table public.tareas add column ocurrencia date;
alter table public.tareas add constraint tareas_ocurrencia_con_responsabilidad
 check (ocurrencia is null or responsabilidad_id is not null);
create unique index tareas_ocurrencia_unica
 on public.tareas(familia_id,responsabilidad_id,ocurrencia) where ocurrencia is not null;

create function public.es_ocurrencia(p_rec jsonb,p_ancla date,p_fecha date)
returns boolean language plpgsql immutable set search_path = '' as $$
declare
 tipo text; cada integer; dia_mes integer; mes integer; inicio date; dias text[];
 dif integer; ultimo integer; nombres constant text[] := array['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
begin
 if p_rec is null or jsonb_typeof(p_rec)<>'object' or p_ancla is null or p_fecha is null then return false; end if;
 tipo:=p_rec->>'tipo';
 if tipo is null or tipo not in ('diaria','semanal','mensual','anual','cada_n') then return false; end if;
 if jsonb_typeof(p_rec->'cada') is distinct from 'number' then return false; end if;
 cada:=(p_rec->>'cada')::numeric;
 if cada<1 or cada>366 or (p_rec->>'cada')::numeric<>cada then return false; end if;
 if p_rec ? 'dia_mes' and jsonb_typeof(p_rec->'dia_mes')<>'null' then
  if jsonb_typeof(p_rec->'dia_mes')<>'number' or (p_rec->>'dia_mes')::numeric not between 1 and 31
   or (p_rec->>'dia_mes')::numeric<>trunc((p_rec->>'dia_mes')::numeric) then return false; end if;
  dia_mes:=(p_rec->>'dia_mes')::integer;
 end if;
 if p_rec ? 'mes' and jsonb_typeof(p_rec->'mes')<>'null' then
  if jsonb_typeof(p_rec->'mes')<>'number' or (p_rec->>'mes')::numeric not between 1 and 12
   or (p_rec->>'mes')::numeric<>trunc((p_rec->>'mes')::numeric) then return false; end if;
  mes:=(p_rec->>'mes')::integer;
 end if;
 if p_rec ? 'dias' and jsonb_typeof(p_rec->'dias')<>'null' then
  if jsonb_typeof(p_rec->'dias')<>'array' then return false; end if;
  select coalesce(array_agg(x),'{}') into dias from jsonb_array_elements_text(p_rec->'dias') x;
  if not dias <@ nombres then return false; end if;
 else dias:='{}'; end if;
 if p_rec ? 'inicio' and jsonb_typeof(p_rec->'inicio')<>'null' then
  if (p_rec->>'inicio') !~ '^\d{4}-\d{2}-\d{2}$' then return false; end if;
  begin inicio:=(p_rec->>'inicio')::date; exception when others then return false; end;
  if to_char(inicio,'YYYY-MM-DD')<>(p_rec->>'inicio') then return false; end if;
 else inicio:=p_ancla; end if;
 dif:=p_fecha-inicio;
 if dif<0 then return false; end if;
 ultimo:=extract(day from (date_trunc('month',p_fecha)+interval '1 month - 1 day'))::integer;
 if tipo in ('diaria','cada_n') then return mod(dif,cada)=0; end if;
 if tipo='semanal' then
  if cardinality(dias)=0 or not (nombres[extract(isodow from p_fecha)::integer] = any(dias)) then return false; end if;
  return mod(((p_fecha-(extract(isodow from p_fecha)::integer-1))-(inicio-(extract(isodow from inicio)::integer-1)))/7,cada)=0;
 end if;
 if tipo='mensual' then
  if dia_mes is null then return false; end if;
  return mod((extract(year from p_fecha)::integer*12+extract(month from p_fecha)::integer)
   -(extract(year from inicio)::integer*12+extract(month from inicio)::integer),cada)=0
   and extract(day from p_fecha)::integer=least(dia_mes,ultimo);
 end if;
 if dia_mes is null or mes is null then return false; end if;
 return extract(month from p_fecha)::integer=mes
  and mod(extract(year from p_fecha)::integer-extract(year from inicio)::integer,cada)=0
  and extract(day from p_fecha)::integer=least(dia_mes,ultimo);
end $$;

-- Proceso diario (§9.2.15): para cada responsabilidad activa con recurrencia completa,
-- crea las tareas de [p_hoy, p_hoy+13]. Idempotente: repetirlo el mismo día, o en paralelo, no duplica.
-- p_familia null = todas las familias (proceso programado); con valor = una sola (tras activar o editar).
create function public.generar_tareas_recurrentes(p_hoy date,p_familia uuid default null)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare creadas integer;
begin
 if p_hoy is null then raise exception 'DATOS_INVALIDOS'; end if;
 with candidatas as (
  select r.familia_id,r.id,r.persona_a_cargo_id,r.ambito_id,r.titulo,r.titular_id,r.minutos_estimados,d::date as fecha
  from public.responsabilidades r
  cross join generate_series(p_hoy,p_hoy+13,interval '1 day') d
  where r.estado='activa' and r.recurrencia is not null
   and (p_familia is null or r.familia_id=p_familia)
   and public.es_ocurrencia(r.recurrencia,(r.creado_en at time zone 'America/Santiago')::date,d::date)
 ), insertadas as (
  insert into public.tareas(familia_id,responsabilidad_id,persona_a_cargo_id,ambito_id,titulo,plazo_fecha,
   ejecutor_id,minutos_estimados,por_revisar,ocurrencia)
  select familia_id,id,persona_a_cargo_id,ambito_id,titulo,fecha,titular_id,minutos_estimados,false,fecha from candidatas
  on conflict (familia_id,responsabilidad_id,ocurrencia) where ocurrencia is not null do nothing
  returning 1
 ) select count(*) into creadas from insertadas;
 return jsonb_build_object('hoy',p_hoy,'hasta',p_hoy+13,'creadas',creadas);
end $$;

revoke all on function public.es_ocurrencia(jsonb,date,date) from public,anon,authenticated;
grant execute on function public.es_ocurrencia(jsonb,date,date) to service_role;
revoke all on function public.generar_tareas_recurrentes(date,uuid) from public,anon,authenticated;
grant execute on function public.generar_tareas_recurrentes(date,uuid) to service_role;

-- Vuelta atrás (solo con orden del auditor; las tareas creadas se conservan):
-- drop function public.generar_tareas_recurrentes(date,uuid);
-- drop function public.es_ocurrencia(jsonb,date,date);
-- drop index public.tareas_ocurrencia_unica;
-- alter table public.tareas drop constraint tareas_ocurrencia_con_responsabilidad;
-- alter table public.tareas drop column ocurrencia;
