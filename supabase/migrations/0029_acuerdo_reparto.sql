-- 4.5 · «Cambiar lo acordado» (§7.1 y §7.2). Requiere 0001, 0004, 0007, 0020 y 0026.
-- Aditiva: no reescribe funciones anteriores ni modifica filas existentes.
-- El cambio se propone a los demás corresponsables y rige cuando todos aceptan. Hay uno en espera por familia.

create table public.acuerdos(
 id uuid primary key,familia_id uuid not null references public.familias(id),de_id uuid not null,
 -- Cada corresponsable con su porcentaje entero: {"<integrante>": 50, ...}. Suma 100.
 partes jsonb not null check(jsonb_typeof(partes)='object'),
 estado text not null default 'enviado' check(estado in ('enviado','vigente','declinado','retirado','vencido')),
 creado_en timestamptz not null default now(),cerrado_en timestamptz,
 unique(familia_id,id),foreign key(familia_id,de_id) references public.integrantes(familia_id,id),
 check((estado='enviado')=(cerrado_en is null)));
create unique index acuerdos_en_espera_unico on public.acuerdos(familia_id) where estado='enviado';
create table public.acuerdo_aceptaciones(
 acuerdo_id uuid not null,familia_id uuid not null,integrante_id uuid not null,creado_en timestamptz not null default now(),
 primary key(acuerdo_id,integrante_id),foreign key(familia_id,acuerdo_id) references public.acuerdos(familia_id,id),
 foreign key(familia_id,integrante_id) references public.integrantes(familia_id,id));
alter table public.acuerdos enable row level security;
alter table public.acuerdo_aceptaciones enable row level security;
revoke all on public.acuerdos,public.acuerdo_aceptaciones from public,anon,authenticated,service_role;
grant select,insert,update on public.acuerdos to service_role;
grant select,insert on public.acuerdo_aceptaciones to service_role;

-- ¿El acuerdo nombra exactamente a los corresponsables de hoy? Si alguien entró o salió, ya no vale.
create function public.acuerdo_al_dia(p_familia uuid,p_partes jsonb) returns boolean language sql stable security invoker set search_path='' as $$
 select not exists(select 1 from (select id::text from public.integrantes where familia_id=p_familia and estado='activo' and participacion='corresponsable') a(id)
  full join jsonb_object_keys(p_partes) k(id) on k.id=a.id where a.id is null or k.id is null)
$$;

create function public.proponer_acuerdo(p_familia uuid,p_cuenta uuid,p_id uuid,p_partes jsonb) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare yo uuid; previo public.acuerdos%rowtype;
begin
 if p_id is null or p_partes is null or jsonb_typeof(p_partes)<>'object' then raise exception 'DATOS_INVALIDOS';end if;
 -- El bloqueo de la familia pone en fila las propuestas, respuestas y entradas simultáneas.
 perform 1 from public.familias where id=p_familia for update;
 select id into yo from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' and participacion='corresponsable';
 if yo is null then raise exception 'FUERA_DE_FAMILIA';end if;
 select * into previo from public.acuerdos where id=p_id;
 if found then
  -- Repetir el mismo envío no hace nada dos veces.
  if previo.familia_id=p_familia and previo.de_id=yo and previo.partes=p_partes then return jsonb_build_object('id',previo.id,'estado',previo.estado);end if;
  raise exception 'ID_EN_USO';
 end if;
 if exists(select 1 from jsonb_each(p_partes) where jsonb_typeof(value)<>'number' or value::text !~ '^([0-9]|[1-9][0-9]|100)$') then raise exception 'DATOS_INVALIDOS';end if;
 if (select count(*)<2 or sum(value::text::int)<>100 from jsonb_each(p_partes)) then raise exception 'DATOS_INVALIDOS';end if;
 if not public.acuerdo_al_dia(p_familia,p_partes) then raise exception 'ACUERDO_VENCIDO';end if;
 if not exists(select 1 from public.integrantes i where i.familia_id=p_familia and i.estado='activo' and i.participacion='corresponsable'
  and i.cuota_objetivo<>(p_partes->>i.id::text)::int) then raise exception 'SIN_CAMBIOS';end if;
 update public.acuerdos set estado='vencido',cerrado_en=now() where familia_id=p_familia and estado='enviado' and not public.acuerdo_al_dia(p_familia,partes);
 if exists(select 1 from public.acuerdos where familia_id=p_familia and estado='enviado') then raise exception 'YA_HAY_UNO';end if;
 insert into public.acuerdos(id,familia_id,de_id,partes) values(p_id,p_familia,yo,p_partes);
 insert into public.acuerdo_aceptaciones(acuerdo_id,familia_id,integrante_id) values(p_id,p_familia,yo);
 insert into public.avisos(familia_id,para_id,de_id,tipo,objeto_tipo,objeto_id)
  select p_familia,i.id,yo,'acuerdo','acuerdo',p_id from public.integrantes i
   where i.familia_id=p_familia and i.estado='activo' and i.participacion='corresponsable' and i.id<>yo;
 return jsonb_build_object('id',p_id,'estado','enviado');
end $$;

-- Aceptar o declinar es de quien lo recibió; retirar, de quien lo envió. Declinar no pide motivo.
create function public.responder_acuerdo(p_familia uuid,p_cuenta uuid,p_id uuid,p_respuesta text) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare yo uuid; a public.acuerdos%rowtype; nuevo text;
begin
 if p_id is null or p_respuesta is null or p_respuesta not in ('aceptar','declinar','retirar') then raise exception 'DATOS_INVALIDOS';end if;
 perform 1 from public.familias where id=p_familia for update;
 select id into yo from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' and participacion='corresponsable';
 if yo is null then raise exception 'FUERA_DE_FAMILIA';end if;
 select * into a from public.acuerdos where familia_id=p_familia and id=p_id;
 if not found or (p_respuesta='retirar')<>(a.de_id=yo) then raise exception 'ACUERDO_NO_ENCONTRADO';end if;
 if a.estado<>'enviado' then
  if (p_respuesta='aceptar' and a.estado='vigente') or (p_respuesta='retirar' and a.estado='retirado') then return jsonb_build_object('id',a.id,'estado',a.estado);end if;
  raise exception 'YA_RESPONDIDO';
 end if;
 if not public.acuerdo_al_dia(p_familia,a.partes) then
  -- Se cierra y se dice con un estado, no con un error, para que el cierre quede guardado.
  update public.acuerdos set estado='vencido',cerrado_en=now() where id=a.id;
  return jsonb_build_object('id',a.id,'estado','vencido');
 end if;
 update public.avisos set leido_en=now() where familia_id=p_familia and para_id=yo and tipo='acuerdo' and objeto_id=a.id and leido_en is null;
 if p_respuesta='aceptar' then
  insert into public.acuerdo_aceptaciones(acuerdo_id,familia_id,integrante_id) values(a.id,p_familia,yo) on conflict do nothing;
  if exists(select 1 from jsonb_object_keys(a.partes) k where not exists(
   select 1 from public.acuerdo_aceptaciones x where x.acuerdo_id=a.id and x.integrante_id::text=k)) then return jsonb_build_object('id',a.id,'estado','enviado');end if;
  update public.integrantes set cuota_objetivo=(a.partes->>id::text)::smallint,revision=revision+1
   where familia_id=p_familia and estado='activo' and participacion='corresponsable' and cuota_objetivo<>(a.partes->>id::text)::int;
  nuevo:='vigente';
 else nuevo:=case p_respuesta when 'declinar' then 'declinado' else 'retirado' end;end if;
 update public.acuerdos set estado=nuevo,cerrado_en=now() where id=a.id;
 if nuevo='retirado' then
  -- Nadie tiene que responder algo que ya no existe.
  update public.avisos set archivado_en=now(),leido_en=coalesce(leido_en,now()) where familia_id=p_familia and tipo='acuerdo' and objeto_id=a.id and archivado_en is null;
 else
  -- Se cuenta el resultado, no quién declinó.
  insert into public.avisos(familia_id,para_id,de_id,tipo,objeto_tipo,objeto_id)
   select p_familia,k::uuid,null,'acuerdo_'||nuevo,'acuerdo',a.id from jsonb_object_keys(a.partes) k where k<>yo::text;
 end if;
 return jsonb_build_object('id',a.id,'estado',nuevo);
end $$;

-- El que está en espera, solo para corresponsables. Dice si ya acepté; nunca quién falta.
create function public.leer_acuerdo(p_familia uuid,p_cuenta uuid) returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare yo uuid; mia text;
begin
 select id,participacion into yo,mia from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo';
 if yo is null then raise exception 'FUERA_DE_FAMILIA';end if;
 if mia<>'corresponsable' then return null;end if;
 return (select jsonb_build_object('id',a.id,'de_id',a.de_id,'partes',a.partes,'acepte',exists(
   select 1 from public.acuerdo_aceptaciones x where x.acuerdo_id=a.id and x.integrante_id=yo))
  from public.acuerdos a where a.familia_id=p_familia and a.estado='enviado' and public.acuerdo_al_dia(p_familia,a.partes));
end $$;

revoke all on function public.acuerdo_al_dia(uuid,jsonb),public.proponer_acuerdo(uuid,uuid,uuid,jsonb),
 public.responder_acuerdo(uuid,uuid,uuid,text),public.leer_acuerdo(uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.acuerdo_al_dia(uuid,jsonb),public.proponer_acuerdo(uuid,uuid,uuid,jsonb),
 public.responder_acuerdo(uuid,uuid,uuid,text),public.leer_acuerdo(uuid,uuid) to service_role;
-- Vuelta atrás: el servidor deja de llamar a estas funciones; lo acordado queda como esté.
-- Cualquier reversión DDL requiere otra migración, sin borrar filas.
