-- 3.8 · Fichas de pago y pagos manuales (prompt maestro §5, §6.5, §9.3 y §13.3).
-- remo no mueve dinero: guarda los datos que la familia escribe para transferir y registra lo que dice que pagó.
-- Nunca guarda claves bancarias ni números de tarjeta. Aditiva: dos tablas nuevas, la FK pendiente desde 0005
-- (responsabilidades.ficha_de_pago_id) y tres funciones. No cambia ni borra filas existentes.
-- Requiere 0005 (responsabilidades y tareas), 0007 (actividad) y 0013 (programar_recordatorios).

-- RUT chileno: cuerpo sin puntos, guion y dígito verificador (módulo 11). Se guarda como «12345678-K».
create function public.rut_valido(p_rut text) returns boolean
language plpgsql immutable security invoker set search_path = '' as $$
declare cuerpo text; suma integer:=0; factor integer:=2; i integer; resto integer; esperado text;
begin
  if p_rut is null or p_rut !~ '^[1-9][0-9]{0,8}-[0-9K]$' then return false; end if;
  cuerpo:=split_part(p_rut,'-',1);
  for i in reverse char_length(cuerpo)..1 loop
    suma:=suma+substr(cuerpo,i,1)::integer*factor;
    factor:=case when factor=7 then 2 else factor+1 end;
  end loop;
  resto:=11-(suma%11);
  esperado:=case resto when 11 then '0' when 10 then 'K' else resto::text end;
  return split_part(p_rut,'-',2)=esperado;
end $$;
revoke all on function public.rut_valido(text) from public,anon,authenticated;
grant execute on function public.rut_valido(text) to service_role;

create table public.fichas_de_pago (
  id uuid primary key default gen_random_uuid(),
  familia_id uuid not null references public.familias(id),
  nombre text not null check (btrim(nombre)<>'' and char_length(nombre)<=80),
  destinatario text check (destinatario is null or (btrim(destinatario)<>'' and char_length(destinatario)<=100)),
  banco text check (banco is null or (btrim(banco)<>'' and char_length(banco)<=60)),
  tipo_cuenta text check (tipo_cuenta is null or tipo_cuenta in ('corriente','vista','ahorro','rut')),
  numero_cuenta text check (numero_cuenta is null or numero_cuenta ~ '^[0-9][0-9-]{0,29}$'),
  rut text check (rut is null or public.rut_valido(rut)),
  correo text check (correo is null or (char_length(correo)<=254 and correo ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')),
  -- Pesos chilenos enteros (§9.1: sin decimales).
  monto_habitual integer check (monto_habitual is null or monto_habitual between 1 and 999999999),
  -- Solo https y sin usuario ni clave en la dirección.
  enlace_portal text check (enlace_portal is null or (char_length(enlace_portal)<=500 and enlace_portal ~ '^https://[^/?#@[:space:]]+([/?#][^[:space:]]*)?$')),
  revision bigint not null default 0 check (revision>=0),
  creado_en timestamptz not null default now(),
  unique (familia_id,id)
);

create table public.pagos (
  id uuid primary key default gen_random_uuid(),
  familia_id uuid not null references public.familias(id),
  tarea_id uuid not null,
  ficha_de_pago_id uuid not null,
  ambito_id uuid,
  monto integer not null check (monto between 1 and 999999999),
  fecha date not null,
  metodo text not null default 'manual' check (metodo in ('manual')),
  marcado_por uuid not null,
  -- Quién puso el dinero; por defecto, quien lo marca (§5).
  pagado_por uuid not null,
  creado_en timestamptz not null default now(),
  unique (familia_id,id),
  -- Una tarea se paga una vez: cerrar la tarea y registrar su pago son un solo paso.
  unique (familia_id,tarea_id),
  foreign key (familia_id,tarea_id) references public.tareas(familia_id,id),
  foreign key (familia_id,ficha_de_pago_id) references public.fichas_de_pago(familia_id,id),
  foreign key (familia_id,ambito_id) references public.ambitos(familia_id,id),
  foreign key (familia_id,marcado_por) references public.integrantes(familia_id,id),
  foreign key (familia_id,pagado_por) references public.integrantes(familia_id,id)
);
create index pagos_ficha_idx on public.pagos(familia_id,ficha_de_pago_id,fecha desc);

-- La FK que 0005 dejó pendiente. Antes de aplicar se comprueba que no haya valores (0018_antes.sql).
alter table public.responsabilidades add constraint responsabilidades_ficha_de_pago_fk
  foreign key (familia_id,ficha_de_pago_id) references public.fichas_de_pago(familia_id,id);
create index responsabilidades_ficha_idx on public.responsabilidades(familia_id,ficha_de_pago_id) where ficha_de_pago_id is not null;

alter table public.fichas_de_pago enable row level security;
alter table public.pagos enable row level security;
revoke all on public.fichas_de_pago, public.pagos from public, anon, authenticated;
grant select, insert, update on public.fichas_de_pago to service_role;
-- Los pagos no se editan ni se borran desde la app.
grant select, insert on public.pagos to service_role;

-- Une (o separa) una ficha y una responsabilidad. Repetir el mismo vínculo no cambia nada.
create function public.vincular_ficha_pago(p_familia uuid,p_cuenta uuid,p_responsabilidad uuid,p_revision bigint,p_ficha uuid)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare autor uuid; r public.responsabilidades%rowtype;
begin
  if p_familia is null or p_cuenta is null or p_responsabilidad is null or p_revision is null then raise exception 'DATOS_INVALIDOS'; end if;
  select id into autor from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
  if autor is null then raise exception 'FUERA_DE_FAMILIA'; end if;
  select * into r from public.responsabilidades where familia_id=p_familia and id=p_responsabilidad for update;
  if not found then raise exception 'REGISTRO_AUSENTE'; end if;
  if r.ficha_de_pago_id is not distinct from p_ficha then
    return jsonb_build_object('id',r.id,'revision',r.revision,'ficha_de_pago_id',r.ficha_de_pago_id);
  end if;
  if r.revision<>p_revision then raise exception 'CONFLICTO_REVISION'; end if;
  if r.estado='archivada' then raise exception 'RESPONSABILIDAD_ARCHIVADA'; end if;
  if p_ficha is not null and not exists(select 1 from public.fichas_de_pago where familia_id=p_familia and id=p_ficha) then
    raise exception 'FICHA_INVALIDA'; end if;
  update public.responsabilidades set ficha_de_pago_id=p_ficha,revision=revision+1
    where familia_id=p_familia and id=p_responsabilidad returning * into r;
  insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id,persona_a_cargo_id,ambito_id,en_actividad)
    values(p_familia,autor,case when p_ficha is null then 'ficha_desvinculada' else 'ficha_vinculada' end,'responsabilidad',r.id,r.persona_a_cargo_id,r.ambito_id,false);
  return jsonb_build_object('id',r.id,'revision',r.revision,'ficha_de_pago_id',r.ficha_de_pago_id);
end $$;
revoke all on function public.vincular_ficha_pago(uuid,uuid,uuid,bigint,uuid) from public,anon,authenticated;
grant execute on function public.vincular_ficha_pago(uuid,uuid,uuid,bigint,uuid) to service_role;

-- Crea (p_revision = -1) o edita una ficha. Con p_responsabilidad, además la vincula en el mismo paso.
-- Reintentar la creación con los mismos datos devuelve lo guardado sin duplicar.
create function public.guardar_ficha_pago(p_familia uuid,p_cuenta uuid,p_ficha uuid,p_revision bigint,p_datos jsonb,
  p_responsabilidad uuid default null,p_revision_responsabilidad bigint default null)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare autor uuid; previo jsonb; n jsonb:='{}'; clave text; valor jsonb; texto text; numero numeric;
  f public.fichas_de_pago%rowtype; salida jsonb; vinculo jsonb; creando boolean:=false;
begin
  if p_familia is null or p_cuenta is null or p_ficha is null or p_revision is null or p_revision<-1
     or jsonb_typeof(p_datos) is distinct from 'object' or p_datos='{}'::jsonb
     or (p_responsabilidad is null)<>(p_revision_responsabilidad is null) then raise exception 'DATOS_INVALIDOS'; end if;
  for clave,valor in select key,value from jsonb_each(p_datos) loop
    if clave not in ('nombre','destinatario','banco','tipo_cuenta','numero_cuenta','rut','correo','monto_habitual','enlace_portal') then
      raise exception 'DATOS_INVALIDOS'; end if;
    if jsonb_typeof(valor)='null' then n:=n||jsonb_build_object(clave,null);
    elsif clave='monto_habitual' then
      if jsonb_typeof(valor)<>'number' then raise exception 'DATOS_INVALIDOS'; end if;
      numero:=(valor#>>'{}')::numeric;
      if numero<>trunc(numero) or numero not between 1 and 999999999 then raise exception 'DATOS_INVALIDOS'; end if;
      n:=n||jsonb_build_object(clave,numero::integer);
    else
      if jsonb_typeof(valor)<>'string' then raise exception 'DATOS_INVALIDOS'; end if;
      texto:=btrim(valor#>>'{}');
      if clave='rut' then texto:=upper(regexp_replace(texto,'[.[:space:]]','','g'));
      elsif clave='numero_cuenta' then texto:=regexp_replace(texto,'[[:space:]]','','g');
      elsif clave='correo' then texto:=lower(texto); end if;
      n:=n||jsonb_build_object(clave,nullif(texto,''));
    end if;
  end loop;
  select id into autor from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
  if autor is null then raise exception 'FUERA_DE_FAMILIA'; end if;
  select to_jsonb(x) into previo from public.fichas_de_pago x where familia_id=p_familia and id=p_ficha for update;
  if p_revision=-1 then
    if previo is not null then
      if previo @> n then salida:=previo; else raise exception 'ID_EN_USO'; end if;
    else creando:=true; end if;
  elsif previo is null then raise exception 'REGISTRO_AUSENTE';
  elsif (previo->>'revision')::bigint<>p_revision then raise exception 'CONFLICTO_REVISION'; end if;
  if salida is null then
    f:=jsonb_populate_record(null::public.fichas_de_pago,coalesce(previo,'{}')||n);
    if f.nombre is null then raise exception 'DATOS_INVALIDOS'; end if;
    begin
      if creando then
        insert into public.fichas_de_pago(id,familia_id,nombre,destinatario,banco,tipo_cuenta,numero_cuenta,rut,correo,monto_habitual,enlace_portal)
          values(p_ficha,p_familia,f.nombre,f.destinatario,f.banco,f.tipo_cuenta,f.numero_cuenta,f.rut,f.correo,f.monto_habitual,f.enlace_portal)
          returning to_jsonb(fichas_de_pago.*) into salida;
      else
        update public.fichas_de_pago set nombre=f.nombre,destinatario=f.destinatario,banco=f.banco,tipo_cuenta=f.tipo_cuenta,
          numero_cuenta=f.numero_cuenta,rut=f.rut,correo=f.correo,monto_habitual=f.monto_habitual,enlace_portal=f.enlace_portal,revision=revision+1
          where familia_id=p_familia and id=p_ficha returning to_jsonb(fichas_de_pago.*) into salida;
      end if;
    exception when check_violation then raise exception 'DATOS_INVALIDOS';
    end;
    -- Las ediciones nunca se muestran en Actividad (§6.13); queda solo el registro interno.
    insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id,persona_a_cargo_id,ambito_id,en_actividad)
      values(p_familia,autor,case when creando then 'ficha_agregada' else 'ficha_editada' end,'ficha_de_pago',p_ficha,null,null,false);
  end if;
  if p_responsabilidad is not null then
    vinculo:=public.vincular_ficha_pago(p_familia,p_cuenta,p_responsabilidad,p_revision_responsabilidad,p_ficha);
  end if;
  return jsonb_build_object('ficha',salida,'responsabilidad',vinculo);
end $$;
revoke all on function public.guardar_ficha_pago(uuid,uuid,uuid,bigint,jsonb,uuid,bigint) from public,anon,authenticated;
grant execute on function public.guardar_ficha_pago(uuid,uuid,uuid,bigint,jsonb,uuid,bigint) to service_role;

-- «¿Quién lo pagó?» (§6.5, guía 4.0 §2.6): registra el pago y cierra la tarea en un solo paso atómico.
-- El UUID del pago identifica el intento: repetirlo con los mismos datos devuelve lo ya guardado.
create function public.registrar_pago(p_familia uuid,p_cuenta uuid,p_pago uuid,p_tarea uuid,p_revision bigint,p_monto integer,p_pagado_por uuid)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare autor uuid; t public.tareas%rowtype; pg public.pagos%rowtype; ficha uuid; ambito uuid;
begin
  if p_familia is null or p_cuenta is null or p_pago is null or p_tarea is null or p_revision is null
     or p_monto is null or p_monto not between 1 and 999999999 or p_pagado_por is null then raise exception 'DATOS_INVALIDOS'; end if;
  select id into autor from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
  if autor is null then raise exception 'FUERA_DE_FAMILIA'; end if;
  select * into t from public.tareas where familia_id=p_familia and id=p_tarea for update;
  if not found then raise exception 'TAREA_NO_ENCONTRADA'; end if;
  -- Después de bloquear la tarea: un reintento ya guardado devuelve el resultado, aunque la revisión haya avanzado.
  select * into pg from public.pagos where familia_id=p_familia and id=p_pago;
  if found then
    if pg.tarea_id=p_tarea and pg.monto=p_monto and pg.pagado_por=p_pagado_por then
      return jsonb_build_object('id',t.id,'familia_id',t.familia_id,'titulo',t.titulo,'estado',t.estado,
        'plazo_fecha',t.plazo_fecha,'plazo_hora',t.plazo_hora,'por_revisar',t.por_revisar,'persona_a_cargo_id',t.persona_a_cargo_id,
        'ambito_id',t.ambito_id,'ejecutor_id',t.ejecutor_id,'cerrada_por',t.cerrada_por,'cerrada_en',t.cerrada_en,'revision',t.revision,'pago',to_jsonb(pg));
    end if;
    raise exception 'ID_EN_USO';
  end if;
  if t.revision<>p_revision then raise exception 'CONFLICTO_REVISION'; end if;
  if t.por_revisar then raise exception 'TAREA_POR_REVISAR'; end if;
  if t.estado not in ('pendiente','pospuesta') then raise exception 'TAREA_CERRADA'; end if;
  select r.ficha_de_pago_id,r.ambito_id into ficha,ambito from public.responsabilidades r
    where r.familia_id=p_familia and r.id=t.responsabilidad_id;
  if ficha is null then raise exception 'SIN_FICHA'; end if;
  if not exists(select 1 from public.integrantes where familia_id=p_familia and id=p_pagado_por and estado='activo') then
    raise exception 'PAGADOR_INVALIDO'; end if;
  update public.tareas set estado='hecha',cerrada_por=autor,cerrada_en=now(),revision=revision+1
    where familia_id=p_familia and id=t.id returning * into t;
  insert into public.pagos(id,familia_id,tarea_id,ficha_de_pago_id,ambito_id,monto,fecha,metodo,marcado_por,pagado_por)
    values(p_pago,p_familia,t.id,ficha,coalesce(t.ambito_id,ambito),p_monto,(now() at time zone 'America/Santiago')::date,'manual',autor,p_pagado_por)
    returning * into pg;
  -- Actividad «Pablo pagó Cuota de curso»: nunca el monto (guía §11). Reemplaza la línea de tarea hecha.
  insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id,persona_a_cargo_id,ambito_id,en_actividad)
    values(p_familia,autor,'pago_registrado','pago',pg.id,t.persona_a_cargo_id,pg.ambito_id,true);
  perform public.programar_recordatorios(now(),p_familia);
  return jsonb_build_object('id',t.id,'familia_id',t.familia_id,'titulo',t.titulo,'estado',t.estado,
    'plazo_fecha',t.plazo_fecha,'plazo_hora',t.plazo_hora,'por_revisar',t.por_revisar,'persona_a_cargo_id',t.persona_a_cargo_id,
    'ambito_id',t.ambito_id,'ejecutor_id',t.ejecutor_id,'cerrada_por',t.cerrada_por,'cerrada_en',t.cerrada_en,'revision',t.revision,'pago',to_jsonb(pg));
end $$;
revoke all on function public.registrar_pago(uuid,uuid,uuid,uuid,bigint,integer,uuid) from public,anon,authenticated;
grant execute on function public.registrar_pago(uuid,uuid,uuid,uuid,bigint,integer,uuid) to service_role;

-- Vuelta atrás (solo con orden del auditor; antes, exportar las filas de pagos y fichas si las hay):
-- drop function public.registrar_pago(uuid,uuid,uuid,uuid,bigint,integer,uuid);
-- drop function public.guardar_ficha_pago(uuid,uuid,uuid,bigint,jsonb,uuid,bigint);
-- drop function public.vincular_ficha_pago(uuid,uuid,uuid,bigint,uuid);
-- alter table public.responsabilidades drop constraint responsabilidades_ficha_de_pago_fk;
-- drop index public.responsabilidades_ficha_idx; drop table public.pagos; drop table public.fichas_de_pago;
-- drop function public.rut_valido(text);
