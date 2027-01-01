-- 5.4 · «Se viene»: leer lo que viene, armar el plan, «Ahora no» y responder las fechas del colegio (§6.9). Requiere 0035.
-- Un plan es una responsabilidad con sus tareas: así va en una sola propuesta, con los botones de siempre.
alter table public.sugerencias add column responsabilidad_id uuid,
 add foreign key(familia_id,responsabilidad_id) references public.responsabilidades(familia_id,id),
 add check(responsabilidad_id is null or estado='aceptada');
create index sugerencias_responsabilidad on public.sugerencias(familia_id,responsabilidad_id) where responsabilidad_id is not null;

create function public.leer_anticipacion(p_familia uuid,p_cuenta uuid) returns jsonb
language plpgsql stable security invoker set search_path='' as $$
declare yo uuid;begin
 select id into yo from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo';
 if yo is null then raise exception 'FUERA_DE_FAMILIA';end if;
 return jsonb_build_object('yo',yo,
  'fechas',coalesce((select jsonb_agg(jsonb_build_object('id',f.id,'tipo',f.tipo,'clave',f.clave,'titulo',f.titulo,'persona_a_cargo_id',f.persona_a_cargo_id,'integrante_id',f.integrante_id,
    'regla',f.regla,'fecha_inicio',f.fecha_inicio,'activa',f.activa,'guion_id',f.guion_id,'revision',f.revision) order by f.creado_en,f.id) from public.fechas_clave f where f.familia_id=p_familia),'[]'::jsonb),
  'guiones',coalesce((select jsonb_agg(jsonb_build_object('id',g.id,'aparece_dias',g.aparece_dias,'pasos',
    coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'titulo',p.titulo,'dias_antes',p.dias_antes,'ambito_id',p.ambito_id,'minutos_estimados',p.minutos_estimados,'solo_colegio',p.solo_colegio) order by p.orden,p.id)
     from public.guion_pasos p where p.familia_id=p_familia and p.guion_id=g.id),'[]'::jsonb))) from public.guiones g where g.familia_id=p_familia),'[]'::jsonb),
  'personas',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'nombre',p.nombre,'tipo',p.tipo,'cumple_dia',p.cumple_dia,'cumple_mes',p.cumple_mes,'va_al_colegio',p.va_al_colegio))
    from public.personas_a_cargo p where p.familia_id=p_familia and p.archivada_en is null),'[]'::jsonb),
  'integrantes',coalesce((select jsonb_agg(jsonb_build_object('id',i.id,'nombre',c.nombre,'cumple_dia',i.cumple_dia,'cumple_mes',i.cumple_mes) order by i.creado_en,i.id)
    from public.integrantes i join public.cuentas c on c.id=i.cuenta_id where i.familia_id=p_familia and i.estado='activo'),'[]'::jsonb),
  'guardadas',coalesce((select jsonb_agg(jsonb_build_object('regla',s.regla,'objeto_tipo',s.objeto_tipo,'objeto_id',s.objeto_id,'anio',s.anio,'estado',s.estado,'mostrar_desde',s.mostrar_desde,'veces_aplazada',s.veces_aplazada))
    from public.sugerencias s where s.familia_id=p_familia and s.regla in ('R1','R2','R3')),'[]'::jsonb));
end $$;

-- «Ahora no» y «No sugerir esto». El servidor calcula el estado; aquí se comprueba que nadie la cambió mientras tanto.
create function public.guardar_sugerencia(p_familia uuid,p_cuenta uuid,p_regla text,p_objeto_tipo text,p_objeto_id uuid,p_anio integer,p_texto text,p_motivo text,
 p_estado text,p_mostrar_desde date,p_veces integer,p_veces_antes integer) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare yo uuid;s public.sugerencias%rowtype;begin
 select id into yo from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
 if yo is null then raise exception 'FUERA_DE_FAMILIA';end if;
 if p_regla not in ('R1','R2','R3') or p_objeto_tipo not in ('fecha_clave','pregunta_fecha') or p_estado not in ('aplazada','descartada') or p_anio is null or p_veces_antes is null then raise exception 'DATOS_INVALIDOS';end if;
 -- La fecha clave serializa todo lo que se decide sobre ella.
 perform 1 from public.fechas_clave where familia_id=p_familia and id=p_objeto_id for update;
 if not found then raise exception 'SUGERENCIA_NO_DISPONIBLE';end if;
 select * into s from public.sugerencias where familia_id=p_familia and regla=p_regla and objeto_tipo=p_objeto_tipo and objeto_id=p_objeto_id and anio=p_anio;
 if found and (s.estado in ('aceptada','descartada') or s.veces_aplazada<>p_veces_antes) then raise exception 'SUGERENCIA_CAMBIO';end if;
 if not found and p_veces_antes<>0 then raise exception 'SUGERENCIA_CAMBIO';end if;
 insert into public.sugerencias(familia_id,regla,objeto_tipo,objeto_id,anio,texto,motivo,estado,mostrar_desde,veces_aplazada,respondida_por,respondida_en)
  values(p_familia,p_regla,p_objeto_tipo,p_objeto_id,p_anio,p_texto,p_motivo,p_estado,p_mostrar_desde,p_veces,yo,now())
  on conflict(familia_id,regla,objeto_tipo,objeto_id,anio) do update set estado=excluded.estado,mostrar_desde=excluded.mostrar_desde,veces_aplazada=excluded.veces_aplazada,
   respondida_por=excluded.respondida_por,respondida_en=excluded.respondida_en;
 return jsonb_build_object('estado',p_estado);
end $$;

-- Arma el plan: una responsabilidad, sus tareas y, si es para otra persona, una sola propuesta. Repetir el mismo envío no crea nada.
create function public.aceptar_plan(p_familia uuid,p_cuenta uuid,p_regla text,p_fecha_clave uuid,p_anio integer,p_texto text,p_motivo text,
 p_responsabilidad uuid,p_titulo text,p_persona uuid,p_ambito uuid,p_para uuid,p_tareas jsonb) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare yo uuid;s public.sugerencias%rowtype;titular uuid;begin
 select id into yo from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
 if yo is null then raise exception 'FUERA_DE_FAMILIA';end if;
 if p_regla not in ('R1','R2','R3') or p_anio is null or p_responsabilidad is null or jsonb_typeof(p_tareas) is distinct from 'array' or jsonb_array_length(p_tareas) not between 1 and 30 then raise exception 'DATOS_INVALIDOS';end if;
 perform 1 from public.fechas_clave where familia_id=p_familia and id=p_fecha_clave for update;
 if not found then raise exception 'SUGERENCIA_NO_DISPONIBLE';end if;
 select * into s from public.sugerencias where familia_id=p_familia and regla=p_regla and objeto_tipo='fecha_clave' and objeto_id=p_fecha_clave and anio=p_anio;
 if found and s.estado='aceptada' then
  if s.responsabilidad_id=p_responsabilidad then return jsonb_build_object('responsabilidad_id',p_responsabilidad,'tareas',(select count(*) from public.tareas where familia_id=p_familia and responsabilidad_id=p_responsabilidad));end if;
  raise exception 'SUGERENCIA_CAMBIO';
 end if;
 perform 1 from public.integrantes where familia_id=p_familia and id=p_para and estado='activo' for share;
 if not found then raise exception 'PARA_INVALIDO';end if;
 perform 1 from public.personas_a_cargo where familia_id=p_familia and id=p_persona and archivada_en is null for share;
 if not found then raise exception 'PERSONA_INVALIDA';end if;
 if p_para=yo then titular:=yo;end if;
 insert into public.responsabilidades(id,familia_id,persona_a_cargo_id,ambito_id,titulo,titular_id) values(p_responsabilidad,p_familia,p_persona,p_ambito,p_titulo,titular);
 insert into public.tareas(familia_id,responsabilidad_id,persona_a_cargo_id,ambito_id,titulo,plazo_fecha,ejecutor_id,por_revisar,minutos_estimados)
  select p_familia,p_responsabilidad,p_persona,x.ambito_id,x.titulo,x.plazo_fecha,titular,false,x.minutos_estimados
  from jsonb_to_recordset(p_tareas) x(titulo text,plazo_fecha date,ambito_id uuid,minutos_estimados integer);
 insert into public.sugerencias(familia_id,regla,objeto_tipo,objeto_id,anio,texto,motivo,estado,mostrar_desde,respondida_por,respondida_en,responsabilidad_id)
  values(p_familia,p_regla,'fecha_clave',p_fecha_clave,p_anio,p_texto,p_motivo,'aceptada',(now() at time zone 'America/Santiago')::date,yo,now(),p_responsabilidad)
  on conflict(familia_id,regla,objeto_tipo,objeto_id,anio) do update set estado='aceptada',respondida_por=yo,respondida_en=now(),responsabilidad_id=p_responsabilidad;
 if titular is null then
  insert into public.propuestas(familia_id,de_id,para_id,tipo,responsabilidad_id) values(p_familia,yo,p_para,'nueva_responsabilidad',p_responsabilidad);
 end if;
 insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id,persona_a_cargo_id,ambito_id,en_actividad)
  values(p_familia,yo,'responsabilidad_agregada','responsabilidad',p_responsabilidad,p_persona,p_ambito,true);
 perform public.programar_recordatorios(now(),p_familia);
 return jsonb_build_object('responsabilidad_id',p_responsabilidad,'tareas',jsonb_array_length(p_tareas));
end $$;

-- «¿Qué día entran a clases?»: la fecha la da la familia, para el año en curso o el que se pregunta.
create function public.guardar_fecha_escolar(p_familia uuid,p_cuenta uuid,p_fecha_clave uuid,p_revision bigint,p_inicio date,p_fin date) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare f public.fechas_clave%rowtype;begin
 perform 1 from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
 if not found then raise exception 'FUERA_DE_FAMILIA';end if;
 select * into f from public.fechas_clave where familia_id=p_familia and id=p_fecha_clave and tipo='periodo_escolar' for update;
 if not found then raise exception 'SUGERENCIA_NO_DISPONIBLE';end if;
 if p_inicio is null or (p_fin is not null and p_fin<p_inicio) then raise exception 'DATOS_INVALIDOS';end if;
 if f.fecha_inicio=p_inicio and f.fecha_fin is not distinct from p_fin then return jsonb_build_object('revision',f.revision);end if;
 if f.revision<>p_revision then raise exception 'SUGERENCIA_CAMBIO';end if;
 update public.fechas_clave set fecha_inicio=p_inicio,fecha_fin=p_fin,revision=revision+1 where familia_id=p_familia and id=f.id returning * into f;
 return jsonb_build_object('revision',f.revision);
end $$;

-- Las tareas de un plan siguen a su titular: al aceptar la propuesta o traspasarlo. Las que ya tomó otra persona no se tocan.
create function public.plan_sigue_titular() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if exists(select 1 from public.sugerencias where familia_id=new.familia_id and responsabilidad_id=new.id) then
  update public.tareas set ejecutor_id=new.titular_id,revision=revision+1 where familia_id=new.familia_id and responsabilidad_id=new.id
   and ocurrencia is null and estado in ('pendiente','pospuesta') and ejecutor_id is not distinct from old.titular_id;
  perform public.programar_recordatorios(now(),new.familia_id);
 end if;
 return null;
end $$;
create trigger responsabilidades_plan_titular after update of titular_id on public.responsabilidades
 for each row when(new.titular_id is distinct from old.titular_id) execute function public.plan_sigue_titular();

do $$declare f text;begin foreach f in array array['leer_anticipacion(uuid,uuid)','guardar_sugerencia(uuid,uuid,text,text,uuid,integer,text,text,text,date,integer,integer)',
 'aceptar_plan(uuid,uuid,text,uuid,integer,text,text,uuid,text,uuid,uuid,uuid,jsonb)','guardar_fecha_escolar(uuid,uuid,uuid,bigint,date,date)','plan_sigue_titular()'] loop
 execute 'revoke all on function public.'||f||' from public,anon,authenticated';execute 'grant execute on function public.'||f||' to service_role';end loop;end $$;
-- Vuelta atrás: dejar de llamar y quitar el disparador responsabilidades_plan_titular. Los planes ya armados siguen como tareas normales.
