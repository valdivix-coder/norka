-- 5.5 · Pantalla «Fechas clave» (§6.9 y §6.11): encender, agregar fechas propias y cambiar las tareas de cada plan. Requiere 0036.
-- No modifica filas. Lo que se cambia rige desde la próxima vez: los planes ya armados son tareas y no se tocan.
create function public.leer_fechas_clave(p_familia uuid,p_cuenta uuid) returns jsonb
language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('anticipacion',public.leer_anticipacion(p_familia,p_cuenta),
  'guiones',coalesce((select jsonb_agg(jsonb_build_object('id',g.id,'nombre',g.nombre,'revision',g.revision) order by g.creado_en,g.nombre,g.id) from public.guiones g where g.familia_id=p_familia),'[]'::jsonb),
  'finales',coalesce((select jsonb_agg(jsonb_build_object('id',f.id,'fecha_fin',f.fecha_fin)) from public.fechas_clave f where f.familia_id=p_familia and f.fecha_fin is not null),'[]'::jsonb),
  'ambitos',coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'nombre',a.nombre,'archivado',a.archivada) order by a.orden,a.id) from public.ambitos a where a.familia_id=p_familia),'[]'::jsonb));
$$;

-- El interruptor. Repetirlo no cambia nada. La revisión sube: remo ya no la enciende por su cuenta.
create function public.activar_fecha_clave(p_familia uuid,p_cuenta uuid,p_fecha_clave uuid,p_activa boolean) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare f public.fechas_clave%rowtype;begin
 perform 1 from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
 if not found then raise exception 'FUERA_DE_FAMILIA';end if;
 if p_activa is null then raise exception 'DATOS_INVALIDOS';end if;
 update public.fechas_clave set activa=p_activa,revision=revision+1 where familia_id=p_familia and id=p_fecha_clave and activa<>p_activa;
 select * into f from public.fechas_clave where familia_id=p_familia and id=p_fecha_clave;
 if not found then raise exception 'FECHA_NO_DISPONIBLE';end if;
 return jsonb_build_object('revision',f.revision);
end $$;

-- Crea (sin revisión) o cambia una fecha propia. Al crearla trae su propio guion: vacío o copiado de otro, para que cambiarlo no toque al original.
create function public.guardar_fecha_propia(p_familia uuid,p_cuenta uuid,p_fecha_clave uuid,p_revision bigint,p_titulo text,p_regla jsonb,p_inicio date,p_como uuid) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare f public.fechas_clave%rowtype;g uuid;begin
 perform 1 from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
 if not found then raise exception 'FUERA_DE_FAMILIA';end if;
 if p_fecha_clave is null or btrim(coalesce(p_titulo,''))='' or char_length(p_titulo)>80 or not coalesce((p_regla->>'tipo'='fija' and p_inicio is null and (p_regla->>'mes')::int between 1 and 12
   and (p_regla->>'dia')::int between 1 and 31) or (p_regla->>'tipo'='ingresada' and p_inicio is not null),false) then raise exception 'DATOS_INVALIDOS';end if;
 perform 1 from public.familias where id=p_familia for update;
 select * into f from public.fechas_clave where id=p_fecha_clave for update;
 if found then
  if f.familia_id<>p_familia or f.tipo<>'propia' then raise exception 'FECHA_NO_DISPONIBLE';end if;
  if f.titulo=btrim(p_titulo) and f.regla=p_regla and f.fecha_inicio is not distinct from p_inicio then return jsonb_build_object('revision',f.revision);end if;
  if p_revision is null or f.revision<>p_revision then raise exception 'FECHA_CAMBIO';end if;
  update public.fechas_clave set titulo=btrim(p_titulo),regla=p_regla,fecha_inicio=p_inicio,revision=revision+1 where id=f.id returning * into f;
  update public.guiones set nombre=f.titulo where familia_id=p_familia and id=f.guion_id and tipo_de_fecha_clave='propia';
  return jsonb_build_object('revision',f.revision);
 end if;
 if p_revision is not null then raise exception 'FECHA_NO_DISPONIBLE';end if;
 if (select count(*) from public.fechas_clave where familia_id=p_familia and tipo='propia')>=50 then raise exception 'DATOS_INVALIDOS';end if;
 if p_como is not null and not exists(select 1 from public.guiones where familia_id=p_familia and id=p_como) then raise exception 'FECHA_CAMBIO';end if;
 insert into public.guiones(familia_id,nombre,tipo_de_fecha_clave,aparece_dias)
  values(p_familia,btrim(p_titulo),'propia',coalesce((select aparece_dias from public.guiones where familia_id=p_familia and id=p_como),21)) returning id into g;
 insert into public.guion_pasos(familia_id,guion_id,titulo,dias_antes,ambito_id,minutos_estimados,orden,solo_colegio)
  select p_familia,g,titulo,dias_antes,ambito_id,minutos_estimados,orden,solo_colegio from public.guion_pasos where familia_id=p_familia and guion_id=p_como;
 insert into public.fechas_clave(id,familia_id,tipo,titulo,regla,fecha_inicio,guion_id) values(p_fecha_clave,p_familia,'propia',btrim(p_titulo),p_regla,p_inicio,g);
 return jsonb_build_object('revision',0);
end $$;

-- Solo las propias se quitan. Las tareas de un plan ya armado siguen.
grant delete on public.fechas_clave,public.guiones to service_role;
create function public.quitar_fecha_propia(p_familia uuid,p_cuenta uuid,p_fecha_clave uuid) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare f public.fechas_clave%rowtype;begin
 perform 1 from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
 if not found then raise exception 'FUERA_DE_FAMILIA';end if;
 select * into f from public.fechas_clave where familia_id=p_familia and id=p_fecha_clave for update;
 if not found then return '{}'::jsonb;end if;
 if f.tipo<>'propia' then raise exception 'FECHA_NO_DISPONIBLE';end if;
 delete from public.fechas_clave where id=f.id;
 if not exists(select 1 from public.fechas_clave where familia_id=p_familia and guion_id=f.guion_id) then
  delete from public.guion_pasos where familia_id=p_familia and guion_id=f.guion_id;
  delete from public.guiones where familia_id=p_familia and id=f.guion_id and tipo_de_fecha_clave='propia';
 end if;
 return '{}'::jsonb;
end $$;

-- Las tareas de un plan, completas y en orden. Cada paso conserva sus minutos y si es solo para quien va al colegio.
create function public.guardar_guion(p_familia uuid,p_cuenta uuid,p_guion uuid,p_revision bigint,p_pasos jsonb) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare g public.guiones%rowtype;nuevo jsonb;antes integer;despues integer;n integer;begin
 perform 1 from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
 if not found then raise exception 'FUERA_DE_FAMILIA';end if;
 if jsonb_typeof(p_pasos) is distinct from 'array' or jsonb_array_length(p_pasos)>30 then raise exception 'DATOS_INVALIDOS';end if;
 select * into g from public.guiones where familia_id=p_familia and id=p_guion for update;
 if not found then raise exception 'FECHA_NO_DISPONIBLE';end if;
 if p_revision is null or g.revision<>p_revision then raise exception 'FECHA_CAMBIO';end if;
 -- «nuevo» queda limpio y en orden; un texto o número con otra forma se rechaza aquí.
 begin
  select coalesce(jsonb_agg(jsonb_build_object('id',(v->>'id')::uuid,'titulo',btrim(v->>'titulo'),'dias_antes',(v->>'dias_antes')::int,'ambito_id',(v->>'ambito_id')::uuid,'orden',o) order by o),'[]'::jsonb)
   into nuevo from jsonb_array_elements(p_pasos) with ordinality x(v,o);
 exception when others then raise exception 'DATOS_INVALIDOS';end;
 if exists(select 1 from jsonb_to_recordset(nuevo) as q(id uuid,titulo text,dias_antes integer,ambito_id uuid,orden integer) where titulo is null or titulo='' or char_length(titulo)>200 or dias_antes is null or dias_antes not between 0 and 173) then raise exception 'DATOS_INVALIDOS';end if;
 if exists(select 1 from jsonb_to_recordset(nuevo) as x(id uuid,titulo text,dias_antes integer,ambito_id uuid,orden integer) where x.id is not null and not exists(select 1 from public.guion_pasos p where p.familia_id=p_familia and p.guion_id=g.id and p.id=x.id))
  or (select count(id)<>count(distinct id) from jsonb_to_recordset(nuevo) as q(id uuid,titulo text,dias_antes integer,ambito_id uuid,orden integer)) then raise exception 'FECHA_CAMBIO';end if;
 if exists(select 1 from jsonb_to_recordset(nuevo) as x(id uuid,titulo text,dias_antes integer,ambito_id uuid,orden integer) where not exists(select 1 from public.ambitos a where a.familia_id=p_familia and a.id=x.ambito_id
  and (not a.archivada or exists(select 1 from public.guion_pasos p where p.id=x.id and p.ambito_id=a.id)))) then raise exception 'DATOS_INVALIDOS';end if;
 select max(dias_antes) into antes from public.guion_pasos where familia_id=p_familia and guion_id=g.id;
 select max(dias_antes) into despues from jsonb_to_recordset(nuevo) as q(id uuid,titulo text,dias_antes integer,ambito_id uuid,orden integer);
 delete from public.guion_pasos p where p.familia_id=p_familia and p.guion_id=g.id and not exists(select 1 from jsonb_to_recordset(nuevo) as x(id uuid,titulo text,dias_antes integer,ambito_id uuid,orden integer) where x.id=p.id);
 update public.guion_pasos p set titulo=x.titulo,dias_antes=x.dias_antes,ambito_id=x.ambito_id,orden=x.orden from jsonb_to_recordset(nuevo) as x(id uuid,titulo text,dias_antes integer,ambito_id uuid,orden integer) where p.familia_id=p_familia and p.guion_id=g.id and p.id=x.id;
 insert into public.guion_pasos(familia_id,guion_id,titulo,dias_antes,ambito_id,orden) select p_familia,g.id,titulo,dias_antes,ambito_id,orden from jsonb_to_recordset(nuevo) as q(id uuid,titulo text,dias_antes integer,ambito_id uuid,orden integer) where id is null;
 -- Si cambia la tarea más temprana, remo avisa una semana antes de ella.
 n:=case when despues is null or despues is not distinct from antes then g.aparece_dias else despues+7 end;
 update public.guiones set aparece_dias=n,revision=revision+1 where familia_id=p_familia and id=g.id returning * into g;
 return jsonb_build_object('revision',g.revision);
end $$;

do $$declare f text;begin foreach f in array array['leer_fechas_clave(uuid,uuid)','activar_fecha_clave(uuid,uuid,uuid,boolean)','guardar_fecha_propia(uuid,uuid,uuid,bigint,text,jsonb,date,uuid)',
 'quitar_fecha_propia(uuid,uuid,uuid)','guardar_guion(uuid,uuid,uuid,bigint,jsonb)'] loop
 execute 'revoke all on function public.'||f||' from public,anon,authenticated';execute 'grant execute on function public.'||f||' to service_role';end loop;end $$;
-- Vuelta atrás: dejar de llamar. Lo que la familia cambió sigue siendo suyo.
