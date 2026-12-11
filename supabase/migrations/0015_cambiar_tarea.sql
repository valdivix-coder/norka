-- 3.5 · Cambios de una tarea desde Hoy (§8.1): Hecho, Posponer, Cambiar plazo, Editar, Descartar
-- y Restaurar (lo usa «Deshacer»). Requiere 0007 (actividad) y 0013 (recordatorios y plazo obligatorio).
-- Una sola función atómica: comprueba que quien actúa es integrante activo, que la revisión es la
-- que la pantalla vio (dos personas a la vez no se pisan) y deja una línea en actividad.
-- No borra nada: «Descartar» cambia el estado y «Restaurar» lo devuelve.

create function public.cambiar_tarea(p_familia uuid,p_cuenta uuid,p_tarea uuid,p_revision bigint,p_accion text,
  p_fecha date default null,p_hora time default null,p_titulo text default null,p_estado text default null)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare autor uuid; t public.tareas%rowtype; titulo_limpio text; tipo_actividad text;
begin
  if p_familia is null or p_cuenta is null or p_tarea is null or p_revision is null
     or p_accion is null or p_accion not in ('hecha','posponer','cambiar_plazo','editar','descartar','restaurar')
     or (p_hora is not null and p_fecha is null) then raise exception 'DATOS_INVALIDOS'; end if;
  select id into autor from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
  if autor is null then raise exception 'FUERA_DE_FAMILIA'; end if;
  select * into t from public.tareas where familia_id=p_familia and id=p_tarea for update;
  if not found then raise exception 'TAREA_NO_ENCONTRADA'; end if;
  if t.revision<>p_revision then raise exception 'CONFLICTO_REVISION'; end if;
  -- Las tareas por revisar se corrigen en su tarjeta de captura (2.7), no desde Hoy.
  if t.por_revisar then raise exception 'TAREA_POR_REVISAR'; end if;
  if p_accion<>'restaurar' and t.estado not in ('pendiente','pospuesta') then raise exception 'TAREA_CERRADA'; end if;

  if p_accion='hecha' then
    update public.tareas set estado='hecha',cerrada_por=autor,cerrada_en=now(),revision=revision+1
      where id=t.id returning * into t;
    tipo_actividad:='tarea_hecha';
  elsif p_accion='posponer' then
    if p_fecha is null then raise exception 'DATOS_INVALIDOS'; end if;
    update public.tareas set estado='pospuesta',plazo_fecha=p_fecha,plazo_hora=p_hora,revision=revision+1
      where id=t.id returning * into t;
    tipo_actividad:='tarea_pospuesta';
  elsif p_accion='cambiar_plazo' then
    update public.tareas set plazo_fecha=p_fecha,plazo_hora=p_hora,revision=revision+1
      where id=t.id returning * into t;
    tipo_actividad:='tarea_plazo';
  elsif p_accion='editar' then
    titulo_limpio:=btrim(coalesce(p_titulo,''));
    if titulo_limpio='' or char_length(titulo_limpio)>200 then raise exception 'DATOS_INVALIDOS'; end if;
    update public.tareas set titulo=titulo_limpio,revision=revision+1 where id=t.id returning * into t;
    tipo_actividad:='tarea_editada';
  elsif p_accion='descartar' then
    update public.tareas set estado='descartada',revision=revision+1 where id=t.id returning * into t;
    tipo_actividad:='tarea_descartada';
  else
    -- «Deshacer»: vuelve al estado y plazo que la pantalla tenía antes del cambio.
    if p_estado is null or p_estado not in ('pendiente','pospuesta') then raise exception 'DATOS_INVALIDOS'; end if;
    update public.tareas set estado=p_estado,plazo_fecha=p_fecha,plazo_hora=p_hora,cerrada_por=null,cerrada_en=null,
      revision=revision+1 where id=t.id returning * into t;
    -- Un «Hecho» deshecho deja de aparecer en Actividad.
    update public.actividad set en_actividad=false
      where familia_id=p_familia and objeto_tipo='tarea' and objeto_id=t.id and tipo='tarea_hecha' and en_actividad;
    tipo_actividad:='tarea_restaurada';
  end if;

  insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id,persona_a_cargo_id,ambito_id,en_actividad)
    values(p_familia,autor,tipo_actividad,'tarea',t.id,t.persona_a_cargo_id,t.ambito_id,tipo_actividad='tarea_hecha');
  -- Los recordatorios siguen al plazo y al estado nuevos (cancela los que ya no corresponden).
  perform public.programar_recordatorios(now(),p_familia);
  return jsonb_build_object('id',t.id,'familia_id',t.familia_id,'titulo',t.titulo,'estado',t.estado,
    'plazo_fecha',t.plazo_fecha,'plazo_hora',t.plazo_hora,'por_revisar',t.por_revisar,'persona_a_cargo_id',t.persona_a_cargo_id,
    'ambito_id',t.ambito_id,'ejecutor_id',t.ejecutor_id,'cerrada_por',t.cerrada_por,'cerrada_en',t.cerrada_en,'revision',t.revision);
end $$;

revoke all on function public.cambiar_tarea(uuid,uuid,uuid,bigint,text,date,time,text,text) from public,anon,authenticated;
grant execute on function public.cambiar_tarea(uuid,uuid,uuid,bigint,text,date,time,text,text) to service_role;

-- Vuelta atrás (solo con orden del auditor; las tareas y la actividad se conservan):
-- drop function public.cambiar_tarea(uuid,uuid,uuid,bigint,text,date,time,text,text);
