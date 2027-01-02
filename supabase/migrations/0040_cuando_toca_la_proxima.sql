-- 5.6 · R4 «¿Cuándo toca la próxima?» (§6.9): al cerrar una tarea de salud o con seguimiento, un toque deja la próxima y un recordatorio 14 días antes.
-- Requiere 0013, 0032 y 0037. Aditiva: una columna, tres funciones nuevas y el reemplazo de tres con el mismo contrato. No modifica filas.
alter table public.tareas add column pedir_hora boolean not null default false;
alter table public.recordatorios drop constraint recordatorios_regla_check,
 add constraint recordatorios_regla_check check(regla in ('pagos_3_dias','pagos_dia','dia_plazo','hora_antes','pedir_hora'));

-- Los de siempre (0013) y, si la tarea lo pide, «Pedir hora» 14 días antes a las 08:00.
create function public.recordatorios_de_tarea(p_ambito text,p_fecha date,p_hora time,p_pedir_hora boolean)
returns table(regla text,enviar_en timestamptz) language sql stable set search_path='' as $$
 select r.regla,r.enviar_en from public.recordatorios_por_defecto(p_ambito,p_fecha,p_hora) r
 union all select 'pedir_hora',((p_fecha-14)+time '08:00') at time zone 'America/Santiago' where p_pedir_hora and p_fecha is not null;
$$;

create or replace function public.programar_recordatorios(p_ahora timestamptz,p_familia uuid default null)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare hoy date; creados integer; cancelados integer;
begin
  if p_ahora is null then raise exception 'DATOS_INVALIDOS'; end if;
  hoy:=(p_ahora at time zone 'America/Santiago')::date;
  with esperados as (
    select t.familia_id,t.id as tarea_id,t.ejecutor_id as destinatario_id,r.regla,r.enviar_en
    from public.tareas t
    left join public.ambitos a on a.familia_id=t.familia_id and a.id=t.ambito_id
    cross join lateral public.recordatorios_de_tarea(a.nombre,t.plazo_fecha,t.plazo_hora,t.pedir_hora) r
    where t.estado in ('pendiente','pospuesta') and not t.por_revisar and t.ejecutor_id is not null
      and t.plazo_fecha between hoy and hoy+case when t.pedir_hora then 28 else 14 end
      and (p_familia is null or t.familia_id=p_familia)
      and r.enviar_en>p_ahora
  ), anulados as (
    update public.recordatorios x set estado='cancelado',cancelado_en=p_ahora
    where x.estado='pendiente' and x.enviar_en>p_ahora and (p_familia is null or x.familia_id=p_familia)
      and not exists(select 1 from esperados e
        where e.tarea_id=x.tarea_id and e.destinatario_id=x.destinatario_id and e.enviar_en=x.enviar_en)
    returning 1
  ), nuevos as (
    insert into public.recordatorios(familia_id,tarea_id,destinatario_id,regla,enviar_en)
    select familia_id,tarea_id,destinatario_id,regla,enviar_en from esperados
    on conflict (tarea_id,destinatario_id,enviar_en) where estado<>'cancelado' do nothing
    returning 1
  ) select (select count(*) from nuevos),(select count(*) from anulados) into creados,cancelados;
  return jsonb_build_object('hoy',hoy,'hasta',hoy+14,'creados',creados,'cancelados',cancelados);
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
    'titulo',coalesce(t.titulo,r.titulo),'plazo_fecha',t.plazo_fecha,'tarea_id',p.tarea_id,'responsabilidad_id',p.responsabilidad_id) end as propuesta,null::jsonb as tarea
  from public.avisos a
  left join public.propuestas p on a.objeto_tipo='propuesta' and p.familia_id=a.familia_id and p.id=a.objeto_id
  left join public.tareas t on t.familia_id=p.familia_id and t.id=p.tarea_id
  left join public.responsabilidades r on r.familia_id=p.familia_id and r.id=p.responsabilidad_id
  where a.familia_id=p_familia and a.para_id=yo and a.archivado_en is null and (a.objeto_tipo<>'propuesta' or p.id is not null)
  union all
  select u.id,'recordatorio',null::uuid,u.leido_en,u.enviar_en,null::jsonb,u.tarea from ultimos u where u.archivado_en is null
 ),pagina as (select * from visibles order by creado_en desc,id limit 100)
 select jsonb_build_object('sin_leer',(select count(*) from visibles where leido_en is null),
  'avisos',coalesce((select jsonb_agg(to_jsonb(x) order by x.creado_en desc,x.id) from pagina x),'[]'::jsonb)) into salida;
 return salida;
end $$;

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
    select 'recordatorio:'||x.id,'recordatorio',x.enviar_en,null,case when x.regla='pedir_hora' then 'Pedir hora: ' else '' end||t.titulo,null,t.plazo_fecha,to_char(t.plazo_hora,'HH24:MI'),t.id,null
     from public.recordatorios x join public.tareas t on t.familia_id=x.familia_id and t.id=x.tarea_id
     left join public.ambitos b on b.familia_id=t.familia_id and b.id=t.ambito_id
     where x.familia_id=tel.familia_id and x.destinatario_id=tel.integrante_id and x.estado='pendiente' and x.enviar_en<=p_ahora and x.enviar_en>p_ahora-interval '48 hours'
      and x.enviar_en>=tel.desde and t.estado in ('pendiente','pospuesta') and t.ejecutor_id=x.destinatario_id
      and exists(select 1 from public.recordatorios_de_tarea(b.nombre,t.plazo_fecha,t.plazo_hora,t.pedir_hora) v where v.enviar_en=x.enviar_en)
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

-- Tareas abiertas que al cerrarse preguntan por la próxima: id → meses sugeridos (nulo si no hay). Lo que ya se repite solo no pregunta.
create function public.leer_seguimiento(p_familia uuid,p_cuenta uuid) returns jsonb language plpgsql stable security invoker set search_path='' as $$
begin
 if not exists(select 1 from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo') then raise exception 'FUERA_DE_FAMILIA';end if;
 return coalesce((select jsonb_object_agg(t.id,r.seguimiento_meses) from public.tareas t
  left join public.responsabilidades r on r.familia_id=t.familia_id and r.id=t.responsabilidad_id
  left join public.ambitos a on a.familia_id=t.familia_id and a.id=t.ambito_id
  where t.familia_id=p_familia and t.estado in ('pendiente','pospuesta') and not t.por_revisar and t.ocurrencia is null and r.recurrencia is null
   and (r.seguimiento_meses is not null or coalesce(a.nombre_base,a.nombre)='Salud')),'{}'::jsonb);
end $$;

-- Deja la próxima: la misma tarea, con su nueva fecha. Repetir el mismo envío no crea otra.
create function public.crear_proxima(p_familia uuid,p_cuenta uuid,p_tarea uuid,p_id uuid,p_fecha date) returns jsonb language plpgsql security invoker set search_path='' as $$
declare yo uuid;t public.tareas%rowtype;n public.tareas%rowtype;quien uuid;begin
 if p_id is null or p_fecha is null or p_fecha<=(now() at time zone 'America/Santiago')::date or p_fecha>(now() at time zone 'America/Santiago')::date+3660 then raise exception 'DATOS_INVALIDOS';end if;
 select id into yo from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
 if yo is null then raise exception 'FUERA_DE_FAMILIA';end if;
 select * into t from public.tareas where familia_id=p_familia and id=p_tarea for update;
 if not found then raise exception 'TAREA_NO_ENCONTRADA';end if;
 select * into n from public.tareas where id=p_id;
 if found then
  if n.familia_id<>p_familia or n.titulo<>t.titulo or n.plazo_fecha<>p_fecha then raise exception 'ID_EN_USO';end if;
  return jsonb_build_object('id',n.id,'plazo_fecha',n.plazo_fecha,'revision',n.revision);
 end if;
 if t.estado<>'hecha' or t.ocurrencia is not null or not exists(select 1 from public.tareas x left join public.responsabilidades r on r.familia_id=x.familia_id and r.id=x.responsabilidad_id
  left join public.ambitos a on a.familia_id=x.familia_id and a.id=x.ambito_id
  where x.id=t.id and r.recurrencia is null and (r.seguimiento_meses is not null or coalesce(a.nombre_base,a.nombre)='Salud')) then raise exception 'TAREA_CERRADA';end if;
 select id into quien from public.integrantes where familia_id=p_familia and id=t.ejecutor_id and estado='activo';
 insert into public.tareas(id,familia_id,responsabilidad_id,persona_a_cargo_id,ambito_id,titulo,plazo_fecha,ejecutor_id,minutos_estimados,por_revisar,pedir_hora)
  values(p_id,p_familia,t.responsabilidad_id,t.persona_a_cargo_id,t.ambito_id,t.titulo,p_fecha,quien,t.minutos_estimados,false,true) returning * into n;
 insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id,persona_a_cargo_id,ambito_id,en_actividad)
  values(p_familia,yo,'objeto_agregado','tarea',n.id,n.persona_a_cargo_id,n.ambito_id,true);
 perform public.programar_recordatorios(now(),p_familia);
 return jsonb_build_object('id',n.id,'plazo_fecha',n.plazo_fecha,'revision',n.revision);
end $$;

revoke all on function public.recordatorios_de_tarea(text,date,time,boolean),public.leer_seguimiento(uuid,uuid),public.crear_proxima(uuid,uuid,uuid,uuid,date) from public,anon,authenticated;
grant execute on function public.recordatorios_de_tarea(text,date,time,boolean),public.leer_seguimiento(uuid,uuid),public.crear_proxima(uuid,uuid,uuid,uuid,date) to service_role;
-- Vuelta atrás: otra migración con los cuerpos de 0013, 0032 y 0037. Las tareas creadas siguen como tareas normales.
