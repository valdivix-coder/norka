-- 3.7. Aditiva. No borra filas y no asigna a otra persona.
alter table public.ambitos add column archivada boolean not null default false;
-- Identidad estable del ámbito base: permite renombrarlo sin romper el catálogo congelado.
alter table public.ambitos add column nombre_base text check(nombre_base is null or nombre_base in ('Salud','Colegio','Pagos y finanzas','Crianza diaria','Hogar','Mascotas','Trámites','Compras'));
update public.ambitos set nombre_base=nombre where nombre in ('Salud','Colegio','Pagos y finanzas','Crianza diaria','Hogar','Mascotas','Trámites','Compras');
create unique index ambitos_nombre_base on public.ambitos(familia_id,nombre_base) where nombre_base is not null;
create or replace function public.inicializar_familia() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.personas_a_cargo(familia_id,tipo,nombre,color,icono)
    values (new.id,'hogar','El hogar','ambito-hogar','puerta');
  insert into public.ambitos(familia_id,nombre,color,icono,orden,exige_plazo,nombre_base)
    select new.id, nombre, color, icono, orden, exige_plazo, nombre
    from (values
      ('Salud','ambito-salud','cruz',1,true),
      ('Colegio','ambito-colegio','birrete',2,true),
      ('Pagos y finanzas','ambito-pagos','tarjeta',3,true),
      ('Crianza diaria','ambito-crianza','corazon',4,false),
      ('Hogar','ambito-hogar','puerta',5,false),
      ('Mascotas','ambito-mascotas','huella',6,false),
      ('Trámites','ambito-tramites','documento',7,true),
      ('Compras','ambito-compras','bolsa',8,false)
    ) as iniciales(nombre,color,icono,orden,exige_plazo);
  return new;
end;
$$;
revoke all on function public.inicializar_familia() from public, anon, authenticated;
grant execute on function public.inicializar_familia() to service_role;

create table public.plantillas_familia(
 id uuid primary key, familia_id uuid not null references public.familias(id), titulo text not null check(btrim(titulo)<>'' and char_length(titulo)<=200),
 ambito_id uuid not null, recurrencia jsonb, minutos_estimados integer check(minutos_estimados between 0 and 2147483647),seguimiento_meses integer check(seguimiento_meses between 1 and 2147483647),
 archivada boolean not null default false,revision bigint not null default 0,creado_en timestamptz not null default now(),
 unique(familia_id,id),foreign key(familia_id,ambito_id) references public.ambitos(familia_id,id),check(seguimiento_meses is null or recurrencia is null));
alter table public.plantillas_familia enable row level security;
revoke all on public.plantillas_familia from public,anon,authenticated;
grant select,insert,update on public.plantillas_familia to service_role;
create function public.editar_familia(p_familia uuid,p_cuenta uuid,p_tipo text,p_id uuid,p_revision bigint,p_datos jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare autor uuid;previo jsonb;salida jsonb;permitidos text[];r public.responsabilidades%rowtype;t public.tareas%rowtype;a public.ambitos%rowtype;pf public.plantillas_familia%rowtype;persona uuid;ambito uuid;responsable uuid;creando boolean:=false;begin
 select id into autor from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
 if autor is null then raise exception 'FUERA_DE_FAMILIA';end if;
 if p_id is null or p_revision is null or p_revision < -1 or jsonb_typeof(p_datos) is distinct from 'object' or p_datos='{}'::jsonb then raise exception 'DATOS_INVALIDOS';end if;
 case p_tipo
 when 'responsabilidad' then permitidos:=array['titulo','persona_a_cargo_id','ambito_id','minutos_estimados','recurrencia','seguimiento_meses','titular_id','estado','telefono','enlace'];
 when 'tarea' then permitidos:=array['titulo','persona_a_cargo_id','ambito_id','minutos_estimados','plazo_fecha','plazo_hora','ejecutor_id','estado'];
 when 'ambito' then permitidos:=array['nombre','color','icono','orden','archivada'];
 when 'plantilla' then permitidos:=array['titulo','ambito_id','minutos_estimados','recurrencia','seguimiento_meses','archivada'];
 else raise exception 'DATOS_INVALIDOS';end case;
 if exists(select 1 from jsonb_object_keys(p_datos) k where not(k=any(permitidos))) then raise exception 'DATOS_INVALIDOS';end if;
 -- Un bloqueo por familia serializa nuevas filas, reordenamientos y archivos de ámbitos frente a cambios de responsabilidad.
 perform 1 from public.familias where id=p_familia for update;
 if p_tipo='responsabilidad' then select to_jsonb(x) into previo from public.responsabilidades x where familia_id=p_familia and id=p_id for update;
 elsif p_tipo='tarea' then select to_jsonb(x) into previo from public.tareas x where familia_id=p_familia and id=p_id and not por_revisar for update;
 elsif p_tipo='ambito' then select to_jsonb(x) into previo from public.ambitos x where familia_id=p_familia and id=p_id for update;
 else select to_jsonb(x) into previo from public.plantillas_familia x where familia_id=p_familia and id=p_id for update;end if;
 if p_revision=-1 then
  if previo is not null then if previo @> p_datos then return previo;else raise exception 'ID_EN_USO';end if;end if;creando:=true;
 elsif previo is null then raise exception 'REGISTRO_AUSENTE';
 elsif (previo->>'revision')::bigint<>p_revision then raise exception 'CONFLICTO_REVISION';end if;
 if creando and ((p_tipo='responsabilidad' and p_datos?'estado' and p_datos->>'estado'<>'activa') or (p_tipo='tarea' and p_datos?'estado' and p_datos->>'estado'<>'pendiente') or (p_tipo in ('ambito','plantilla') and p_datos->>'archivada'='true')) then raise exception 'DATOS_INVALIDOS';end if;
 if p_tipo in ('responsabilidad','tarea','plantilla') then
  salida:=coalesce(previo,'{}')||p_datos;
  persona:=(salida->>'persona_a_cargo_id')::uuid;ambito:=(salida->>'ambito_id')::uuid;
  if (p_tipo='responsabilidad' or persona is not null) and (persona is null or not exists(select 1 from public.personas_a_cargo where familia_id=p_familia and id=persona and (archivada_en is null or (not creando and p_datos->>'estado' in ('archivada','descartada'))))) then raise exception 'PERSONA_INVALIDA';end if;
  if (p_tipo<>'tarea' or ambito is not null) and (ambito is null or not exists(select 1 from public.ambitos where familia_id=p_familia and id=ambito and not archivada)) then raise exception 'AMBITO_INVALIDO';end if;
  if btrim(coalesce(salida->>'titulo',''))='' or char_length(salida->>'titulo')>200 or (salida->>'minutos_estimados')::int not between 0 and 2147483647 then raise exception 'DATOS_INVALIDOS';end if;
  if p_tipo in ('responsabilidad','plantilla') then
   if salida->'recurrencia' is not null and salida->'recurrencia'<>'null'::jsonb and jsonb_typeof(salida->'recurrencia')<>'object' then raise exception 'DATOS_INVALIDOS';end if;
   if salida->>'seguimiento_meses' is not null and salida->>'recurrencia' is not null then raise exception 'DATOS_INVALIDOS';end if;
  end if;
 end if;
 if p_tipo='responsabilidad' then
  r:=jsonb_populate_record(null::public.responsabilidades,salida);
  if r.titular_id is not null and (r.titular_id<>autor and (creando or p_datos?'titular_id')) then raise exception 'REQUIERE_PROPUESTA';end if;
  if p_datos?'titular_id' and r.titular_id is null and previo->>'titular_id' is not null and (previo->>'titular_id')::uuid<>autor then raise exception 'REQUIERE_PROPUESTA';end if;
  responsable:=r.titular_id;
  if creando then insert into public.responsabilidades(id,familia_id,persona_a_cargo_id,ambito_id,titulo,titular_id,recurrencia,minutos_estimados,seguimiento_meses,telefono,enlace)
   values(p_id,p_familia,persona,ambito,r.titulo,r.titular_id,r.recurrencia,r.minutos_estimados,r.seguimiento_meses,r.telefono,r.enlace) returning to_jsonb(responsabilidades.*) into salida;
  else update public.responsabilidades set titulo=r.titulo,persona_a_cargo_id=r.persona_a_cargo_id,ambito_id=r.ambito_id,titular_id=r.titular_id,recurrencia=r.recurrencia,minutos_estimados=r.minutos_estimados,seguimiento_meses=r.seguimiento_meses,estado=r.estado,telefono=r.telefono,enlace=r.enlace,revision=revision+1 where familia_id=p_familia and id=p_id returning to_jsonb(responsabilidades.*) into salida;end if;
 elsif p_tipo='tarea' then
  t:=jsonb_populate_record(null::public.tareas,salida);
  if not creando and previo->>'estado' not in ('pendiente','pospuesta') and p_datos?'estado' then raise exception 'TAREA_CERRADA';end if;
  if t.ejecutor_id is not null and t.ejecutor_id<>autor and (creando or p_datos?'ejecutor_id') then raise exception 'REQUIERE_PROPUESTA';end if;
  if p_datos?'ejecutor_id' and t.ejecutor_id is null and previo->>'ejecutor_id' is not null and (previo->>'ejecutor_id')::uuid<>autor then raise exception 'REQUIERE_PROPUESTA';end if;
  responsable:=t.ejecutor_id;
  if creando then insert into public.tareas(id,familia_id,persona_a_cargo_id,ambito_id,titulo,ejecutor_id,plazo_fecha,plazo_hora,minutos_estimados,por_revisar)
   values(p_id,p_familia,persona,ambito,t.titulo,t.ejecutor_id,t.plazo_fecha,t.plazo_hora,t.minutos_estimados,false) returning to_jsonb(tareas.*) into salida;
  else update public.tareas set titulo=t.titulo,persona_a_cargo_id=persona,ambito_id=ambito,minutos_estimados=t.minutos_estimados,plazo_fecha=t.plazo_fecha,plazo_hora=t.plazo_hora,ejecutor_id=t.ejecutor_id,estado=t.estado,revision=revision+1 where familia_id=p_familia and id=p_id returning to_jsonb(tareas.*) into salida;end if;
  perform public.programar_recordatorios(now(),p_familia);
 elsif p_tipo='ambito' then
  a:=jsonb_populate_record(null::public.ambitos,coalesce(previo,jsonb_build_object('exige_plazo',false,'orden',99,'archivada',false))||p_datos);
  if btrim(coalesce(a.nombre,''))='' or char_length(a.nombre)>60 or a.color is null or a.color not in ('ambito-salud','ambito-colegio','ambito-pagos','ambito-crianza','ambito-hogar','ambito-mascotas','ambito-tramites','ambito-compras') or a.icono is null or a.icono not in ('cruz','birrete','tarjeta','corazon','puerta','huella','documento','bolsa') or a.orden is null or a.orden not between 0 and 2147483646 then raise exception 'DATOS_INVALIDOS';end if;
  if a.archivada and exists(select 1 from public.responsabilidades where familia_id=p_familia and ambito_id=p_id and estado<>'archivada') then raise exception 'AMBITO_EN_USO';end if;
  if creando then
   update public.ambitos set orden=orden+1,revision=revision+1 where familia_id=p_familia and not archivada and orden>=a.orden;
  elsif a.orden<>(previo->>'orden')::integer then
   update public.ambitos set orden=orden+case when a.orden<(previo->>'orden')::integer then 1 else -1 end,revision=revision+1
    where familia_id=p_familia and id<>p_id and not archivada and
    ((a.orden<(previo->>'orden')::integer and orden>=a.orden and orden<(previo->>'orden')::integer)
     or (a.orden>(previo->>'orden')::integer and orden<=a.orden and orden>(previo->>'orden')::integer));
  end if;
  if creando then insert into public.ambitos(id,familia_id,nombre,color,icono,orden,exige_plazo,archivada) values(p_id,p_familia,a.nombre,a.color,a.icono,a.orden,false,false) returning to_jsonb(ambitos.*) into salida;
  else update public.ambitos set nombre=a.nombre,color=a.color,icono=a.icono,orden=a.orden,archivada=a.archivada,revision=revision+1 where familia_id=p_familia and id=p_id returning to_jsonb(ambitos.*) into salida;end if;
 else
  pf:=jsonb_populate_record(null::public.plantillas_familia,coalesce(previo,jsonb_build_object('archivada',false))||p_datos);
  if creando then insert into public.plantillas_familia(id,familia_id,titulo,ambito_id,recurrencia,minutos_estimados,seguimiento_meses) values(p_id,p_familia,pf.titulo,ambito,pf.recurrencia,pf.minutos_estimados,pf.seguimiento_meses) returning to_jsonb(plantillas_familia.*) into salida;
  else update public.plantillas_familia set titulo=pf.titulo,ambito_id=ambito,recurrencia=pf.recurrencia,minutos_estimados=pf.minutos_estimados,seguimiento_meses=pf.seguimiento_meses,archivada=pf.archivada,revision=revision+1 where familia_id=p_familia and id=p_id returning to_jsonb(plantillas_familia.*) into salida;end if;
 end if;
 insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id,persona_a_cargo_id,ambito_id,en_actividad) values(p_familia,autor,case when creando then 'objeto_agregado' else 'objeto_editado' end,p_tipo,p_id,persona,ambito,true);
 return salida;
end $$;
revoke all on function public.editar_familia(uuid,uuid,text,uuid,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.editar_familia(uuid,uuid,text,uuid,bigint,jsonb) to service_role;
-- Vuelta atrás: retirar pantalla y dejar datos; no borrar plantillas ni cambios. Reversión DDL requiere otro encargo.

-- Misma activación aprobada en 0010; solo cambia la resolución del ámbito canónico (renombrado/archivado).
create or replace function public.activar_plantilla(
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
 select id into amb from public.ambitos where familia_id=p_familia and ((p_ambito~'^[0-9a-fA-F-]{36}$' and id::text=p_ambito) or nombre_base=p_ambito) and not archivada for share;
 if amb is null then raise exception 'AMBITO_INVALIDO'; end if;
 if p_responsabilidad is null or p_plantilla is null or btrim(p_plantilla)=''
  or p_titulo is null or btrim(p_titulo)='' or (p_minutos is null and p_plantilla not like 'familia.%') or p_minutos<0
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

create function public.activar_plantilla_propia(p_familia uuid,p_cuenta uuid,p_plantilla uuid,p_persona uuid,p_responsabilidad uuid,p_modo text default null,p_para uuid default null)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare pf public.plantillas_familia%rowtype;nombre_ambito text;begin
 if not exists(select 1 from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo') then raise exception 'FUERA_DE_FAMILIA';end if;
 select * into pf from public.plantillas_familia where familia_id=p_familia and id=p_plantilla and not archivada for share;
 if not found then raise exception 'PLANTILLA_INVALIDA';end if;
 select id::text into nombre_ambito from public.ambitos where familia_id=p_familia and id=pf.ambito_id and not archivada for share;
 if nombre_ambito is null then raise exception 'AMBITO_INVALIDO';end if;
 return public.activar_plantilla(p_familia,p_cuenta,p_responsabilidad,p_persona,'familia.'||pf.id::text,nombre_ambito,pf.titulo,pf.recurrencia,pf.minutos_estimados,pf.seguimiento_meses,p_modo,p_para);
end $$;
revoke all on function public.activar_plantilla_propia(uuid,uuid,uuid,uuid,uuid,text,uuid) from public,anon,authenticated;
grant execute on function public.activar_plantilla_propia(uuid,uuid,uuid,uuid,uuid,text,uuid) to service_role;

-- Archivo reversible durante 30 días. Las filas antiguas sin fecha no reciben una fecha inventada.
alter table public.responsabilidades add column archivada_en timestamptz;
alter table public.tareas add column archivada_en timestamptz;
alter table public.ambitos add column archivada_en timestamptz;
alter table public.plantillas_familia add column archivada_en timestamptz;
create function public.fechas_archivo() returns trigger language plpgsql security invoker set search_path='' as $$
declare nuevo_archivo boolean;viejo_archivo boolean:=false;begin
 if tg_table_name in ('ambitos','plantillas_familia') then
  nuevo_archivo:=(to_jsonb(new)->>'archivada')::boolean;
  if tg_op='UPDATE' then viejo_archivo:=(to_jsonb(old)->>'archivada')::boolean;end if;
 else
  nuevo_archivo:=to_jsonb(new)->>'estado' in ('archivada','descartada');
  if tg_op='UPDATE' then viejo_archivo:=to_jsonb(old)->>'estado' in ('archivada','descartada');end if;
 end if;
 if nuevo_archivo then
  if not viejo_archivo then new.archivada_en:=now();else new.archivada_en:=old.archivada_en;end if;
 else
  if viejo_archivo and old.archivada_en < now()-interval '720 hours' then raise exception 'ARCHIVO_EXPIRADO';end if;
  new.archivada_en:=null;
 end if;
 return new;
end $$;
revoke all on function public.fechas_archivo() from public,anon,authenticated;
grant execute on function public.fechas_archivo() to service_role;
create trigger responsabilidades_fechas_archivo before insert or update on public.responsabilidades for each row execute function public.fechas_archivo();
create trigger tareas_fechas_archivo before insert or update on public.tareas for each row execute function public.fechas_archivo();
create trigger ambitos_fechas_archivo before insert or update on public.ambitos for each row execute function public.fechas_archivo();
create trigger plantillas_familia_fechas_archivo before insert or update on public.plantillas_familia for each row execute function public.fechas_archivo();
create function public.plazo_recuperar_persona() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if old.archivada_en is not null and new.archivada_en is null and old.archivada_en < now()-interval '720 hours' then raise exception 'ARCHIVO_EXPIRADO';end if;
 return new;
end $$;
revoke all on function public.plazo_recuperar_persona() from public,anon,authenticated;
grant execute on function public.plazo_recuperar_persona() to service_role;
create trigger personas_plazo_recuperar before update on public.personas_a_cargo for each row execute function public.plazo_recuperar_persona();

create function public.recuperar_archivo(p_familia uuid,p_cuenta uuid,p_tipo text,p_id uuid,p_revision bigint)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare autor uuid;anterior jsonb;salida jsonb;persona uuid;ambito uuid;begin
 select id into autor from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
 if autor is null then raise exception 'FUERA_DE_FAMILIA';end if;
 perform 1 from public.familias where id=p_familia for update;
 case p_tipo
 when 'persona' then select to_jsonb(x) into anterior from public.personas_a_cargo x where familia_id=p_familia and id=p_id and archivada_en is not null for update;
 when 'responsabilidad' then select to_jsonb(x) into anterior from public.responsabilidades x where familia_id=p_familia and id=p_id and estado='archivada' for update;
 when 'tarea' then select to_jsonb(x) into anterior from public.tareas x where familia_id=p_familia and id=p_id and estado='descartada' and not por_revisar for update;
 when 'ambito' then select to_jsonb(x) into anterior from public.ambitos x where familia_id=p_familia and id=p_id and archivada for update;
 when 'plantilla' then select to_jsonb(x) into anterior from public.plantillas_familia x where familia_id=p_familia and id=p_id and archivada for update;
 else raise exception 'DATOS_INVALIDOS';end case;
 if anterior is null then raise exception 'REGISTRO_AUSENTE';end if;
 if p_revision is null or (anterior->>'revision')::bigint<>p_revision then raise exception 'CONFLICTO_REVISION';end if;
 if (anterior->>'archivada_en')::timestamptz < now()-interval '720 hours' then raise exception 'ARCHIVO_EXPIRADO';end if;
 persona:=(anterior->>'persona_a_cargo_id')::uuid;ambito:=(anterior->>'ambito_id')::uuid;
 if persona is not null and not exists(select 1 from public.personas_a_cargo where familia_id=p_familia and id=persona and archivada_en is null) then raise exception 'PERSONA_INVALIDA';end if;
 if ambito is not null and not exists(select 1 from public.ambitos where familia_id=p_familia and id=ambito and not archivada) then raise exception 'AMBITO_INVALIDO';end if;
 case p_tipo
 when 'persona' then update public.personas_a_cargo set archivada_en=null,revision=revision+1 where familia_id=p_familia and id=p_id returning to_jsonb(personas_a_cargo.*) into salida;
 when 'responsabilidad' then update public.responsabilidades set estado='activa',revision=revision+1 where familia_id=p_familia and id=p_id returning to_jsonb(responsabilidades.*) into salida;
 when 'tarea' then return public.cambiar_tarea(p_familia,p_cuenta,p_id,p_revision,'restaurar',(anterior->>'plazo_fecha')::date,(anterior->>'plazo_hora')::time,null,'pendiente');
 when 'ambito' then update public.ambitos set archivada=false,orden=(select coalesce(max(a.orden),0)+1 from public.ambitos a where a.familia_id=p_familia and not a.archivada),revision=revision+1 where familia_id=p_familia and id=p_id returning to_jsonb(ambitos.*) into salida;
 when 'plantilla' then update public.plantillas_familia set archivada=false,revision=revision+1 where familia_id=p_familia and id=p_id returning to_jsonb(plantillas_familia.*) into salida;
 end case;
 insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id,persona_a_cargo_id,ambito_id,en_actividad) values(p_familia,autor,'objeto_recuperado',p_tipo,p_id,persona,ambito,true);
 return salida;
end $$;
revoke all on function public.recuperar_archivo(uuid,uuid,text,uuid,bigint) from public,anon,authenticated;
grant execute on function public.recuperar_archivo(uuid,uuid,text,uuid,bigint) to service_role;

create or replace function public.generar_tareas_recurrentes(p_hoy date,p_familia uuid default null)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare creadas integer;
begin
 if p_hoy is null then raise exception 'DATOS_INVALIDOS'; end if;
 with candidatas as (
  select r.familia_id,r.id,r.persona_a_cargo_id,r.ambito_id,r.titulo,r.titular_id,r.minutos_estimados,d::date as fecha
  from public.responsabilidades r
  cross join generate_series(p_hoy,p_hoy+13,interval '1 day') d
  where r.estado='activa' and r.recurrencia is not null
   and exists(select 1 from public.personas_a_cargo p where p.familia_id=r.familia_id and p.id=r.persona_a_cargo_id and p.archivada_en is null)
   and exists(select 1 from public.ambitos a where a.familia_id=r.familia_id and a.id=r.ambito_id and not a.archivada)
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

