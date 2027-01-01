-- 5.4 · «Se viene» también avisa al teléfono (§6.9 y §6.15): una sugerencia al día por persona, dentro del máximo diario. Requiere 0031 y 0036.
-- Publicar ANTES el código que conoce el tipo nuevo: uno anterior rechazaría toda la lectura de avisos.
-- No modifica filas. Reemplaza cuatro funciones de avisos con el mismo contrato y suma el canal «sugerencias» (columna de 0001).
alter table public.envios_telefono drop constraint envios_telefono_clave_check,
 add constraint envios_telefono_clave_check check(clave ~ '^(aviso|recordatorio|sugerencia):[0-9a-f-]{36}$' or clave ~ '^(dia|semana):[0-9]{4}-[0-9]{2}-[0-9]{2}$');

create or replace function public.leer_pendientes_telefono(p_ahora timestamptz) returns jsonb language sql stable security invoker set search_path='' as $$
 with tel as (
  select x.familia_id,x.integrante_id,min(x.creado_en) desde,
   jsonb_agg(jsonb_build_object('id',x.id,'endpoint',x.endpoint,'p256dh',x.p256dh,'auth',x.auth) order by x.id) telefonos
  from public.suscripciones_push x join public.sesiones s on s.id=x.sesion_id and s.revocada_en is null and s.caduca_en>p_ahora
  join public.integrantes i on i.familia_id=x.familia_id and i.id=x.integrante_id and i.cuenta_id=s.cuenta_id and i.estado='activo'
   and not coalesce((p_ahora at time zone 'America/Santiago')::date between i.en_pausa_desde and i.en_pausa_hasta,false)
  group by 1,2
 ),dia as (select (p_ahora at time zone 'America/Santiago')::date hoy)
 select coalesce(jsonb_agg(jsonb_build_object('familia_id',tel.familia_id,'integrante_id',tel.integrante_id,'desde',tel.desde,'telefonos',tel.telefonos,
  'propuestas',coalesce(p.canal_propuestas_respuestas,'telefono'),'recordatorios',coalesce(p.canal_recordatorios,'telefono'),'sugerencias',coalesce(p.canal_sugerencias,'telefono'),
  'tu_dia',coalesce(p.canal_tu_dia,'telefono'),'tu_semana',coalesce(p.canal_tu_semana,'telefono'),
  'hora_tu_dia',to_char(coalesce(p.hora_tu_dia,time '07:45'),'HH24:MI'),'hora_tu_semana',to_char(coalesce(p.hora_tu_semana,time '19:00'),'HH24:MI'),
  'silencio_desde',to_char(coalesce(p.silencio_desde,time '21:00'),'HH24:MI'),'silencio_hasta',to_char(coalesce(p.silencio_hasta,time '07:30'),'HH24:MI'),
  'maximo',coalesce(p.max_avisos_dia,6),
  'enviados_hoy',(select count(distinct e.grupo) from public.envios_telefono e where e.para_id=tel.integrante_id and e.cuenta_maximo and e.estado<>'fallido'
    and (e.creado_en at time zone 'America/Santiago')::date=dia.hoy),
  'programados_hechos',coalesce((select jsonb_agg(e.clave) from public.envios_telefono e where e.para_id=tel.integrante_id
    and e.clave in ('dia:'||dia.hoy,'semana:'||dia.hoy) and (e.estado<>'fallido' or e.intentos>=3)),'[]'::jsonb),
  'dia',(select jsonb_build_object('total',count(*),'primera',(array_agg(t.titulo order by t.plazo_hora nulls last,t.titulo,t.id))[1]) from public.tareas t
    where t.familia_id=tel.familia_id and t.ejecutor_id=tel.integrante_id and t.estado in ('pendiente','pospuesta') and not t.por_revisar and t.plazo_fecha=dia.hoy),
  'semana',(select jsonb_build_object('mias',count(*) filter(where t.ejecutor_id=tel.integrante_id),'familia',count(*)) from public.tareas t
    where t.familia_id=tel.familia_id and t.estado in ('pendiente','pospuesta') and not t.por_revisar and t.plazo_fecha between dia.hoy+1 and dia.hoy+7),
  'pendientes',coalesce((select jsonb_agg(to_jsonb(z) order by z.desde,z.clave) from (
    select 'aviso:'||a.id clave,a.tipo,a.creado_en desde,d.nombre,coalesce(t.titulo,r.titulo) titulo,q.estado,null::date plazo_fecha,null::text plazo_hora,null::uuid tarea_id,null::uuid objeto_id
     from public.avisos a left join public.propuestas q on a.objeto_tipo='propuesta' and q.familia_id=a.familia_id and q.id=a.objeto_id
     left join public.tareas t on t.familia_id=q.familia_id and t.id=q.tarea_id left join public.responsabilidades r on r.familia_id=q.familia_id and r.id=q.responsabilidad_id
     left join public.integrantes di on di.familia_id=a.familia_id and di.id=a.de_id left join public.cuentas d on d.id=di.cuenta_id
     left join public.acuerdos u on a.objeto_tipo='acuerdo' and u.familia_id=a.familia_id and u.id=a.objeto_id
     where a.familia_id=tel.familia_id and a.para_id=tel.integrante_id and a.leido_en is null and a.archivado_en is null and a.creado_en>=tel.desde and a.creado_en<=p_ahora
      and ((a.tipo='propuesta' and q.estado='enviada') or (a.tipo='respuesta' and q.estado<>'enviada') or a.tipo='pedir_telefono'
       -- 48 horas: al encender esto no salen avisos viejos.
       or (a.creado_en>p_ahora-interval '48 hours' and ((a.tipo='acuerdo' and u.estado='enviado' and public.acuerdo_al_dia(u.familia_id,u.partes))
        or (a.tipo='acuerdo_vigente' and u.estado='vigente') or (a.tipo='acuerdo_declinado' and u.estado='declinado'))))
    union all
    -- El plazo actual debe seguir dando el mismo instante: un recordatorio viejo de una tarea cambiada no se envía.
    select 'recordatorio:'||x.id,'recordatorio',x.enviar_en,null,t.titulo,null,t.plazo_fecha,to_char(t.plazo_hora,'HH24:MI'),t.id,null
     from public.recordatorios x join public.tareas t on t.familia_id=x.familia_id and t.id=x.tarea_id
     left join public.ambitos b on b.familia_id=t.familia_id and b.id=t.ambito_id
     where x.familia_id=tel.familia_id and x.destinatario_id=tel.integrante_id and x.estado='pendiente' and x.enviar_en<=p_ahora and x.enviar_en>p_ahora-interval '48 hours'
      and x.enviar_en>=tel.desde and t.estado in ('pendiente','pospuesta') and t.ejecutor_id=x.destinatario_id
      and exists(select 1 from public.recordatorios_por_defecto(b.nombre,t.plazo_fecha,t.plazo_hora) v where v.enviar_en=x.enviar_en)
    union all
    -- 0037: una sugerencia por persona y por día, mientras nadie la responda. Nunca a quien cumple años.
    (select 'sugerencia:'||s.id,'sugerencia',s.creado_en,null,s.texto,null,null,null,null,s.objeto_id
     from public.sugerencias s join public.fechas_clave f on f.familia_id=s.familia_id and f.id=s.objeto_id and f.activa
     where s.familia_id=tel.familia_id and s.estado='nueva' and s.regla in ('R1','R2','R3') and s.creado_en>=tel.desde and s.creado_en<=p_ahora and s.creado_en>p_ahora-interval '72 hours'
      and f.integrante_id is distinct from tel.integrante_id
      and not exists(select 1 from public.personas_a_cargo c where c.familia_id=f.familia_id and c.id=f.persona_a_cargo_id and c.archivada_en is not null)
      and not exists(select 1 from public.integrantes n where n.familia_id=f.familia_id and n.id=f.integrante_id and n.estado<>'activo')
      and not exists(select 1 from public.envios_telefono e where e.para_id=tel.integrante_id and e.clave like 'sugerencia:%'
       and ((e.clave<>'sugerencia:'||s.id and e.estado<>'fallido' and (e.creado_en at time zone 'America/Santiago')::date=dia.hoy)
        or (e.clave='sugerencia:'||s.id and (e.estado<>'fallido' or e.intentos>=3))))
     order by s.creado_en,s.id limit 1)
   ) z where not exists(select 1 from public.envios_telefono e where e.para_id=tel.integrante_id and e.clave=z.clave and (e.estado<>'fallido' or e.intentos>=3))),'[]'::jsonb)
 ) order by tel.integrante_id),'[]'::jsonb)
 from tel cross join dia left join public.preferencias p on p.integrante_id=tel.integrante_id;
$$;

create or replace function public.hay_envios_telefono(p_ahora timestamptz) returns boolean language sql stable security invoker set search_path='' as $$
 with l as (select p_ahora at time zone 'America/Santiago' t),
 e as (select x,l.t::time h,l.t::date hoy,(x->>'silencio_desde')::time a,(x->>'silencio_hasta')::time b,(x->>'hora_tu_dia')::time hd,(x->>'hora_tu_semana')::time hs
  from l cross join jsonb_array_elements(public.leer_pendientes_telefono(p_ahora)) x)
 select exists(select 1 from e where
  (x->>'tu_dia'='telefono' and (x->'dia'->>'total')::int>0 and h>=hd and h-hd<interval '120 minutes' and not x->'programados_hechos' ? ('dia:'||hoy))
  or (x->>'tu_semana'='telefono' and extract(dow from hoy)=0 and (x->'semana'->>'familia')::int>0 and h>=hs and h-hs<interval '120 minutes' and not x->'programados_hechos' ? ('semana:'||hoy))
  or (not case when a=b then false when a<b then h>=a and h<b else h>=a or h<b end and (x->>'enviados_hoy')::int<(x->>'maximo')::int
   and exists(select 1 from jsonb_array_elements(x->'pendientes') p where x->>(case p->>'tipo' when 'recordatorio' then 'recordatorios' when 'sugerencia' then 'sugerencias' else 'propuestas' end)='telefono')))
$$;

create or replace function public.leer_ajustes_avisos(p_familia uuid,p_cuenta uuid) returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare yo uuid; p public.preferencias%rowtype;
begin
 select id into yo from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo';
 if yo is null then raise exception 'FUERA_DE_FAMILIA';end if;
 select * into p from public.preferencias where integrante_id=yo;
 return jsonb_build_object('propuestas',coalesce(p.canal_propuestas_respuestas,'telefono'),'recordatorios',coalesce(p.canal_recordatorios,'telefono'),'sugerencias',coalesce(p.canal_sugerencias,'telefono'),
  'tu_dia',coalesce(p.canal_tu_dia,'telefono'),'tu_semana',coalesce(p.canal_tu_semana,'telefono'),
  'hora_tu_dia',to_char(coalesce(p.hora_tu_dia,time '07:45'),'HH24:MI'),'hora_tu_semana',to_char(coalesce(p.hora_tu_semana,time '19:00'),'HH24:MI'),
  'silencio_desde',to_char(coalesce(p.silencio_desde,time '21:00'),'HH24:MI'),'silencio_hasta',to_char(coalesce(p.silencio_hasta,time '07:30'),'HH24:MI'),
  'maximo',coalesce(p.max_avisos_dia,6),'permiso_visto',p.permiso_avisos_visto_en is not null,
  'con_tareas',exists(select 1 from public.capturas c join public.tareas t on t.familia_id=c.familia_id and t.captura_id=c.id where c.familia_id=p_familia and c.autor_id=yo));
end $$;

create or replace function public.guardar_ajustes_avisos(p_familia uuid,p_cuenta uuid,p_cambios jsonb) returns jsonb language plpgsql security invoker set search_path='' as $$
declare yo uuid; k text;
begin
 if p_cambios is null or jsonb_typeof(p_cambios)<>'object' or p_cambios='{}'::jsonb then raise exception 'DATOS_INVALIDOS';end if;
 for k in select jsonb_object_keys(p_cambios) loop
  if k not in ('propuestas','recordatorios','sugerencias','tu_dia','tu_semana','hora_tu_dia','hora_tu_semana','silencio_desde','silencio_hasta','maximo','permiso_visto')
   or p_cambios->k='null'::jsonb then raise exception 'DATOS_INVALIDOS';end if;
  if (k in ('propuestas','sugerencias') and p_cambios->>k not in ('telefono','solo_app')) or (k='recordatorios' and p_cambios->>k not in ('telefono','solo_app','apagado'))
   or (k in ('tu_dia','tu_semana') and p_cambios->>k not in ('telefono','apagado'))
   or ((k like 'hora%' or k like 'silencio%') and p_cambios->>k !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$')
   or (k='maximo' and p_cambios->>k !~ '^([1-9]|1[0-9]|20)$') or (k='permiso_visto' and p_cambios->k<>'true'::jsonb) then raise exception 'DATOS_INVALIDOS';end if;
 end loop;
 select id into yo from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
 if yo is null then raise exception 'FUERA_DE_FAMILIA';end if;
 insert into public.preferencias(integrante_id) values(yo) on conflict do nothing;
 update public.preferencias set canal_propuestas_respuestas=coalesce(p_cambios->>'propuestas',canal_propuestas_respuestas),
  canal_recordatorios=coalesce(p_cambios->>'recordatorios',canal_recordatorios),canal_sugerencias=coalesce(p_cambios->>'sugerencias',canal_sugerencias),canal_tu_dia=coalesce(p_cambios->>'tu_dia',canal_tu_dia),
  canal_tu_semana=coalesce(p_cambios->>'tu_semana',canal_tu_semana),hora_tu_dia=coalesce((p_cambios->>'hora_tu_dia')::time,hora_tu_dia),
  hora_tu_semana=coalesce((p_cambios->>'hora_tu_semana')::time,hora_tu_semana),silencio_desde=coalesce((p_cambios->>'silencio_desde')::time,silencio_desde),
  silencio_hasta=coalesce((p_cambios->>'silencio_hasta')::time,silencio_hasta),max_avisos_dia=coalesce((p_cambios->>'maximo')::smallint,max_avisos_dia),
  permiso_avisos_visto_en=case when p_cambios ? 'permiso_visto' then coalesce(permiso_avisos_visto_en,now()) else permiso_avisos_visto_en end,
  revision=revision+1 where integrante_id=yo;
 return public.leer_ajustes_avisos(p_familia,p_cuenta);
end $$;

-- Para el proceso de las 06:00: lo que necesita el motor, solo de familias con algún teléfono activo.
create function public.leer_anticipacion_dia(p_ahora timestamptz) returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('familia_id',q.familia_id,'datos',public.leer_anticipacion(q.familia_id,q.cuenta_id))),'[]'::jsonb)
 from (select distinct on(x.familia_id) x.familia_id,i.cuenta_id from public.suscripciones_push x join public.sesiones s on s.id=x.sesion_id and s.revocada_en is null and s.caduca_en>p_ahora
  join public.integrantes i on i.familia_id=x.familia_id and i.id=x.integrante_id and i.cuenta_id=s.cuenta_id and i.estado='activo' order by x.familia_id,i.id) q;
$$;
-- Guarda las nuevas en el orden en que llegan. Repetir la corrida no duplica ni toca lo ya respondido.
create function public.guardar_sugerencias_nuevas(p_familia uuid,p_filas jsonb) returns integer language plpgsql security invoker set search_path='' as $$
declare x jsonb;n integer:=0;begin
 if jsonb_typeof(p_filas) is distinct from 'array' or jsonb_array_length(p_filas)>100 then raise exception 'DATOS_INVALIDOS';end if;
 for x in select value from jsonb_array_elements(p_filas) loop
  if x->>'regla' not in ('R1','R2','R3') or x->>'objeto_tipo' not in ('fecha_clave','pregunta_fecha') then raise exception 'DATOS_INVALIDOS';end if;
  insert into public.sugerencias(familia_id,regla,objeto_tipo,objeto_id,anio,texto,motivo,mostrar_desde,creado_en)
   select p_familia,x->>'regla',x->>'objeto_tipo',f.id,(x->>'anio')::int,x->>'texto',x->>'motivo',(now() at time zone 'America/Santiago')::date,clock_timestamp()
   from public.fechas_clave f where f.familia_id=p_familia and f.id=(x->>'objeto_id')::uuid
   on conflict(familia_id,regla,objeto_tipo,objeto_id,anio) do nothing;
  if found then n:=n+1;end if;
 end loop;
 return n;
end $$;
revoke all on function public.leer_anticipacion_dia(timestamptz),public.guardar_sugerencias_nuevas(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.leer_anticipacion_dia(timestamptz),public.guardar_sugerencias_nuevas(uuid,jsonb) to service_role;
-- Vuelta atrás: otra migración con los cuerpos de 0027 y 0031. Las sugerencias guardadas no estorban.
