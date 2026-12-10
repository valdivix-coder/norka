-- BORRADOR · Etapa A de 3.1. No aplicar antes de revisión S-4 del SHA-256 exacto.
-- Solo objetos aditivos; independiente de 0008. Catálogo y tipos validados por el servidor.
create unique index responsabilidades_plantilla_unica
 on public.responsabilidades(familia_id,persona_a_cargo_id,plantilla)
 where plantilla is not null and estado <> 'archivada';

create function public.activar_plantilla(
 p_familia uuid,p_cuenta uuid,p_responsabilidad uuid,p_persona uuid,
 p_plantilla text,p_ambito text,p_titulo text,p_recurrencia jsonb,
 p_minutos integer,p_seguimiento integer,p_modo text,p_para uuid)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
 autor uuid; amb uuid; titular uuid; propuesta uuid; activos bigint;
 existente public.responsabilidades%rowtype;
begin
 select id into autor from public.integrantes
  where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
 if autor is null then raise exception 'FUERA_DE_FAMILIA'; end if;
 perform 1 from public.personas_a_cargo
  where familia_id=p_familia and id=p_persona and archivada_en is null for share;
 if not found then raise exception 'PERSONA_INVALIDA'; end if;
 select id into amb from public.ambitos where familia_id=p_familia and nombre=p_ambito for share;
 if amb is null then raise exception 'AMBITO_INVALIDO'; end if;
 if p_responsabilidad is null or p_plantilla is null or btrim(p_plantilla)=''
  or p_titulo is null or btrim(p_titulo)='' or p_minutos is null or p_minutos<0
  or (p_seguimiento is not null and p_seguimiento<=0)
  or (p_recurrencia is not null and jsonb_typeof(p_recurrencia)<>'object') then
  raise exception 'DATOS_INVALIDOS';
 end if;
 select * into existente from public.responsabilidades where id=p_responsabilidad;
 if found then
  if existente.familia_id<>p_familia or existente.persona_a_cargo_id<>p_persona
   or existente.plantilla is distinct from p_plantilla then raise exception 'ID_EN_USO';end if;
  select id into propuesta from public.propuestas where familia_id=p_familia
   and responsabilidad_id=existente.id and tipo='nueva_responsabilidad' order by creado_en,id limit 1;
  return jsonb_build_object('estado','activada','responsabilidad_id',existente.id,'titular_id',existente.titular_id,'propuesta_id',propuesta);
 end if;
 select * into existente from public.responsabilidades where familia_id=p_familia
  and persona_a_cargo_id=p_persona and plantilla=p_plantilla and estado<>'archivada';
 if found then return jsonb_build_object('estado','duplicada','responsabilidad_id',existente.id,'titular_id',existente.titular_id,'propuesta_id',null);end if;
 select count(*) into activos from public.integrantes where familia_id=p_familia and estado='activo';
 if activos=1 then titular:=autor;
 else
  if p_modo is null or p_modo not in ('yo','otro','sin_titular') then raise exception 'MODO_REQUERIDO';end if;
  if p_modo='yo' then titular:=autor;
  elsif p_modo='otro' then
   perform 1 from public.integrantes where familia_id=p_familia and id=p_para and estado='activo' and id<>autor for share;
   if not found then raise exception 'PARA_INVALIDO';end if;
  end if;
 end if;
 begin
  insert into public.responsabilidades(id,familia_id,persona_a_cargo_id,ambito_id,titulo,titular_id,recurrencia,minutos_estimados,seguimiento_meses,plantilla,estado)
   values(p_responsabilidad,p_familia,p_persona,amb,p_titulo,titular,p_recurrencia,p_minutos,p_seguimiento,p_plantilla,'activa');
 exception when unique_violation then
  -- Otra transacción puede haber ganado el mismo UUID o la clave de duplicado.
  select * into existente from public.responsabilidades where id=p_responsabilidad;
  if found then
   if existente.familia_id<>p_familia or existente.persona_a_cargo_id<>p_persona
    or existente.plantilla is distinct from p_plantilla then raise exception 'ID_EN_USO';end if;
   select id into propuesta from public.propuestas where familia_id=p_familia
    and responsabilidad_id=existente.id and tipo='nueva_responsabilidad' order by creado_en,id limit 1;
   return jsonb_build_object('estado','activada','responsabilidad_id',existente.id,'titular_id',existente.titular_id,'propuesta_id',propuesta);
  end if;
  select * into existente from public.responsabilidades where familia_id=p_familia
   and persona_a_cargo_id=p_persona and plantilla=p_plantilla and estado<>'archivada';
  if not found then raise;end if;
  return jsonb_build_object('estado','duplicada','responsabilidad_id',existente.id,'titular_id',existente.titular_id,'propuesta_id',null);
 end;
 if activos>1 and p_modo='otro' then
  insert into public.propuestas(familia_id,de_id,para_id,tipo,responsabilidad_id,estado)
   values(p_familia,autor,p_para,'nueva_responsabilidad',p_responsabilidad,'enviada') returning id into propuesta;
 end if;
 insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id,persona_a_cargo_id,ambito_id,en_actividad)
  values(p_familia,autor,'responsabilidad_agregada','responsabilidad',p_responsabilidad,p_persona,amb,true);
 return jsonb_build_object('estado','activada','responsabilidad_id',p_responsabilidad,'titular_id',titular,'propuesta_id',propuesta);
end $$;
revoke all on function public.activar_plantilla(uuid,uuid,uuid,uuid,text,text,text,jsonb,integer,integer,text,uuid) from public,anon,authenticated;
grant execute on function public.activar_plantilla(uuid,uuid,uuid,uuid,text,text,text,jsonb,integer,integer,text,uuid) to service_role;
-- Vuelta atrás (solo tras revisión):
-- drop function public.activar_plantilla(uuid,uuid,uuid,uuid,text,text,text,jsonb,integer,integer,text,uuid);
-- drop index public.responsabilidades_plantilla_unica;
