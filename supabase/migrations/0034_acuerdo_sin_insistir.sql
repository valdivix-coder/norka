-- 4.8 · «Cambiar lo acordado» sin insistir (§6.19 y §7.2). Requiere 0029.
-- Reemplaza solo proponer_acuerdo: misma firma y mismos permisos. No modifica ni borra filas.

create or replace function public.proponer_acuerdo(p_familia uuid,p_cuenta uuid,p_id uuid,p_partes jsonb) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare yo uuid; previo public.acuerdos%rowtype; vuelve date;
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
 -- No insistir: el mismo reparto que propuse y se declinó descansa 30 días. Otro reparto se puede proponer cuando se quiera.
 -- Si desde entonces rige otro acuerdo, ya es otra conversación. Solo mira mis propuestas, igual que 0033.
 select (max(a.cerrado_en) at time zone 'America/Santiago')::date+30 into vuelve from public.acuerdos a
  where a.familia_id=p_familia and a.de_id=yo and a.estado='declinado' and a.partes=p_partes
   and not exists(select 1 from public.acuerdos v where v.familia_id=p_familia and v.estado='vigente' and v.cerrado_en>a.cerrado_en);
 if vuelve>(now() at time zone 'America/Santiago')::date then raise exception 'ACUERDO_EN_PAUSA' using detail=vuelve::text;end if;
 insert into public.acuerdos(id,familia_id,de_id,partes) values(p_id,p_familia,yo,p_partes);
 insert into public.acuerdo_aceptaciones(acuerdo_id,familia_id,integrante_id) values(p_id,p_familia,yo);
 insert into public.avisos(familia_id,para_id,de_id,tipo,objeto_tipo,objeto_id)
  select p_familia,i.id,yo,'acuerdo','acuerdo',p_id from public.integrantes i
   where i.familia_id=p_familia and i.estado='activo' and i.participacion='corresponsable' and i.id<>yo;
 return jsonb_build_object('id',p_id,'estado','enviado');
end $$;
-- Vuelta atrás: otra migración con el cuerpo de 0029. No hay datos que deshacer.
