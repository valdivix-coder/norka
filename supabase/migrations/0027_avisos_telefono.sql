-- 4.3 · Avisos al teléfono (§6.15, §9.2.16). Requiere 0001, 0003, 0013, 0020 y 0026.
-- Aditiva. Decide el servidor (src/core/usecases/avisos-telefono.ts); aquí se guarda, se lee y se evita repetir.

alter table public.preferencias add column hora_tu_semana time not null default '19:00',
 add column max_avisos_dia smallint not null default 6 check(max_avisos_dia between 1 and 20),
 add column permiso_avisos_visto_en timestamptz;

-- Un teléfono queda atado a la sesión con que se activó: al cerrarla o caducar, deja de recibir.
create table public.suscripciones_push(
 id uuid primary key default gen_random_uuid(),familia_id uuid not null references public.familias(id),integrante_id uuid not null,
 sesion_id uuid not null references public.sesiones(id) on delete cascade,
 endpoint text not null check(endpoint ~ '^https://' and char_length(endpoint)<=2048),
 p256dh text not null check(p256dh ~ '^[A-Za-z0-9_-]{87}=?$'),auth text not null check(auth ~ '^[A-Za-z0-9_-]{22}(==)?$'),
 creado_en timestamptz not null default now(),
 unique(integrante_id,endpoint),foreign key(familia_id,integrante_id) references public.integrantes(familia_id,id));
create index suscripciones_push_endpoint_idx on public.suscripciones_push(endpoint);
create index suscripciones_push_sesion_idx on public.suscripciones_push(sesion_id);

-- Registro de envíos sin contenido: solo qué objeto se avisó, para no repetirlo y contar el máximo diario.
create table public.envios_telefono(
 id uuid primary key default gen_random_uuid(),familia_id uuid not null references public.familias(id),para_id uuid not null,
 clave text not null check(clave ~ '^(aviso|recordatorio):[0-9a-f-]{36}$' or clave ~ '^(dia|semana):[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
 grupo uuid not null,cuenta_maximo boolean not null,estado text not null default 'reservado' check(estado in ('reservado','enviado','fallido')),
 intentos smallint not null default 1,creado_en timestamptz not null default now(),
 unique(para_id,clave),foreign key(familia_id,para_id) references public.integrantes(familia_id,id));
create index envios_telefono_dia_idx on public.envios_telefono(para_id,creado_en desc);

alter table public.suscripciones_push enable row level security;
alter table public.envios_telefono enable row level security;
revoke all on public.suscripciones_push,public.envios_telefono from public,anon,authenticated,service_role;
grant select,insert,update,delete on public.suscripciones_push to service_role;
grant select,insert,update on public.envios_telefono to service_role;

create function public.guardar_suscripcion(p_familia uuid,p_cuenta uuid,p_hash_token text,p_endpoint text,p_p256dh text,p_auth text)
returns void language plpgsql security invoker set search_path='' as $$
declare yo uuid; s uuid;
begin
 select id into yo from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for update;
 if yo is null then raise exception 'FUERA_DE_FAMILIA';end if;
 select id into s from public.sesiones where hash_token=p_hash_token and cuenta_id=p_cuenta and revocada_en is null and caduca_en>now();
 if s is null then raise exception 'SESION_INVALIDA';end if;
 -- Si en este teléfono entró otra persona, la anterior deja de recibir aquí.
 delete from public.suscripciones_push x using public.integrantes i where x.endpoint=p_endpoint and i.id=x.integrante_id and i.cuenta_id<>p_cuenta;
 insert into public.suscripciones_push(familia_id,integrante_id,sesion_id,endpoint,p256dh,auth) values(p_familia,yo,s,p_endpoint,p_p256dh,p_auth)
  on conflict(integrante_id,endpoint) do update set sesion_id=excluded.sesion_id,p256dh=excluded.p256dh,auth=excluded.auth;
 delete from public.suscripciones_push where integrante_id=yo and id not in(
  select id from public.suscripciones_push where integrante_id=yo order by (endpoint=p_endpoint) desc,creado_en desc,id limit 10);
end $$;

create function public.quitar_suscripcion(p_cuenta uuid,p_endpoint text) returns integer language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
 delete from public.suscripciones_push x using public.integrantes i where x.endpoint=p_endpoint and i.id=x.integrante_id and i.cuenta_id=p_cuenta;
 get diagnostics n=row_count;return n;
end $$;

create function public.leer_ajustes_avisos(p_familia uuid,p_cuenta uuid) returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare yo uuid; p public.preferencias%rowtype;
begin
 select id into yo from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo';
 if yo is null then raise exception 'FUERA_DE_FAMILIA';end if;
 select * into p from public.preferencias where integrante_id=yo;
 return jsonb_build_object('propuestas',coalesce(p.canal_propuestas_respuestas,'telefono'),'recordatorios',coalesce(p.canal_recordatorios,'telefono'),
  'tu_dia',coalesce(p.canal_tu_dia,'telefono'),'tu_semana',coalesce(p.canal_tu_semana,'telefono'),
  'hora_tu_dia',to_char(coalesce(p.hora_tu_dia,time '07:45'),'HH24:MI'),'hora_tu_semana',to_char(coalesce(p.hora_tu_semana,time '19:00'),'HH24:MI'),
  'silencio_desde',to_char(coalesce(p.silencio_desde,time '21:00'),'HH24:MI'),'silencio_hasta',to_char(coalesce(p.silencio_hasta,time '07:30'),'HH24:MI'),
  'maximo',coalesce(p.max_avisos_dia,6),'permiso_visto',p.permiso_avisos_visto_en is not null,
  'con_tareas',exists(select 1 from public.capturas c join public.tareas t on t.familia_id=c.familia_id and t.captura_id=c.id where c.familia_id=p_familia and c.autor_id=yo));
end $$;

-- Cambia solo lo que llega; lo demás queda como está.
create function public.guardar_ajustes_avisos(p_familia uuid,p_cuenta uuid,p_cambios jsonb) returns jsonb language plpgsql security invoker set search_path='' as $$
declare yo uuid; k text;
begin
 if p_cambios is null or jsonb_typeof(p_cambios)<>'object' or p_cambios='{}'::jsonb then raise exception 'DATOS_INVALIDOS';end if;
 for k in select jsonb_object_keys(p_cambios) loop
  if k not in ('propuestas','recordatorios','tu_dia','tu_semana','hora_tu_dia','hora_tu_semana','silencio_desde','silencio_hasta','maximo','permiso_visto')
   or p_cambios->k='null'::jsonb then raise exception 'DATOS_INVALIDOS';end if;
  if (k='propuestas' and p_cambios->>k not in ('telefono','solo_app')) or (k='recordatorios' and p_cambios->>k not in ('telefono','solo_app','apagado'))
   or (k in ('tu_dia','tu_semana') and p_cambios->>k not in ('telefono','apagado'))
   or ((k like 'hora%' or k like 'silencio%') and p_cambios->>k !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$')
   or (k='maximo' and p_cambios->>k !~ '^([1-9]|1[0-9]|20)$') or (k='permiso_visto' and p_cambios->k<>'true'::jsonb) then raise exception 'DATOS_INVALIDOS';end if;
 end loop;
 select id into yo from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
 if yo is null then raise exception 'FUERA_DE_FAMILIA';end if;
 insert into public.preferencias(integrante_id) values(yo) on conflict do nothing;
 update public.preferencias set canal_propuestas_respuestas=coalesce(p_cambios->>'propuestas',canal_propuestas_respuestas),
  canal_recordatorios=coalesce(p_cambios->>'recordatorios',canal_recordatorios),canal_tu_dia=coalesce(p_cambios->>'tu_dia',canal_tu_dia),
  canal_tu_semana=coalesce(p_cambios->>'tu_semana',canal_tu_semana),hora_tu_dia=coalesce((p_cambios->>'hora_tu_dia')::time,hora_tu_dia),
  hora_tu_semana=coalesce((p_cambios->>'hora_tu_semana')::time,hora_tu_semana),silencio_desde=coalesce((p_cambios->>'silencio_desde')::time,silencio_desde),
  silencio_hasta=coalesce((p_cambios->>'silencio_hasta')::time,silencio_hasta),max_avisos_dia=coalesce((p_cambios->>'maximo')::smallint,max_avisos_dia),
  permiso_avisos_visto_en=case when p_cambios ? 'permiso_visto' then coalesce(permiso_avisos_visto_en,now()) else permiso_avisos_visto_en end,
  revision=revision+1 where integrante_id=yo;
 return public.leer_ajustes_avisos(p_familia,p_cuenta);
end $$;

-- Para el proceso de cada minuto: lo que aún no se avisó, solo de quien tiene un teléfono activo con sesión vigente.
create function public.leer_pendientes_telefono(p_ahora timestamptz) returns jsonb language sql stable security invoker set search_path='' as $$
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
     where a.familia_id=tel.familia_id and a.para_id=tel.integrante_id and a.leido_en is null and a.archivado_en is null and a.creado_en>=tel.desde and a.creado_en<=p_ahora
      and ((a.tipo='propuesta' and q.estado='enviada') or (a.tipo='respuesta' and q.estado<>'enviada') or a.tipo='pedir_telefono')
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

-- Todo o nada: si otra ejecución ya tomó algo del grupo, este envío no sale.
create function public.reservar_envio(p_familia uuid,p_para uuid,p_grupo uuid,p_claves text[],p_cuenta_maximo boolean) returns boolean
language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
 if p_grupo is null or p_cuenta_maximo is null or p_claves is null or cardinality(p_claves) not between 1 and 500 then raise exception 'DATOS_INVALIDOS';end if;
 perform 1 from public.integrantes where familia_id=p_familia and id=p_para and estado='activo' for update;
 if not found then return false;end if;
 if exists(select 1 from public.envios_telefono where para_id=p_para and clave=any(p_claves) and (estado<>'fallido' or intentos>=3)) then return false;end if;
 insert into public.envios_telefono(familia_id,para_id,clave,grupo,cuenta_maximo) select distinct p_familia,p_para,c,p_grupo,p_cuenta_maximo from unnest(p_claves) c
  on conflict(para_id,clave) do update set grupo=excluded.grupo,estado='reservado',intentos=envios_telefono.intentos+1,creado_en=now();
 get diagnostics n=row_count;return n>0;
end $$;

create function public.cerrar_envio(p_para uuid,p_grupo uuid,p_enviado boolean,p_caducadas uuid[]) returns void language plpgsql security invoker set search_path='' as $$
begin
 if p_enviado is null then raise exception 'DATOS_INVALIDOS';end if;
 update public.envios_telefono set estado=case when p_enviado then 'enviado' else 'fallido' end where para_id=p_para and grupo=p_grupo and estado='reservado';
 if p_enviado then
  update public.recordatorios r set estado='enviado',enviado_en=now() from public.envios_telefono e
   where e.para_id=p_para and e.grupo=p_grupo and e.clave='recordatorio:'||r.id and r.destinatario_id=p_para and r.estado='pendiente';
 end if;
 delete from public.suscripciones_push where integrante_id=p_para and id=any(coalesce(p_caducadas,'{}'::uuid[]));
end $$;

-- Filtro barato para el proceso de cada minuto: solo se llama al servidor si ahora hay algo que enviar.
-- Puede decir que sí de más, nunca de menos: la decisión final es de planificarEnvios.
create function public.hay_envios_telefono(p_ahora timestamptz) returns boolean language sql stable security invoker set search_path='' as $$
 with l as (select p_ahora at time zone 'America/Santiago' t),
 e as (select x,l.t::time h,l.t::date hoy,(x->>'silencio_desde')::time a,(x->>'silencio_hasta')::time b,(x->>'hora_tu_dia')::time hd,(x->>'hora_tu_semana')::time hs
  from l cross join jsonb_array_elements(public.leer_pendientes_telefono(p_ahora)) x)
 select exists(select 1 from e where
  (x->>'tu_dia'='telefono' and (x->'dia'->>'total')::int>0 and h>=hd and h-hd<interval '120 minutes' and not x->'programados_hechos' ? ('dia:'||hoy))
  or (x->>'tu_semana'='telefono' and extract(dow from hoy)=0 and (x->'semana'->>'familia')::int>0 and h>=hs and h-hs<interval '120 minutes' and not x->'programados_hechos' ? ('semana:'||hoy))
  or (not case when a=b then false when a<b then h>=a and h<b else h>=a or h<b end and (x->>'enviados_hoy')::int<(x->>'maximo')::int
   and exists(select 1 from jsonb_array_elements(x->'pendientes') p where x->>(case when p->>'tipo'='recordatorio' then 'recordatorios' else 'propuestas' end)='telefono')))
$$;

revoke all on function public.hay_envios_telefono(timestamptz),public.guardar_suscripcion(uuid,uuid,text,text,text,text),public.quitar_suscripcion(uuid,text),public.leer_ajustes_avisos(uuid,uuid),
 public.guardar_ajustes_avisos(uuid,uuid,jsonb),public.leer_pendientes_telefono(timestamptz),public.reservar_envio(uuid,uuid,uuid,text[],boolean),
 public.cerrar_envio(uuid,uuid,boolean,uuid[]) from public,anon,authenticated,service_role;
grant execute on function public.hay_envios_telefono(timestamptz),public.guardar_suscripcion(uuid,uuid,text,text,text,text),public.quitar_suscripcion(uuid,text),public.leer_ajustes_avisos(uuid,uuid),
 public.guardar_ajustes_avisos(uuid,uuid,jsonb),public.leer_pendientes_telefono(timestamptz),public.reservar_envio(uuid,uuid,uuid,text[],boolean),
 public.cerrar_envio(uuid,uuid,boolean,uuid[]) to service_role;
-- Vuelta atrás: detener el proceso de 0028 y quitar las claves del servidor; las tablas quedan sin uso.
-- Cualquier reversión DDL requiere otra migración, sin borrar filas.
