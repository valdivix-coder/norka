-- 4.1 · Responder propuestas y avisos de propuestas (§6.6, §6.14, §7.11). Requiere 0007, 0013, 0020 y 0023.
-- Aditiva: no reescribe ninguna función anterior ni modifica filas existentes.
-- Solo el destinatario responde. «Ajustar» es tomarlo con otra fecha o con una nota. Declinar no pide motivo.

alter table public.propuestas add column respuesta_fecha date,
 add column respuesta_nota text check(respuesta_nota is null or (btrim(respuesta_nota)<>'' and char_length(respuesta_nota)<=500));
alter table public.avisos add column archivado_en timestamptz;
create unique index avisos_propuesta_unico on public.avisos(familia_id,para_id,tipo,objeto_id) where tipo in ('propuesta','respuesta');
create index avisos_bandeja_idx on public.avisos(familia_id,para_id,creado_en desc) where archivado_en is null;
-- Lo único que se puede cambiar de un aviso es si se leyó o se archivó. No se borra ni se reescribe.
grant update(leido_en,archivado_en) on public.avisos to service_role;

-- Seis funciones crean propuestas (captura, plantillas, Resolver, Familia): el aviso sale de un solo lugar.
create function public.avisar_propuesta() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 insert into public.avisos(familia_id,para_id,de_id,tipo,objeto_tipo,objeto_id)
  values(new.familia_id,new.para_id,new.de_id,'propuesta','propuesta',new.id);
 return null;
end $$;
create trigger avisar_propuesta after insert on public.propuestas
 for each row when (new.estado='enviada') execute function public.avisar_propuesta();

create function public.responder_propuesta(p_familia uuid,p_cuenta uuid,p_propuesta uuid,p_revision bigint,p_respuesta text,
 p_fecha date default null,p_nota text default null)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare yo uuid; p public.propuestas%rowtype; t public.tareas%rowtype; r public.responsabilidades%rowtype;
 nota text:=nullif(btrim(coalesce(p_nota,'')),''); anterior uuid; persona uuid; ambito uuid;
 hoy date:=(now() at time zone 'America/Santiago')::date;
begin
 if p_propuesta is null or p_revision is null or p_revision<0 or p_respuesta is null or p_respuesta not in ('aceptada','ajustada','declinada')
  or (p_respuesta<>'ajustada' and (p_fecha is not null or nota is not null))
  or (p_respuesta='ajustada' and p_fecha is null and nota is null)
  or char_length(nota)>500 then raise exception 'DATOS_INVALIDOS';end if;
 select id into yo from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
 if yo is null then raise exception 'FUERA_DE_FAMILIA';end if;
 -- Para quien no la recibió, la propuesta no existe. Vale también para quien la envió.
 select * into p from public.propuestas where familia_id=p_familia and id=p_propuesta and para_id=yo;
 if not found then raise exception 'PROPUESTA_NO_ENCONTRADA';end if;
 if p.tipo<>'tarea' and p_fecha is not null then raise exception 'DATOS_INVALIDOS';end if;
 -- Primero el objeto y después la propuesta: el mismo orden que al proponer y al deshacer una captura.
 if p.tipo='tarea' then
  select * into t from public.tareas where familia_id=p_familia and id=p.tarea_id for update;
  anterior:=t.ejecutor_id;persona:=t.persona_a_cargo_id;ambito:=t.ambito_id;
 else
  select * into r from public.responsabilidades where familia_id=p_familia and id=p.responsabilidad_id for update;
  anterior:=r.titular_id;persona:=r.persona_a_cargo_id;ambito:=r.ambito_id;
 end if;
 select * into p from public.propuestas where familia_id=p_familia and id=p_propuesta and para_id=yo for update;
 if not found then raise exception 'PROPUESTA_NO_ENCONTRADA';end if;
 if p.estado<>'enviada' then
  -- Repetir el mismo envío no hace nada dos veces.
  if p.estado=p_respuesta and p.respuesta_fecha is not distinct from p_fecha and p.respuesta_nota is not distinct from nota then
   return jsonb_build_object('id',p.id,'estado',p.estado,'revision',p.revision);end if;
  raise exception 'YA_RESPONDIDA';
 end if;
 if p.revision<>p_revision then raise exception 'CONFLICTO_REVISION';end if;

 if p_respuesta<>'declinada' then
  if (p.tipo='tarea' and t.estado not in ('pendiente','pospuesta')) or (p.tipo<>'tarea' and r.estado='archivada') then raise exception 'OBJETO_NO_DISPONIBLE';end if;
  -- Si mientras tanto lo tiene una tercera persona, no se le quita sin que lo sepa.
  if anterior is not null and anterior not in (p.de_id,yo) then raise exception 'OBJETO_TOMADO';end if;
  if p.tipo='tarea' then
   update public.tareas set ejecutor_id=yo,revision=revision+1 where familia_id=p_familia and id=t.id;
   if p_fecha is not null then update public.tareas set plazo_fecha=p_fecha where familia_id=p_familia and id=t.id;end if;
  else
   -- Lo dictado para otra persona nace en pausa y empieza cuando esa persona lo toma.
   update public.responsabilidades set titular_id=yo,revision=revision+1,
    estado=case when p.tipo='nueva_responsabilidad' and estado='pausada' then 'activa' else estado end
    where familia_id=p_familia and id=r.id;
   -- Las repeticiones ya creadas de hoy en adelante la siguen. Lo atrasado queda donde estaba.
   update public.tareas set ejecutor_id=yo,revision=revision+1 where familia_id=p_familia and responsabilidad_id=r.id
    and ocurrencia is not null and estado in ('pendiente','pospuesta') and plazo_fecha>=hoy and ejecutor_id is not distinct from anterior
    and ejecutor_id is distinct from yo;
   perform public.generar_tareas_recurrentes(hoy,p_familia);
  end if;
  perform public.programar_recordatorios(now(),p_familia);
 end if;

 update public.propuestas set estado=p_respuesta,respondida_en=now(),respuesta_fecha=p_fecha,respuesta_nota=nota,revision=revision+1
  where familia_id=p_familia and id=p.id returning * into p;
 update public.avisos set leido_en=now() where familia_id=p_familia and para_id=yo and tipo='propuesta' and objeto_id=p.id and leido_en is null;
 insert into public.avisos(familia_id,para_id,de_id,tipo,objeto_tipo,objeto_id) values(p_familia,p.de_id,yo,'respuesta','propuesta',p.id);
 -- Declinar nunca se muestra en Actividad.
 insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id,persona_a_cargo_id,ambito_id,en_actividad)
  values(p_familia,yo,case when p_respuesta='declinada' then 'propuesta_declinada' else 'propuesta_aceptada' end,'propuesta',p.id,persona,ambito,p_respuesta<>'declinada');
 return jsonb_build_object('id',p.id,'estado',p.estado,'revision',p.revision);
end $$;

-- Bandeja propia: los 100 más nuevos sin archivar. Omite el aviso de una propuesta que se deshizo.
create function public.leer_avisos(p_familia uuid,p_cuenta uuid) returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare yo uuid; salida jsonb;
begin
 select id into yo from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo';
 if yo is null then raise exception 'FUERA_DE_FAMILIA';end if;
 with visibles as (
  select a.id,a.tipo,a.de_id,a.leido_en,a.creado_en,case when p.id is null then null else jsonb_build_object(
    'id',p.id,'tipo',p.tipo,'estado',p.estado,'revision',p.revision,'respuesta_fecha',p.respuesta_fecha,'respuesta_nota',p.respuesta_nota,
    'titulo',coalesce(t.titulo,r.titulo),'plazo_fecha',t.plazo_fecha,'tarea_id',p.tarea_id,'responsabilidad_id',p.responsabilidad_id) end as propuesta
  from public.avisos a
  left join public.propuestas p on a.objeto_tipo='propuesta' and p.familia_id=a.familia_id and p.id=a.objeto_id
  left join public.tareas t on t.familia_id=p.familia_id and t.id=p.tarea_id
  left join public.responsabilidades r on r.familia_id=p.familia_id and r.id=p.responsabilidad_id
  where a.familia_id=p_familia and a.para_id=yo and a.archivado_en is null and (a.objeto_tipo<>'propuesta' or p.id is not null)
 ),pagina as (select * from visibles order by creado_en desc,id limit 100)
 select jsonb_build_object('sin_leer',(select count(*) from visibles where leido_en is null),
  'avisos',coalesce((select jsonb_agg(to_jsonb(x) order by x.creado_en desc,x.id) from pagina x),'[]'::jsonb)) into salida;
 return salida;
end $$;

-- Leer, archivar o recuperar avisos propios. Con p_ids null y «leer» marca todos.
create function public.marcar_avisos(p_familia uuid,p_cuenta uuid,p_accion text,p_ids uuid[] default null) returns integer
language plpgsql security invoker set search_path='' as $$
declare yo uuid; n integer;
begin
 if p_accion is null or p_accion not in ('leer','archivar','recuperar') or (p_ids is null and p_accion<>'leer')
  or (p_ids is not null and cardinality(p_ids) not between 1 and 100) then raise exception 'DATOS_INVALIDOS';end if;
 select id into yo from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
 if yo is null then raise exception 'FUERA_DE_FAMILIA';end if;
 if p_ids is not null and exists(select 1 from unnest(p_ids) i where not exists(
  select 1 from public.avisos where familia_id=p_familia and para_id=yo and id=i)) then raise exception 'AVISO_NO_ENCONTRADO';end if;
 if p_accion='leer' then
  update public.avisos set leido_en=now() where familia_id=p_familia and para_id=yo and leido_en is null
   and case when p_ids is null then archivado_en is null else id=any(p_ids) end;
 elsif p_accion='archivar' then
  update public.avisos set archivado_en=now(),leido_en=coalesce(leido_en,now()) where familia_id=p_familia and para_id=yo and id=any(p_ids) and archivado_en is null;
 else
  update public.avisos set archivado_en=null where familia_id=p_familia and para_id=yo and id=any(p_ids) and archivado_en is not null;
 end if;
 get diagnostics n=row_count;return n;
end $$;

revoke all on function public.avisar_propuesta(),public.responder_propuesta(uuid,uuid,uuid,bigint,text,date,text),
 public.leer_avisos(uuid,uuid),public.marcar_avisos(uuid,uuid,text,uuid[]) from public,anon,authenticated,service_role;
grant execute on function public.responder_propuesta(uuid,uuid,uuid,bigint,text,date,text),
 public.leer_avisos(uuid,uuid),public.marcar_avisos(uuid,uuid,text,uuid[]) to service_role;
-- Vuelta atrás: el servidor deja de llamar a estas funciones; las propuestas y los avisos se conservan.
-- Si el disparador molestara: alter table public.propuestas disable trigger avisar_propuesta (solo con orden escrita).
-- Cualquier reversión DDL requiere otra migración, sin borrar filas.
