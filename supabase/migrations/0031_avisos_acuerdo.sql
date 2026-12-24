-- 4.5 · «Cambiar lo acordado» también avisa al teléfono (§6.15). Requiere 0027 y 0029.
-- Publicar ANTES el código que conoce los tipos nuevos: uno anterior rechazaría toda la lectura de avisos.
-- Reemplaza solo leer_pendientes_telefono: mismo contrato y permisos; lo único nuevo son las filas de acuerdos.
-- No modifica filas ni el proceso de cada minuto. (0030 está reservada en otra rama, sin aplicar.)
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
  'propuestas',coalesce(p.canal_propuestas_respuestas,'telefono'),'recordatorios',coalesce(p.canal_recordatorios,'telefono'),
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
    select 'aviso:'||a.id clave,a.tipo,a.creado_en desde,d.nombre,coalesce(t.titulo,r.titulo) titulo,q.estado,null::date plazo_fecha,null::text plazo_hora,null::uuid tarea_id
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
    select 'recordatorio:'||x.id,'recordatorio',x.enviar_en,null,t.titulo,null,t.plazo_fecha,to_char(t.plazo_hora,'HH24:MI'),t.id
     from public.recordatorios x join public.tareas t on t.familia_id=x.familia_id and t.id=x.tarea_id
     left join public.ambitos b on b.familia_id=t.familia_id and b.id=t.ambito_id
     where x.familia_id=tel.familia_id and x.destinatario_id=tel.integrante_id and x.estado='pendiente' and x.enviar_en<=p_ahora and x.enviar_en>p_ahora-interval '48 hours'
      and x.enviar_en>=tel.desde and t.estado in ('pendiente','pospuesta') and t.ejecutor_id=x.destinatario_id
      and exists(select 1 from public.recordatorios_por_defecto(b.nombre,t.plazo_fecha,t.plazo_hora) v where v.enviar_en=x.enviar_en)
   ) z where not exists(select 1 from public.envios_telefono e where e.para_id=tel.integrante_id and e.clave=z.clave and (e.estado<>'fallido' or e.intentos>=3))),'[]'::jsonb)
 ) order by tel.integrante_id),'[]'::jsonb)
 from tel cross join dia left join public.preferencias p on p.integrante_id=tel.integrante_id;
$$;
-- Vuelta atrás: otra migración con el cuerpo de 0027.
