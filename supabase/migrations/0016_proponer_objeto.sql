-- 3.6/3.7: solo crear propuestas; responderlas sigue reservado a 4.1.
-- Aditiva, invoker, sin políticas nuevas. Nunca cambia titular/ejecutor de otra persona.
create function public.proponer_objeto(p_familia uuid,p_cuenta uuid,p_objeto text,p_objeto_id uuid,p_revision bigint,p_para uuid,p_propuesta uuid)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare autor uuid; revision_actual bigint; estado_actual text; persona uuid; ambito uuid; anterior public.propuestas%rowtype; tipo_propuesta text;
begin
 select id into autor from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
 if autor is null then raise exception 'FUERA_DE_FAMILIA';end if;
 if p_propuesta is null or p_objeto_id is null or p_revision is null or p_revision<0 or p_objeto is null or p_objeto not in ('tarea','responsabilidad') then raise exception 'DATOS_INVALIDOS';end if;
 perform 1 from public.integrantes where familia_id=p_familia and id=p_para and estado='activo' for share;
 if p_para is null or p_para=autor or not found then raise exception 'PARA_INVALIDO';end if;
 -- El bloqueo del objeto serializa las propuestas concurrentes a ese objeto.
 if p_objeto='tarea' then
  select revision,estado,persona_a_cargo_id,ambito_id into revision_actual,estado_actual,persona,ambito from public.tareas where familia_id=p_familia and id=p_objeto_id and not por_revisar for update;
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
 begin
  insert into public.propuestas(id,familia_id,de_id,para_id,tipo,tarea_id,responsabilidad_id)
   values(p_propuesta,p_familia,autor,p_para,tipo_propuesta,case when p_objeto='tarea' then p_objeto_id end,case when p_objeto='responsabilidad' then p_objeto_id end);
 exception when unique_violation then raise exception 'ID_EN_USO';end;
 insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id,persona_a_cargo_id,ambito_id,en_actividad)
  values(p_familia,autor,'propuesta_enviada','propuesta',p_propuesta,persona,ambito,false);
 return jsonb_build_object('estado','enviada','propuesta_id',p_propuesta);
end $$;
revoke all on function public.proponer_objeto(uuid,uuid,text,uuid,bigint,uuid,uuid) from public,anon,authenticated;
grant execute on function public.proponer_objeto(uuid,uuid,text,uuid,bigint,uuid,uuid) to service_role;
-- Vuelta atrás: dejar de llamar. Solo por orden escrita: drop function public.proponer_objeto(uuid,uuid,text,uuid,bigint,uuid,uuid);
-- Las propuestas/actividad existentes se conservan.
