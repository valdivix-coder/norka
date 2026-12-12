-- V8 etapa 2: apodos por persona a cargo o integrante («la Sofi», «el Pancho»). Aditiva.
-- La clave normalizada coincide con canonApodo() del servidor: minúsculas, sin tildes, espacios simples.
create table public.apodos(
 id uuid primary key default gen_random_uuid(),
 familia_id uuid not null references public.familias(id),
 persona_a_cargo_id uuid,
 integrante_id uuid,
 texto text not null check(texto=btrim(texto) and char_length(texto) between 2 and 30),
 clave text not null check(clave ~ '^[a-z0-9]+( [a-z0-9]+)*$' and char_length(clave) between 2 and 30),
 creado_por uuid not null,
 creado_en timestamptz not null default now(),
 check((persona_a_cargo_id is null)<>(integrante_id is null)),
 unique(familia_id,clave),
 foreign key(familia_id,persona_a_cargo_id) references public.personas_a_cargo(familia_id,id),
 foreign key(familia_id,integrante_id) references public.integrantes(familia_id,id),
 foreign key(familia_id,creado_por) references public.integrantes(familia_id,id)
);
create index apodos_persona on public.apodos(familia_id,persona_a_cargo_id);
create index apodos_integrante on public.apodos(familia_id,integrante_id);
alter table public.apodos enable row level security;
revoke all on public.apodos from public,anon,authenticated,service_role;
grant select,insert,delete on public.apodos to service_role;

create function public.clave_apodo(p text) returns text language sql immutable set search_path='' as $$
  select btrim(regexp_replace(translate(lower(p),'áàäâãéèëêíìïîóòöôõúùüûñç','aaaaaeeeeiiiiooooouuuunc'),'[^a-z0-9]+',' ','g'));
$$;

-- Reemplaza de una vez los apodos (0 a 5) de una persona a cargo, o los propios de quien llama.
create function public.guardar_apodos(p_familia uuid,p_cuenta uuid,p_persona uuid,p_integrante uuid,p_apodos text[])
returns jsonb language plpgsql security invoker set search_path='' as $$
declare autor uuid; x text; k text; claves text[]:='{}'; salida jsonb:='[]'::jsonb;
begin
  select id into autor from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
  if autor is null then raise exception 'FUERA_DE_FAMILIA'; end if;
  if (p_persona is null)=(p_integrante is null) or p_apodos is null or cardinality(p_apodos)>5 then raise exception 'DATOS_INVALIDOS'; end if;
  perform 1 from public.familias where id=p_familia for update;
  if p_integrante is not null and p_integrante<>autor then raise exception 'SOLO_PROPIOS'; end if;
  if p_persona is not null then
    perform 1 from public.personas_a_cargo where familia_id=p_familia and id=p_persona and archivada_en is null and tipo<>'hogar' for share;
    if not found then raise exception 'PERSONA_INVALIDA'; end if;
  end if;
  foreach x in array p_apodos loop
    if x is null or x<>btrim(x) or char_length(x) not between 2 and 30 then raise exception 'APODO_INVALIDO'; end if;
    k:=public.clave_apodo(x);
    if k !~ '^[a-z0-9]+( [a-z0-9]+)*$' or char_length(k)<2 or k in ('hogar','el hogar','yo','mi','todos','nadie') then raise exception 'APODO_INVALIDO'; end if;
    if k=any(claves) then raise exception 'APODO_REPETIDO'; end if;
    claves:=array_append(claves,k);
    -- No puede ser el nombre de otra persona a cargo o integrante de la familia.
    if exists(select 1 from public.personas_a_cargo where familia_id=p_familia and archivada_en is null and id is distinct from p_persona and public.clave_apodo(nombre)=k)
      or exists(select 1 from public.integrantes i join public.cuentas c on c.id=i.cuenta_id where i.familia_id=p_familia and i.estado='activo' and i.id is distinct from p_integrante and public.clave_apodo(c.nombre)=k)
      then raise exception 'APODO_ES_NOMBRE'; end if;
    if exists(select 1 from public.apodos where familia_id=p_familia and clave=k and (persona_a_cargo_id is distinct from p_persona or integrante_id is distinct from p_integrante))
      then raise exception 'APODO_EN_USO'; end if;
  end loop;
  -- Reemplazo atómico: la familia queda bloqueada durante toda la función.
  delete from public.apodos where familia_id=p_familia and persona_a_cargo_id is not distinct from p_persona and integrante_id is not distinct from p_integrante;
  foreach x in array p_apodos loop
    insert into public.apodos(familia_id,persona_a_cargo_id,integrante_id,texto,clave,creado_por) values(p_familia,p_persona,p_integrante,x,public.clave_apodo(x),autor);
    salida:=salida||jsonb_build_array(x);
  end loop;
  insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id,persona_a_cargo_id,en_actividad)
    values(p_familia,autor,'apodos_guardados',case when p_persona is null then 'integrante' else 'persona' end,coalesce(p_persona,p_integrante),p_persona,false);
  return salida;
end $$;
revoke all on function public.clave_apodo(text),public.guardar_apodos(uuid,uuid,uuid,uuid,text[]) from public,anon,authenticated,service_role;
grant execute on function public.clave_apodo(text),public.guardar_apodos(uuid,uuid,uuid,uuid,text[]) to service_role;
-- Vuelta atrás: ocultar la sección Apodos y dejar de leerlos (APODOS_ACTIVOS distinto de "1"). Conservar filas.
