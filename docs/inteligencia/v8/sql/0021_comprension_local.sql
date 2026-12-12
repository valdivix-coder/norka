-- V8 etapa 1: comprensión local (sin proveedor externo), ajuste en un toque y pistas de ámbito por familia.
-- Aditiva. No modifica funciones ni tablas existentes. No envía datos fuera de la base.
create table public.pistas_ambito(
 familia_id uuid not null references public.familias(id),
 palabra text not null check(palabra ~ '^[a-z0-9]{4,24}$'),
 ambito_id uuid not null,
 veces integer not null default 1 check(veces between 1 and 1000000),
 actualizado_en timestamptz not null default now(),
 primary key(familia_id,palabra,ambito_id),
 foreign key(familia_id,ambito_id) references public.ambitos(familia_id,id)
);
alter table public.pistas_ambito enable row level security;
revoke all on public.pistas_ambito from public,anon,authenticated,service_role;
grant select,insert,update,delete on public.pistas_ambito to service_role;

-- Aplica un plan calculado por el motor local del servidor. No exige consentimiento de IA porque nada sale de remo.
-- Mismas reglas relacionales que aplicar_interpretacion (0007). Acepta captura pendiente o fallida (respaldo tras IA).
create function public.aplicar_comprension_local(p_familia uuid,p_cuenta uuid,p_captura uuid,p_plan jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare autor uuid; c public.capturas%rowtype; j public.trabajos_ia%rowtype; hay_trabajo boolean;
  original public.tareas%rowtype; e jsonb; persona uuid; ambito uuid; destinatario uuid;
  t uuid; resp uuid; prop uuid; clase text; titulo text; revisar boolean; rec jsonb;
  objetos jsonb:='[]'::jsonb;
begin
  select id into autor from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
  if autor is null then raise exception 'FUERA_DE_FAMILIA'; end if;
  select * into c from public.capturas where familia_id=p_familia and id=p_captura and autor_id=autor for update;
  if not found then raise exception 'CAPTURA_NO_DISPONIBLE'; end if;
  if c.estado='interpretada' then return jsonb_build_object('estado','ya_aplicada'); end if;
  select * into j from public.trabajos_ia where familia_id=p_familia and captura_id=p_captura for update;
  hay_trabajo:=found;
  if hay_trabajo and j.estado='reservado' and j.reservado_hasta>now() then raise exception 'CAPTURA_EN_PROCESO'; end if;
  select t0.* into original from public.tareas t0 where t0.familia_id=p_familia and t0.captura_id=p_captura
    and t0.estado='pendiente' and t0.revision=0 and t0.titulo=c.texto_original for update;
  if not found then raise exception 'CAPTURA_MODIFICADA'; end if;
  if jsonb_typeof(p_plan) is distinct from 'array' or jsonb_array_length(p_plan) not between 1 and 50
    then raise exception 'PLAN_INVALIDO'; end if;
  for e in select value from jsonb_array_elements(p_plan) loop
    clase:=e->>'tipo'; titulo:=e->>'titulo';
    persona:=(e->>'persona_a_cargo_id')::uuid; ambito:=(e->>'ambito_id')::uuid;
    destinatario:=(e->>'dirigida_a_id')::uuid;
    revisar:=(e->>'por_revisar')::boolean;
    rec:=nullif(e->'recurrencia','null'::jsonb);
    if clase is null or clase not in ('tarea','responsabilidad','propuesta') or titulo is null or btrim(titulo)=''
      or char_length(titulo)>200 or revisar is null or e->>'ejecutor_id' is not null
      or (clase='propuesta') is distinct from (destinatario is not null)
      or destinatario=autor or (rec is not null and jsonb_typeof(rec)<>'object') then raise exception 'PLAN_INVALIDO'; end if;
    if persona is not null then
      perform 1 from public.personas_a_cargo where familia_id=p_familia and id=persona and archivada_en is null for share;
      if not found then raise exception 'PERSONA_INVALIDA'; end if;
    end if;
    if ambito is not null then
      perform 1 from public.ambitos where familia_id=p_familia and id=ambito and not archivada for share;
      if not found then raise exception 'AMBITO_INVALIDO'; end if;
    end if;
    if destinatario is not null then
      perform 1 from public.integrantes where familia_id=p_familia and id=destinatario and estado='activo' for share;
      if not found then raise exception 'DESTINATARIO_INVALIDO'; end if;
    end if;
    revisar:=revisar or persona is null or ambito is null;
    t:=null;resp:=null;prop:=null;
    if clase='responsabilidad' or (clase='propuesta' and rec is not null and persona is not null and ambito is not null) then
      if persona is null or ambito is null or rec is null then raise exception 'RESPONSABILIDAD_INVALIDA'; end if;
      insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,recurrencia,estado,captura_id,por_revisar)
        values(p_familia,persona,ambito,titulo,rec,case when clase='propuesta' then 'pausada' else 'activa' end,c.id,revisar)
        returning id into resp;
    else
      insert into public.tareas(familia_id,persona_a_cargo_id,ambito_id,titulo,plazo_fecha,plazo_hora,por_revisar,captura_id)
        values(p_familia,persona,ambito,titulo,(e->>'plazo_fecha')::date,(e->>'plazo_hora')::time,revisar,c.id)
        returning id into t;
    end if;
    if clase='propuesta' then
      insert into public.propuestas(familia_id,de_id,para_id,tipo,responsabilidad_id,tarea_id)
        values(p_familia,autor,destinatario,case when resp is null then 'tarea' else 'nueva_responsabilidad' end,resp,t)
        returning id into prop;
    end if;
    objetos:=objetos||jsonb_build_array(jsonb_build_object('tarea_id',t,'responsabilidad_id',resp,'propuesta_id',prop));
    insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id,persona_a_cargo_id,ambito_id,en_actividad)
      values(p_familia,autor,case when prop is not null then 'propuesta_enviada' when resp is not null then 'responsabilidad_agregada' else 'tarea_agregada' end,
      case when prop is not null then 'propuesta' when resp is not null then 'responsabilidad' else 'tarea' end,
      coalesce(prop,resp,t),persona,ambito,false);
  end loop;
  update public.tareas set estado='descartada',revision=revision+1 where id=original.id;
  update public.capturas set estado='interpretada',revision=revision+1 where id=c.id;
  if hay_trabajo and j.aplicado_en is null then
    update public.trabajos_ia set estado='fallido',reservado_hasta=null,revision=revision+1 where id=j.id;
  end if;
  perform public.programar_recordatorios(now(),p_familia);
  return jsonb_build_object('estado','aplicada','objetos',objetos);
end $$;

-- Ajuste en un toque desde la tarjeta «Entendí»: solo quien capturó, solo objetos nacidos de una captura.
-- No asigna personas responsables: eso sigue siendo una propuesta (0016) o «Lo hago yo» en Hoy (0015).
-- Una tarea con «recurrencia» y persona y ámbito completos se convierte en responsabilidad (un toque).
-- p_palabras: palabras ya normalizadas del título; se aprenden solo si la persona cambió el ámbito.
create function public.ajustar_resultado(p_familia uuid,p_cuenta uuid,p_tipo text,p_id uuid,p_revision bigint,p_datos jsonb,p_palabras text[])
returns jsonb language plpgsql security invoker set search_path='' as $$
declare autor uuid; previo jsonb; salida jsonb; permitidos text[]; persona uuid; ambito uuid; rec jsonb; nueva uuid;
  t public.tareas%rowtype; r public.responsabilidades%rowtype; w text; normal text; faltan jsonb:='[]'::jsonb; exige boolean;
begin
  select id into autor from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
  if autor is null then raise exception 'FUERA_DE_FAMILIA'; end if;
  if p_id is null or p_revision is null or p_revision<0 or jsonb_typeof(p_datos) is distinct from 'object' or p_datos='{}'::jsonb then raise exception 'DATOS_INVALIDOS'; end if;
  case p_tipo
  when 'tarea' then permitidos:=array['persona_a_cargo_id','ambito_id','plazo_fecha','plazo_hora','recurrencia'];
  when 'responsabilidad' then permitidos:=array['persona_a_cargo_id','ambito_id'];
  else raise exception 'DATOS_INVALIDOS'; end case;
  if exists(select 1 from jsonb_object_keys(p_datos) k where not(k=any(permitidos))) then raise exception 'DATOS_INVALIDOS'; end if;
  if (p_datos ? 'plazo_fecha' and p_datos->>'plazo_fecha' is not null and p_datos->>'plazo_fecha' !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$')
    or (p_datos ? 'plazo_hora' and p_datos->>'plazo_hora' is not null and p_datos->>'plazo_hora' !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$') then raise exception 'DATOS_INVALIDOS'; end if;
  if p_palabras is not null and (cardinality(p_palabras)>6 or exists(select 1 from unnest(p_palabras) x where x is null or x !~ '^[a-z0-9]{4,24}$')) then raise exception 'DATOS_INVALIDOS'; end if;
  perform 1 from public.familias where id=p_familia for update;
  if p_tipo='tarea' then select to_jsonb(x) into previo from public.tareas x where familia_id=p_familia and id=p_id and captura_id is not null for update;
  else select to_jsonb(x) into previo from public.responsabilidades x where familia_id=p_familia and id=p_id and captura_id is not null for update; end if;
  if previo is null then raise exception 'REGISTRO_AUSENTE'; end if;
  if not exists(select 1 from public.capturas where familia_id=p_familia and id=(previo->>'captura_id')::uuid and autor_id=autor) then raise exception 'SOLO_AUTOR'; end if;
  if (previo->>'revision')::bigint<>p_revision then raise exception 'CONFLICTO_REVISION'; end if;
  if (p_tipo='tarea' and previo->>'estado' not in ('pendiente','pospuesta')) or (p_tipo='responsabilidad' and previo->>'estado' not in ('activa','pausada')) then raise exception 'OBJETO_CERRADO'; end if;
  salida:=previo||p_datos;
  persona:=(salida->>'persona_a_cargo_id')::uuid; ambito:=(salida->>'ambito_id')::uuid;
  if (p_tipo='responsabilidad' or persona is not null) and (persona is null or not exists(select 1 from public.personas_a_cargo where familia_id=p_familia and id=persona and archivada_en is null)) then raise exception 'PERSONA_INVALIDA'; end if;
  if (p_tipo='responsabilidad' or ambito is not null) and (ambito is null or not exists(select 1 from public.ambitos where familia_id=p_familia and id=ambito and not archivada)) then raise exception 'AMBITO_INVALIDO'; end if;
  if p_tipo='tarea' and salida->>'plazo_hora' is not null and salida->>'plazo_fecha' is null then raise exception 'DATOS_INVALIDOS'; end if;
  rec:=nullif(p_datos->'recurrencia','null'::jsonb);
  if p_datos ? 'recurrencia' and (rec is null or persona is null or ambito is null or jsonb_typeof(rec)<>'object'
    or rec->>'tipo' is null or rec->>'tipo' not in ('diaria','semanal','mensual','anual','cada_n')
    or jsonb_typeof(rec->'cada')<>'number' or (rec->>'cada')::numeric<>trunc((rec->>'cada')::numeric) or (rec->>'cada')::numeric not between 1 and 365
    or jsonb_typeof(rec->'dias')<>'array'
    or exists(select 1 from jsonb_array_elements(rec->'dias') d where jsonb_typeof(d)<>'string' or d#>>'{}' not in ('lunes','martes','miércoles','jueves','viernes','sábado','domingo'))
    or exists(select 1 from jsonb_object_keys(rec) k where k not in ('tipo','cada','dias'))) then raise exception 'DATOS_INVALIDOS'; end if;
  if rec is not null then
    -- Conversión: la tarea capturada se descarta y nace la responsabilidad revisada, con la misma captura.
    update public.tareas set estado='descartada',revision=revision+1 where familia_id=p_familia and id=p_id;
    insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,recurrencia,estado,captura_id,por_revisar)
      values(p_familia,persona,ambito,previo->>'titulo',rec,'activa',(previo->>'captura_id')::uuid,false) returning * into r;
    perform public.programar_recordatorios(now(),p_familia);
    insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id,persona_a_cargo_id,ambito_id,en_actividad)
      values(p_familia,autor,'resultado_ajustado','responsabilidad',r.id,persona,ambito,false);
    return jsonb_build_object('id',r.id,'tipo','responsabilidad','revision',r.revision,'persona_a_cargo_id',r.persona_a_cargo_id,'ambito_id',r.ambito_id,
      'por_revisar',r.por_revisar,'faltan','[]'::jsonb,'reemplaza',p_id);
  end if;
  if p_tipo='tarea' then
    update public.tareas set persona_a_cargo_id=persona,ambito_id=ambito,plazo_fecha=(salida->>'plazo_fecha')::date,plazo_hora=(salida->>'plazo_hora')::time,
      por_revisar=(persona is null or ambito is null),revision=revision+1
      where familia_id=p_familia and id=p_id returning * into t;
    select coalesce(bool_or(exige_plazo),false) into exige from public.ambitos where familia_id=p_familia and id=ambito;
    if persona is null then faltan:=faltan||'["persona"]'::jsonb; end if;
    if ambito is null then faltan:=faltan||'["ambito"]'::jsonb; end if;
    if t.plazo_fecha is null and exige then faltan:=faltan||'["fecha"]'::jsonb; end if;
    perform public.programar_recordatorios(now(),p_familia);
    salida:=jsonb_build_object('id',t.id,'tipo','tarea','revision',t.revision,'persona_a_cargo_id',t.persona_a_cargo_id,'ambito_id',t.ambito_id,
      'plazo_fecha',t.plazo_fecha,'plazo_hora',to_char(t.plazo_hora,'HH24:MI'),'por_revisar',t.por_revisar,'faltan',faltan);
  else
    update public.responsabilidades set persona_a_cargo_id=persona,ambito_id=ambito,por_revisar=false,revision=revision+1
      where familia_id=p_familia and id=p_id returning * into r;
    salida:=jsonb_build_object('id',r.id,'tipo','responsabilidad','revision',r.revision,'persona_a_cargo_id',r.persona_a_cargo_id,'ambito_id',r.ambito_id,
      'por_revisar',r.por_revisar,'faltan',faltan);
  end if;
  -- Aprendizaje por familia: solo cuando la persona cambió el ámbito y la palabra está en el título.
  if p_palabras is not null and p_datos ? 'ambito_id' and ambito is not null and ambito is distinct from (previo->>'ambito_id')::uuid then
    normal:=translate(lower(previo->>'titulo'),'áàäâãéèëêíìïîóòöôõúùüûñç','aaaaaeeeeiiiiooooouuuunc');
    for w in select distinct x from unnest(p_palabras) x loop
      continue when normal !~ ('(^|[^a-z0-9])'||w||'([^a-z0-9]|$)');
      if exists(select 1 from public.pistas_ambito where familia_id=p_familia and palabra=w and ambito_id=ambito) then
        update public.pistas_ambito set veces=least(veces+1,1000000),actualizado_en=now() where familia_id=p_familia and palabra=w and ambito_id=ambito;
      elsif (select count(*) from public.pistas_ambito where familia_id=p_familia)<500 then
        insert into public.pistas_ambito(familia_id,palabra,ambito_id) values(p_familia,w,ambito);
      end if;
    end loop;
  end if;
  insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id,persona_a_cargo_id,ambito_id,en_actividad)
    values(p_familia,autor,'resultado_ajustado',p_tipo,p_id,persona,ambito,false);
  return salida;
end $$;

-- «Olvidar lo aprendido»: cualquier integrante activo borra las pistas de su familia. Devuelve cuántas borró.
create function public.olvidar_pistas(p_familia uuid,p_cuenta uuid)
returns integer language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
  perform 1 from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
  if not found then raise exception 'FUERA_DE_FAMILIA'; end if;
  delete from public.pistas_ambito where familia_id=p_familia;
  get diagnostics n=row_count;
  return n;
end $$;

revoke all on function public.aplicar_comprension_local(uuid,uuid,uuid,jsonb),
 public.ajustar_resultado(uuid,uuid,text,uuid,bigint,jsonb,text[]),public.olvidar_pistas(uuid,uuid)
 from public,anon,authenticated,service_role;
grant execute on function public.aplicar_comprension_local(uuid,uuid,uuid,jsonb),
 public.ajustar_resultado(uuid,uuid,text,uuid,bigint,jsonb,text[]),public.olvidar_pistas(uuid,uuid)
 to service_role;
-- Vuelta atrás: dejar de llamar las funciones desde el servidor (variable COMPRENSION_LOCAL distinta de "1").
-- Conservar filas creadas. Reversión DDL solo con otra migración aditiva; nunca borrar capturas ni resultados.
