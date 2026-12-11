-- 3.10: avisos de solicitud, sin teléfonos ni textos personales.
create table public.avisos (
 id uuid primary key default gen_random_uuid(),familia_id uuid not null references public.familias(id),para_id uuid not null,de_id uuid,
 tipo text not null,objeto_tipo text not null,objeto_id uuid not null,leido_en timestamptz,creado_en timestamptz not null default now(),
 unique(familia_id,id),foreign key(familia_id,para_id) references public.integrantes(familia_id,id),foreign key(familia_id,de_id) references public.integrantes(familia_id,id)
);
create table public.pedidos_telefono (
 id uuid primary key,familia_id uuid not null references public.familias(id),autor_id uuid not null,para_id uuid not null,creado_en timestamptz not null default now(),
 unique(familia_id,id),foreign key(familia_id,autor_id) references public.integrantes(familia_id,id),foreign key(familia_id,para_id) references public.integrantes(familia_id,id)
);
create index pedidos_telefono_limite on public.pedidos_telefono(familia_id,para_id,creado_en desc);
alter table public.avisos enable row level security;
alter table public.pedidos_telefono enable row level security;
revoke all on public.avisos,public.pedidos_telefono from public,anon,authenticated,service_role;
grant select,insert on public.avisos,public.pedidos_telefono to service_role;
create function public.pedir_telefono(p_familia uuid,p_cuenta uuid,p_id uuid,p_para uuid) returns jsonb language plpgsql security invoker set search_path='' as $$
declare autor uuid;destino public.integrantes%rowtype;previo public.pedidos_telefono%rowtype;begin
 perform 1 from public.familias where id=p_familia for update;
 select id into autor from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
 if autor is null then raise exception 'FUERA_DE_FAMILIA';end if;
 if p_id is null or p_para is null or p_para=autor then raise exception 'PARA_INVALIDO';end if;
 select * into destino from public.integrantes where familia_id=p_familia and id=p_para and estado='activo' for update;
 if not found then raise exception 'PARA_INVALIDO';end if;
 select * into previo from public.pedidos_telefono where id=p_id;
 if found then
 if previo.familia_id<>p_familia or previo.autor_id<>autor or previo.para_id<>p_para then raise exception 'ID_EN_USO';end if;
 return jsonb_build_object('estado','enviado');end if;
 if destino.telefono is not null then return jsonb_build_object('estado','ya_tiene_numero');end if;
 if exists(select 1 from public.pedidos_telefono where familia_id=p_familia and para_id=p_para and creado_en>now()-interval '168 hours') then return jsonb_build_object('estado','ya_pedido');end if;
 insert into public.pedidos_telefono(id,familia_id,autor_id,para_id) values(p_id,p_familia,autor,p_para);
 insert into public.avisos(id,familia_id,para_id,de_id,tipo,objeto_tipo,objeto_id) values(p_id,p_familia,p_para,autor,'pedir_telefono','integrante',p_para);
 return jsonb_build_object('estado','enviado');
end $$;
revoke all on function public.pedir_telefono(uuid,uuid,uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.pedir_telefono(uuid,uuid,uuid,uuid) to service_role;
-- Vuelta atrás: retirar la interfaz y conservar avisos/pedidos. No borrar filas.
-- Cualquier reversión DDL requiere otra migración, sin pérdida de datos.
