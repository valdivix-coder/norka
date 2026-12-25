-- 4.8 · Propuestas sin conflicto (§6.6 y §6.19). Requiere 0016 y 0026.
-- 1. «Ajustar» ya no admite texto libre. 2. Lo declinado descansa 30 días.
-- No modifica ni borra filas: las notas ya escritas se conservan y se siguen leyendo.
-- Compatible con la app anterior y con la nueva: mismas firmas y mismos permisos.

-- Fecha que tenía la tarea al responder. Sirve para saber si cambió desde entonces.
alter table public.propuestas add column plazo_al_responder date;

create or replace function public.proponer_objeto(p_familia uuid,p_cuenta uuid,p_objeto text,p_objeto_id uuid,p_revision bigint,p_para uuid,p_propuesta uuid)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare autor uuid; revision_actual bigint; estado_actual text; persona uuid; ambito uuid; anterior public.propuestas%rowtype; tipo_propuesta text;
 plazo_actual date; vuelve date;
begin
 select id into autor from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
 if autor is null then raise exception 'FUERA_DE_FAMILIA';end if;
 if p_propuesta is null or p_objeto_id is null or p_revision is null or p_revision<0 or p_objeto is null or p_objeto not in ('tarea','responsabilidad') then raise exception 'DATOS_INVALIDOS';end if;
 perform 1 from public.integrantes where familia_id=p_familia and id=p_para and estado='activo' for share;
 if p_para is null or p_para=autor or not found then raise exception 'PARA_INVALIDO';end if;
 -- El bloqueo del objeto serializa las propuestas concurrentes a ese objeto.
 if p_objeto='tarea' then
  select revision,estado,persona_a_cargo_id,ambito_id,plazo_fecha into revision_actual,estado_actual,persona,ambito,plazo_actual from public.tareas where familia_id=p_familia and id=p_objeto_id and not por_revisar for update;
  tipo_propuesta:='tarea';
 else
  select revision,estado,persona_a_cargo_id,ambito_id into revision_actual,estado_actual,persona,ambito from public.responsabilidades where familia_id=p_familia and id=p_objeto_id for update;
  tipo_propuesta:='cambio_titular';
 end if;
 if revision_actual is null then raise exception 'OBJETO_NO_DISPONIBLE';end if;
 select * into anterior from public.propuestas where id=p_propuesta;
 if found then
  if anterior.familia_id<>p_familia or anterior.de_id<>autor or anterior.para_id<>p_para or anterior.tipo<>tipo_propuesta or coalesce(anterior.tarea_id,anterior.responsabilidad_id)<>p_objeto_id then raise exception 'ID_EN_USO';end if;
  return jsonb_build_object('estado',anterior.estado,'propuesta_id',anterior.id);
 end if;
 if revision_actual<>p_revision then raise exception 'CONFLICTO_REVISION';end if;
 if (p_objeto='tarea' and estado_actual not in ('pendiente','pospuesta')) or (p_objeto='responsabilidad' and estado_actual='archivada') then raise exception 'OBJETO_NO_DISPONIBLE';end if;
 select * into anterior from public.propuestas where familia_id=p_familia and de_id=autor and para_id=p_para and estado='enviada' and tipo=tipo_propuesta
  and (case when p_objeto='tarea' then tarea_id else responsabilidad_id end)=p_objeto_id order by creado_en,id limit 1;
 if found then return jsonb_build_object('estado','enviada','propuesta_id',anterior.id);end if;
 -- No insistir: lo último que esa persona me declinó sobre esto descansa 30 días. Una tarea puede volver antes si cambió su fecha.
 -- Solo mira mis propuestas: a otra persona de la familia no se le dice que hubo un «no».
 select * into anterior from public.propuestas where familia_id=p_familia and de_id=autor and para_id=p_para and estado<>'enviada'
  and (case when p_objeto='tarea' then tarea_id else responsabilidad_id end)=p_objeto_id order by respondida_en desc,id limit 1;
 if found and anterior.estado='declinada' then
  vuelve:=(anterior.respondida_en at time zone 'America/Santiago')::date+30;
  if vuelve>(now() at time zone 'America/Santiago')::date and not (p_objeto='tarea' and plazo_actual is distinct from anterior.plazo_al_responder) then
   raise exception 'PROPUESTA_EN_PAUSA' using detail=vuelve::text;end if;
 end if;
 begin
  insert into public.propuestas(id,familia_id,de_id,para_id,tipo,tarea_id,responsabilidad_id)
   values(p_propuesta,p_familia,autor,p_para,tipo_propuesta,case when p_objeto='tarea' then p_objeto_id end,case when p_objeto='responsabilidad' then p_objeto_id end);
 exception when unique_violation then raise exception 'ID_EN_USO';end;
 insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id,persona_a_cargo_id,ambito_id,en_actividad)
  values(p_familia,autor,'propuesta_enviada','propuesta',p_propuesta,persona,ambito,false);
 return jsonb_build_object('estado','enviada','propuesta_id',p_propuesta);
end $$;

create or replace function public.responder_propuesta(p_familia uuid,p_cuenta uuid,p_propuesta uuid,p_revision bigint,p_respuesta text,
 p_fecha date default null,p_nota text default null)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare yo uuid; p public.propuestas%rowtype; t public.tareas%rowtype; r public.responsabilidades%rowtype;
 nota text:=nullif(btrim(coalesce(p_nota,'')),''); anterior uuid; persona uuid; ambito uuid;
 hoy date:=(now() at time zone 'America/Santiago')::date;
begin
 if p_propuesta is null or p_revision is null or p_revision<0 or p_respuesta is null or p_respuesta not in ('aceptada','ajustada','declinada')
  or (p_respuesta<>'ajustada' and (p_fecha is not null or nota is not null))
  or (p_respuesta='ajustada' and p_fecha is null and nota is null) then raise exception 'DATOS_INVALIDOS';end if;
 select id into yo from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
 if yo is null then raise exception 'FUERA_DE_FAMILIA';end if;
 -- Para quien no la recibió, la propuesta no existe. Vale también para quien la envió.
 select * into p from public.propuestas where familia_id=p_familia and id=p_propuesta and para_id=yo;
 if not found then raise exception 'PROPUESTA_NO_ENCONTRADA';end if;
 -- Sin texto libre entre personas: una tarea se ajusta con otra fecha; una responsabilidad, con una de dos frases.
 if p_respuesta='ajustada' and ((p.tipo='tarea' and (p_fecha is null or nota is not null))
  or (p.tipo<>'tarea' and (p_fecha is not null or nota not in ('Me sirve tener los datos','Me sirve ver cómo se hace')))) then raise exception 'DATOS_INVALIDOS';end if;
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

 update public.propuestas set estado=p_respuesta,respondida_en=now(),respuesta_fecha=p_fecha,respuesta_nota=nota,
  plazo_al_responder=case when p.tipo='tarea' then t.plazo_fecha end,revision=revision+1
  where familia_id=p_familia and id=p.id returning * into p;
 update public.avisos set leido_en=now() where familia_id=p_familia and para_id=yo and tipo='propuesta' and objeto_id=p.id and leido_en is null;
 insert into public.avisos(familia_id,para_id,de_id,tipo,objeto_tipo,objeto_id) values(p_familia,p.de_id,yo,'respuesta','propuesta',p.id);
 -- Declinar nunca se muestra en Actividad.
 insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id,persona_a_cargo_id,ambito_id,en_actividad)
  values(p_familia,yo,case when p_respuesta='declinada' then 'propuesta_declinada' else 'propuesta_aceptada' end,'propuesta',p.id,persona,ambito,p_respuesta<>'declinada');
 return jsonb_build_object('id',p.id,'estado',p.estado,'revision',p.revision);
end $$;

revoke all on function public.proponer_objeto(uuid,uuid,text,uuid,bigint,uuid,uuid),
 public.responder_propuesta(uuid,uuid,uuid,bigint,text,date,text) from public,anon,authenticated,service_role;
grant execute on function public.proponer_objeto(uuid,uuid,text,uuid,bigint,uuid,uuid),
 public.responder_propuesta(uuid,uuid,uuid,bigint,text,date,text) to service_role;
-- Vuelta atrás, solo con orden escrita: otra migración que repita los cuerpos de 0016 y 0026. La columna puede quedar.
