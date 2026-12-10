-- 3.3 · Plazos obligatorios por ámbito (§6.8) y recordatorios por defecto (§6.7). Requiere 0011.
-- Solo guarda y lista recordatorios; el envío al teléfono es la tarea 4.3.
-- recordatorios_por_defecto replica src/core/usecases/recordatorios.ts; el vector
-- tests/arnes/casos-recordatorios.json obliga a que den los mismos instantes.

create table public.recordatorios (
  id uuid primary key default gen_random_uuid(),
  familia_id uuid not null references public.familias(id),
  tarea_id uuid not null,
  destinatario_id uuid not null,
  regla text not null check (regla in ('pagos_3_dias','pagos_dia','dia_plazo','hora_antes')),
  enviar_en timestamptz not null,
  estado text not null default 'pendiente' check (estado in ('pendiente','enviado','cancelado')),
  creado_en timestamptz not null default now(),
  enviado_en timestamptz,
  cancelado_en timestamptz,
  unique (familia_id,id),
  foreign key (familia_id,tarea_id) references public.tareas(familia_id,id),
  foreign key (familia_id,destinatario_id) references public.integrantes(familia_id,id),
  check ((estado='enviado')=(enviado_en is not null)),
  check ((estado='cancelado')=(cancelado_en is not null))
);
-- Un mismo aviso vigente por tarea, destinatario e instante; los cancelados no bloquean volver a programarlo.
create unique index recordatorios_vigentes_unicos
  on public.recordatorios(tarea_id,destinatario_id,enviar_en) where estado<>'cancelado';
create index recordatorios_pendientes_idx
  on public.recordatorios(familia_id,destinatario_id,enviar_en) where estado='pendiente';
alter table public.recordatorios enable row level security;
revoke all on public.recordatorios from public, anon, authenticated;
grant select, insert, update, delete on public.recordatorios to service_role;

-- §6.7. Pagos y finanzas: 3 días antes y el día del plazo a las 09:00. Las demás: el día del plazo
-- a las 08:00, o 1 hora antes si la tarea tiene hora. Horas civiles de America/Santiago.
create function public.recordatorios_por_defecto(p_ambito text,p_fecha date,p_hora time)
returns table(regla text,enviar_en timestamptz) language sql stable set search_path = '' as $$
  select v.regla,v.enviar_en from (
    select 'pagos_3_dias'::text,((p_fecha-3)+time '09:00') at time zone 'America/Santiago'
      where p_ambito='Pagos y finanzas'
    union all select 'pagos_dia',(p_fecha+time '09:00') at time zone 'America/Santiago'
      where p_ambito='Pagos y finanzas'
    union all select 'hora_antes',((p_fecha+p_hora) at time zone 'America/Santiago')-interval '1 hour'
      where p_ambito is distinct from 'Pagos y finanzas' and p_hora is not null
    union all select 'dia_plazo',(p_fecha+time '08:00') at time zone 'America/Santiago'
      where p_ambito is distinct from 'Pagos y finanzas' and p_hora is null
  ) as v(regla,enviar_en)
  where p_fecha is not null;
$$;

-- §6.8. En ámbitos con exige_plazo, una tarea creada o editada a mano necesita plazo;
-- si entró por captura sin plazo, no se rechaza: queda por revisar.
create function public.tareas_plazo_obligatorio()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if new.plazo_fecha is null and not new.por_revisar and new.estado in ('pendiente','pospuesta')
     and new.ambito_id is not null
     and exists(select 1 from public.ambitos a where a.familia_id=new.familia_id and a.id=new.ambito_id and a.exige_plazo) then
    if new.captura_id is not null then new.por_revisar:=true;
    else raise exception 'PLAZO_OBLIGATORIO'; end if;
  end if;
  return new;
end $$;
create trigger tareas_plazo_obligatorio
  before insert or update of plazo_fecha,ambito_id,por_revisar,estado on public.tareas
  for each row execute function public.tareas_plazo_obligatorio();

-- Proceso diario (§9.2.15): programa los recordatorios de las tareas activas con ejecutor y plazo
-- entre hoy y hoy+14 (Santiago); cancela los pendientes que ya no corresponden (tarea hecha,
-- descartada, sin ejecutor o con otro plazo). Idempotente: repetirlo, o en paralelo, no duplica.
-- p_familia null = todas las familias; con valor = una sola (tras activar una plantilla).
create function public.programar_recordatorios(p_ahora timestamptz,p_familia uuid default null)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare hoy date; creados integer; cancelados integer;
begin
  if p_ahora is null then raise exception 'DATOS_INVALIDOS'; end if;
  hoy:=(p_ahora at time zone 'America/Santiago')::date;
  with esperados as (
    select t.familia_id,t.id as tarea_id,t.ejecutor_id as destinatario_id,r.regla,r.enviar_en
    from public.tareas t
    left join public.ambitos a on a.familia_id=t.familia_id and a.id=t.ambito_id
    cross join lateral public.recordatorios_por_defecto(a.nombre,t.plazo_fecha,t.plazo_hora) r
    where t.estado in ('pendiente','pospuesta') and not t.por_revisar and t.ejecutor_id is not null
      and t.plazo_fecha between hoy and hoy+14
      and (p_familia is null or t.familia_id=p_familia)
      and r.enviar_en>p_ahora
  ), anulados as (
    update public.recordatorios x set estado='cancelado',cancelado_en=p_ahora
    where x.estado='pendiente' and x.enviar_en>p_ahora and (p_familia is null or x.familia_id=p_familia)
      and not exists(select 1 from esperados e
        where e.tarea_id=x.tarea_id and e.destinatario_id=x.destinatario_id and e.enviar_en=x.enviar_en)
    returning 1
  ), nuevos as (
    insert into public.recordatorios(familia_id,tarea_id,destinatario_id,regla,enviar_en)
    select familia_id,tarea_id,destinatario_id,regla,enviar_en from esperados
    on conflict (tarea_id,destinatario_id,enviar_en) where estado<>'cancelado' do nothing
    returning 1
  ) select (select count(*) from nuevos),(select count(*) from anulados) into creados,cancelados;
  return jsonb_build_object('hoy',hoy,'hasta',hoy+14,'creados',creados,'cancelados',cancelados);
end $$;

revoke all on function public.recordatorios_por_defecto(text,date,time) from public,anon,authenticated;
grant execute on function public.recordatorios_por_defecto(text,date,time) to service_role;
revoke all on function public.tareas_plazo_obligatorio() from public,anon,authenticated;
revoke all on function public.programar_recordatorios(timestamptz,uuid) from public,anon,authenticated;
grant execute on function public.programar_recordatorios(timestamptz,uuid) to service_role;

-- Vuelta atrás (solo con orden del auditor; detener antes el proceso diario de 0014):
-- drop function public.programar_recordatorios(timestamptz,uuid);
-- drop trigger tareas_plazo_obligatorio on public.tareas;
-- drop function public.tareas_plazo_obligatorio();
-- drop function public.recordatorios_por_defecto(text,date,time);
-- drop table public.recordatorios;  -- borra los recordatorios programados (aún no se envían)
