-- 4.2 · Recordatorios dentro de Avisos (§6.6; guía 4.0, inventario de pantallas). Requiere 0013, 0026 y 0027.
-- Publicar ANTES el código que conoce `tarea`. Aditiva: dos columnas y el reemplazo de dos funciones con el mismo contrato y permisos.
-- Un recordatorio se ve desde su hora, por 7 días, solo mientras la tarea siga abierta, sea mía y conserve ese plazo. No modifica filas.
alter table public.recordatorios add column leido_en timestamptz, add column archivado_en timestamptz;

create or replace function public.leer_avisos(p_familia uuid,p_cuenta uuid) returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare yo uuid; salida jsonb;
begin
 select id into yo from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo';
 if yo is null then raise exception 'FUERA_DE_FAMILIA';end if;
 with ultimos as (
  -- Uno por tarea: el pago que avisó hace 3 días y hoy no aparece dos veces, tampoco al archivar el último.
  select distinct on (x.tarea_id) x.id,x.leido_en,x.archivado_en,x.enviar_en,jsonb_build_object('id',t.id,'titulo',t.titulo,
    'plazo_fecha',t.plazo_fecha,'plazo_hora',to_char(t.plazo_hora,'HH24:MI')) as tarea
  from public.recordatorios x
  join public.tareas t on t.familia_id=x.familia_id and t.id=x.tarea_id
  left join public.ambitos b on b.familia_id=t.familia_id and b.id=t.ambito_id
  where x.familia_id=p_familia and x.destinatario_id=yo and x.estado<>'cancelado' and x.enviar_en<=now() and x.enviar_en>now()-interval '7 days'
   and t.ejecutor_id=yo and t.estado in ('pendiente','pospuesta') and not t.por_revisar
   and exists(select 1 from public.recordatorios_por_defecto(b.nombre,t.plazo_fecha,t.plazo_hora) v where v.enviar_en=x.enviar_en)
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

-- Leer, archivar o recuperar lo propio, sea aviso o recordatorio. Con p_ids null y «leer» marca todo lo que ya llegó.
create or replace function public.marcar_avisos(p_familia uuid,p_cuenta uuid,p_accion text,p_ids uuid[] default null) returns integer
language plpgsql security invoker set search_path='' as $$
declare yo uuid; n integer; m integer;
begin
 if p_accion is null or p_accion not in ('leer','archivar','recuperar') or (p_ids is null and p_accion<>'leer')
  or (p_ids is not null and cardinality(p_ids) not between 1 and 100) then raise exception 'DATOS_INVALIDOS';end if;
 select id into yo from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
 if yo is null then raise exception 'FUERA_DE_FAMILIA';end if;
 if p_ids is not null and exists(select 1 from unnest(p_ids) i where not exists(
   select 1 from public.avisos where familia_id=p_familia and para_id=yo and id=i)
  and not exists(select 1 from public.recordatorios where familia_id=p_familia and destinatario_id=yo and enviar_en<=now() and id=i)) then raise exception 'AVISO_NO_ENCONTRADO';end if;
 if p_accion='leer' then
  update public.avisos set leido_en=now() where familia_id=p_familia and para_id=yo and leido_en is null
   and case when p_ids is null then archivado_en is null else id=any(p_ids) end;
  get diagnostics n=row_count;
  update public.recordatorios set leido_en=now() where familia_id=p_familia and destinatario_id=yo and leido_en is null and enviar_en<=now()
   and case when p_ids is null then archivado_en is null and estado<>'cancelado' and enviar_en>now()-interval '7 days' else id=any(p_ids) end;
 elsif p_accion='archivar' then
  update public.avisos set archivado_en=now(),leido_en=coalesce(leido_en,now()) where familia_id=p_familia and para_id=yo and id=any(p_ids) and archivado_en is null;
  get diagnostics n=row_count;
  update public.recordatorios set archivado_en=now(),leido_en=coalesce(leido_en,now()) where familia_id=p_familia and destinatario_id=yo and id=any(p_ids) and archivado_en is null;
 else
  update public.avisos set archivado_en=null where familia_id=p_familia and para_id=yo and id=any(p_ids) and archivado_en is not null;
  get diagnostics n=row_count;
  update public.recordatorios set archivado_en=null where familia_id=p_familia and destinatario_id=yo and id=any(p_ids) and archivado_en is not null;
 end if;
 get diagnostics m=row_count;return n+m;
end $$;
-- Vuelta atrás: otra migración con los cuerpos de 0026; las dos columnas quedan sin uso.
