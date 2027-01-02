-- 5.9 · Más de una casa, parte 1 (§6.18): casas, dónde duerme cada persona a cargo y los cambios de un día. Requiere 0040.
-- Aditiva: tres tablas, una columna vacía en integrantes, nueve funciones nuevas y leer_avisos con un dato más. No modifica filas.
-- Una familia sin casas anotadas vive en una sola: no se siembra nada. Ninguna función cuenta noches.
create table public.casas(
 id uuid primary key default gen_random_uuid(),familia_id uuid not null references public.familias(id),
 nombre text not null check(btrim(nombre)<>'' and char_length(nombre)<=24),
 -- El orden da el color de la guía 4.7: casa-1 a casa-4.
 orden smallint not null check(orden between 1 and 4),archivada_en timestamptz,revision bigint not null default 0,creado_en timestamptz not null default now(),
 unique(familia_id,id));
create unique index casas_orden_activo on public.casas(familia_id,orden) where archivada_en is null;
alter table public.integrantes add column casa_id uuid,add constraint integrantes_casa_fkey foreign key(familia_id,casa_id) references public.casas(familia_id,id);

-- Noches desde el lunes: 7 o 14 casas que se repiten; vacía es «Lo anoto cada vez».
create table public.estadias(
 familia_id uuid not null references public.familias(id),persona_a_cargo_id uuid primary key,
 inicio_ciclo date not null check(extract(isodow from inicio_ciclo)=1),noches uuid[] not null check(cardinality(noches) in (0,7,14)),
 revision bigint not null default 0,actualizada_en timestamptz not null default now(),
 foreign key(familia_id,persona_a_cargo_id) references public.personas_a_cargo(familia_id,id));
-- Sin texto libre: el motivo es uno de tres. Entre dos que se cruzan manda el más nuevo.
create table public.estadia_excepciones(
 id uuid primary key,familia_id uuid not null references public.familias(id),persona_a_cargo_id uuid not null,
 desde date not null,hasta date not null,casa_id uuid not null,motivo text check(motivo in ('viaje','vacaciones','celebracion')),
 creado_en timestamptz not null default clock_timestamp(),check(hasta between desde and desde+366),
 foreign key(familia_id,persona_a_cargo_id) references public.personas_a_cargo(familia_id,id),foreign key(familia_id,casa_id) references public.casas(familia_id,id));
create index estadia_excepciones_persona on public.estadia_excepciones(familia_id,persona_a_cargo_id,hasta);
create index estadia_excepciones_casa on public.estadia_excepciones(familia_id,casa_id);
create index integrantes_casa on public.integrantes(familia_id,casa_id) where casa_id is not null;
alter table public.casas enable row level security;alter table public.estadias enable row level security;alter table public.estadia_excepciones enable row level security;
revoke all on public.casas,public.estadias,public.estadia_excepciones from public,anon,authenticated,service_role;
grant select,insert,update on public.casas,public.estadias to service_role;
grant select,insert,delete on public.estadia_excepciones to service_role;

create function public.leer_casas(p_familia uuid,p_cuenta uuid) returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare yo public.integrantes%rowtype;hoy date:=(now() at time zone 'America/Santiago')::date;begin
 select * into yo from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo';
 if not found then raise exception 'FUERA_DE_FAMILIA';end if;
 return jsonb_build_object('yo',yo.id,'puede_cambiar',yo.participacion='corresponsable',
  'casas',coalesce((select jsonb_agg(jsonb_build_object('id',c.id,'nombre',c.nombre,'orden',c.orden,'revision',c.revision) order by c.orden) from public.casas c where c.familia_id=p_familia and c.archivada_en is null),'[]'::jsonb),
  'integrantes',coalesce((select jsonb_agg(jsonb_build_object('id',i.id,'nombre',u.nombre,'casa_id',i.casa_id) order by i.creado_en,i.id) from public.integrantes i join public.cuentas u on u.id=i.cuenta_id where i.familia_id=p_familia and i.estado='activo'),'[]'::jsonb),
  'personas',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'nombre',p.nombre,'tipo',p.tipo,'color',p.color) order by p.creado_en,p.id) from public.personas_a_cargo p where p.familia_id=p_familia and p.archivada_en is null and p.tipo<>'hogar'),'[]'::jsonb),
  'estadias',coalesce((select jsonb_agg(jsonb_build_object('persona_id',e.persona_a_cargo_id,'inicio',e.inicio_ciclo,'noches',to_jsonb(e.noches),'revision',e.revision)) from public.estadias e where e.familia_id=p_familia),'[]'::jsonb),
  -- Solo desde la semana en curso: no es un registro de lo que pasó.
  'cambios',coalesce((select jsonb_agg(jsonb_build_object('id',x.id,'persona_id',x.persona_a_cargo_id,'desde',x.desde,'hasta',x.hasta,'casa_id',x.casa_id,'motivo',x.motivo) order by x.creado_en desc,x.id) from public.estadia_excepciones x where x.familia_id=p_familia and x.hasta>=hoy-7),'[]'::jsonb));
end $$;

-- Quién puede escribir. Bloquea la familia: dos cambios a la vez se ordenan.
create function public.corresponsable_de(p_familia uuid,p_cuenta uuid) returns uuid language plpgsql security invoker set search_path='' as $$
declare yo public.integrantes%rowtype;begin
 perform 1 from public.familias where id=p_familia for update;
 select * into yo from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo';
 if not found then raise exception 'FUERA_DE_FAMILIA';end if;
 if yo.participacion<>'corresponsable' then raise exception 'SOLO_CORRESPONSABLES';end if;
 return yo.id;
end $$;
-- Historial y aviso a las demás personas corresponsables. Si el anterior sigue sin leer, no se repite: un solo aviso por persona a cargo.
create function public.anotar_estadia(p_familia uuid,p_yo uuid,p_persona uuid) returns void language plpgsql security invoker set search_path='' as $$
begin
 insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id,persona_a_cargo_id) values(p_familia,p_yo,'estadia_cambiada','persona_a_cargo',p_persona,p_persona);
 insert into public.avisos(familia_id,para_id,de_id,tipo,objeto_tipo,objeto_id) select p_familia,i.id,p_yo,'estadia','persona_a_cargo',p_persona from public.integrantes i
  where i.familia_id=p_familia and i.estado='activo' and i.participacion='corresponsable' and i.id<>p_yo
   and not exists(select 1 from public.avisos a where a.familia_id=p_familia and a.para_id=i.id and a.de_id=p_yo and a.tipo='estadia' and a.objeto_id=p_persona and a.leido_en is null and a.archivado_en is null);
end $$;

-- Agrega (sin revisión) o renombra una casa. Máximo 4; al agregar toma el primer color libre.
create function public.guardar_casa(p_familia uuid,p_cuenta uuid,p_id uuid,p_revision bigint,p_nombre text) returns jsonb language plpgsql security invoker set search_path='' as $$
declare k public.casas%rowtype;libre smallint;nuevo text:=btrim(coalesce(p_nombre,''));begin
 perform public.corresponsable_de(p_familia,p_cuenta);
 if p_id is null or nuevo='' or char_length(nuevo)>24 then raise exception 'DATOS_INVALIDOS';end if;
 select * into k from public.casas where id=p_id;
 if found and (k.familia_id<>p_familia or k.archivada_en is not null) then raise exception 'CASA_CAMBIO';end if;
 if found and k.nombre=nuevo then return jsonb_build_object('revision',k.revision);end if;
 if exists(select 1 from public.casas where familia_id=p_familia and archivada_en is null and id<>p_id and lower(nombre)=lower(nuevo)) then raise exception 'CASA_REPETIDA';end if;
 if k.id is not null then
  if p_revision is distinct from k.revision then raise exception 'CASA_CAMBIO';end if;
  update public.casas set nombre=nuevo,revision=revision+1 where id=p_id;
  return jsonb_build_object('revision',k.revision+1);
 end if;
 if p_revision is not null then raise exception 'CASA_CAMBIO';end if;
 select min(n) into libre from generate_series(1,4) n where not exists(select 1 from public.casas where familia_id=p_familia and archivada_en is null and orden=n);
 if libre is null then raise exception 'DATOS_INVALIDOS';end if;
 insert into public.casas(id,familia_id,nombre,orden) values(p_id,p_familia,nuevo,libre);
 return jsonb_build_object('revision',0);
end $$;
-- Quita una casa. Lo que la usaba queda sin anotar; las demás siguen igual.
create function public.quitar_casa(p_familia uuid,p_cuenta uuid,p_id uuid) returns jsonb language plpgsql security invoker set search_path='' as $$
begin
 perform public.corresponsable_de(p_familia,p_cuenta);
 update public.casas set archivada_en=now(),revision=revision+1 where familia_id=p_familia and id=p_id and archivada_en is null;
 if not found then return '{}'::jsonb;end if;
 update public.integrantes set casa_id=null where familia_id=p_familia and casa_id=p_id;
 delete from public.estadia_excepciones where familia_id=p_familia and casa_id=p_id;
 update public.estadias set noches='{}',revision=revision+1,actualizada_en=now() where familia_id=p_familia and p_id=any(noches);
 return '{}'::jsonb;
end $$;
create function public.elegir_casa(p_familia uuid,p_cuenta uuid,p_integrante uuid,p_casa uuid) returns jsonb language plpgsql security invoker set search_path='' as $$
begin
 perform public.corresponsable_de(p_familia,p_cuenta);
 if p_casa is not null and not exists(select 1 from public.casas where familia_id=p_familia and id=p_casa and archivada_en is null) then raise exception 'CASA_CAMBIO';end if;
 update public.integrantes set casa_id=p_casa where familia_id=p_familia and id=p_integrante and estado='activo';
 if not found then raise exception 'DATOS_INVALIDOS';end if;
 return '{}'::jsonb;
end $$;

create function public.guardar_estadia(p_familia uuid,p_cuenta uuid,p_persona uuid,p_revision bigint,p_inicio date,p_noches uuid[]) returns jsonb language plpgsql security invoker set search_path='' as $$
declare yo uuid;e public.estadias%rowtype;begin
 yo:=public.corresponsable_de(p_familia,p_cuenta);
 if p_noches is null or cardinality(p_noches) not in (0,7,14) or p_inicio is null or extract(isodow from p_inicio)<>1
  or not exists(select 1 from public.personas_a_cargo where familia_id=p_familia and id=p_persona and tipo<>'hogar' and archivada_en is null) then raise exception 'DATOS_INVALIDOS';end if;
 if (select count(*) from public.casas where familia_id=p_familia and archivada_en is null)<2
  or exists(select 1 from unnest(p_noches) n where not exists(select 1 from public.casas k where k.familia_id=p_familia and k.id=n and k.archivada_en is null)) then raise exception 'CASA_CAMBIO';end if;
 select * into e from public.estadias where persona_a_cargo_id=p_persona;
 if found and e.noches=p_noches and (e.inicio_ciclo=p_inicio or cardinality(p_noches)<14) then return jsonb_build_object('revision',e.revision);end if;
 if p_revision is distinct from e.revision then raise exception 'ESTADIA_CAMBIO';end if;
 insert into public.estadias(familia_id,persona_a_cargo_id,inicio_ciclo,noches) values(p_familia,p_persona,p_inicio,p_noches)
  on conflict(persona_a_cargo_id) do update set inicio_ciclo=excluded.inicio_ciclo,noches=excluded.noches,revision=public.estadias.revision+1,actualizada_en=now() returning * into e;
 perform public.anotar_estadia(p_familia,yo,p_persona);
 return jsonb_build_object('revision',e.revision);
end $$;

-- «Cambiar este día»: una o más noches en otra casa. Reemplaza los cambios que quedan dentro y borra los que ya pasaron.
create function public.cambiar_noches(p_familia uuid,p_cuenta uuid,p_id uuid,p_persona uuid,p_desde date,p_hasta date,p_casa uuid,p_motivo text) returns jsonb language plpgsql security invoker set search_path='' as $$
declare yo uuid;hoy date:=(now() at time zone 'America/Santiago')::date;begin
 yo:=public.corresponsable_de(p_familia,p_cuenta);
 if p_id is null or p_desde is null or p_hasta is null or p_desde<hoy or p_hasta<p_desde or p_hasta>hoy+366 or coalesce(p_motivo not in ('viaje','vacaciones','celebracion'),false)
  or not exists(select 1 from public.personas_a_cargo where familia_id=p_familia and id=p_persona and tipo<>'hogar' and archivada_en is null) then raise exception 'DATOS_INVALIDOS';end if;
 if exists(select 1 from public.estadia_excepciones where id=p_id and familia_id=p_familia and persona_a_cargo_id=p_persona and desde=p_desde and hasta=p_hasta and casa_id=p_casa) then return '{}'::jsonb;end if;
 if (select count(*) from public.casas where familia_id=p_familia and archivada_en is null)<2 or not exists(select 1 from public.casas where familia_id=p_familia and id=p_casa and archivada_en is null) then raise exception 'CASA_CAMBIO';end if;
 delete from public.estadia_excepciones where familia_id=p_familia and persona_a_cargo_id=p_persona and ((desde>=p_desde and hasta<=p_hasta) or hasta<hoy-7);
 insert into public.estadia_excepciones(id,familia_id,persona_a_cargo_id,desde,hasta,casa_id,motivo) values(p_id,p_familia,p_persona,p_desde,p_hasta,p_casa,p_motivo);
 perform public.anotar_estadia(p_familia,yo,p_persona);
 return '{}'::jsonb;
end $$;
create function public.quitar_noches(p_familia uuid,p_cuenta uuid,p_id uuid) returns jsonb language plpgsql security invoker set search_path='' as $$
declare yo uuid;quien uuid;begin
 yo:=public.corresponsable_de(p_familia,p_cuenta);
 delete from public.estadia_excepciones where familia_id=p_familia and id=p_id returning persona_a_cargo_id into quien;
 if quien is not null then perform public.anotar_estadia(p_familia,yo,quien);end if;
 return '{}'::jsonb;
end $$;

create or replace function public.leer_avisos(p_familia uuid,p_cuenta uuid) returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare yo uuid; salida jsonb;
begin
 select id into yo from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo';
 if yo is null then raise exception 'FUERA_DE_FAMILIA';end if;
 with ultimos as (
  -- Uno por tarea: el pago que avisó hace 3 días y hoy no aparece dos veces, tampoco al archivar el último.
  select distinct on (x.tarea_id) x.id,x.leido_en,x.archivado_en,x.enviar_en,jsonb_build_object('id',t.id,'titulo',case when x.regla='pedir_hora' then 'Pedir hora: ' else '' end||t.titulo,
    'plazo_fecha',t.plazo_fecha,'plazo_hora',to_char(t.plazo_hora,'HH24:MI')) as tarea
  from public.recordatorios x
  join public.tareas t on t.familia_id=x.familia_id and t.id=x.tarea_id
  left join public.ambitos b on b.familia_id=t.familia_id and b.id=t.ambito_id
  where x.familia_id=p_familia and x.destinatario_id=yo and x.estado<>'cancelado' and x.enviar_en<=now() and x.enviar_en>now()-interval '7 days'
   and t.ejecutor_id=yo and t.estado in ('pendiente','pospuesta') and not t.por_revisar
   and exists(select 1 from public.recordatorios_de_tarea(b.nombre,t.plazo_fecha,t.plazo_hora,t.pedir_hora) v where v.enviar_en=x.enviar_en)
   and not exists(select 1 from public.preferencias f where f.integrante_id=yo and f.canal_recordatorios='apagado')
  order by x.tarea_id,x.enviar_en desc,x.id
 ),visibles as (
  select a.id,a.tipo,a.de_id,a.leido_en,a.creado_en,case when p.id is null then null else jsonb_build_object(
    'id',p.id,'tipo',p.tipo,'estado',p.estado,'revision',p.revision,'respuesta_fecha',p.respuesta_fecha,'respuesta_nota',p.respuesta_nota,
    'titulo',coalesce(t.titulo,r.titulo),'plazo_fecha',t.plazo_fecha,'tarea_id',p.tarea_id,'responsabilidad_id',p.responsabilidad_id) end as propuesta,null::jsonb as tarea,
   case when a.tipo='estadia' then jsonb_build_object('id',n.id,'nombre',n.nombre) end as persona
  from public.avisos a
  left join public.propuestas p on a.objeto_tipo='propuesta' and p.familia_id=a.familia_id and p.id=a.objeto_id
  left join public.tareas t on t.familia_id=p.familia_id and t.id=p.tarea_id
  left join public.responsabilidades r on r.familia_id=p.familia_id and r.id=p.responsabilidad_id
  left join public.personas_a_cargo n on a.tipo='estadia' and n.familia_id=a.familia_id and n.id=a.objeto_id and n.archivada_en is null
  where a.familia_id=p_familia and a.para_id=yo and a.archivado_en is null and (a.objeto_tipo<>'propuesta' or p.id is not null)
   -- 0042: con una sola casa no se ve ningún aviso de estadías.
   and (a.tipo<>'estadia' or (n.id is not null and (select count(*) from public.casas k where k.familia_id=p_familia and k.archivada_en is null)>1))
  union all
  select u.id,'recordatorio',null::uuid,u.leido_en,u.enviar_en,null::jsonb,u.tarea,null::jsonb from ultimos u where u.archivado_en is null
 ),pagina as (select * from visibles order by creado_en desc,id limit 100)
 select jsonb_build_object('sin_leer',(select count(*) from visibles where leido_en is null),
  'avisos',coalesce((select jsonb_agg(to_jsonb(x) order by x.creado_en desc,x.id) from pagina x),'[]'::jsonb)) into salida;
 return salida;
end $$;

do $$declare f text;begin foreach f in array array['leer_casas(uuid,uuid)','corresponsable_de(uuid,uuid)','anotar_estadia(uuid,uuid,uuid)','guardar_casa(uuid,uuid,uuid,bigint,text)','quitar_casa(uuid,uuid,uuid)','elegir_casa(uuid,uuid,uuid,uuid)',
 'guardar_estadia(uuid,uuid,uuid,bigint,date,uuid[])','cambiar_noches(uuid,uuid,uuid,uuid,date,date,uuid,text)','quitar_noches(uuid,uuid,uuid)'] loop
 execute 'revoke all on function public.'||f||' from public,anon,authenticated';execute 'grant execute on function public.'||f||' to service_role';end loop;end $$;
-- Vuelta atrás: dejar de llamar; leer_avisos vuelve con el cuerpo de 0040.
