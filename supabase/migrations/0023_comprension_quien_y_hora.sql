-- V8.1: comprensión local que distingue a quién beneficia (persona a cargo) de quién lo hace.
-- 1) «yo llevo», «tengo que», «debo»: la tarea queda a nombre de quien capturó (ejecutor) o, si se repite, como titular.
--    Solo el autor: a otra persona adulta nunca se le asigna; se le propone (0016), igual que «Lo hago yo» (0015) y editar_familia (0017).
-- 2) La responsabilidad guarda la hora dicha («todos los martes a las cinco») y sus tareas nacen con esa hora.
-- 3) Editar o deshacer lo entendido sigue disponible para el autor aunque la tarea quede a su nombre.
-- Aditiva: una columna opcional y cuatro funciones reemplazadas con la misma firma y las mismas reglas de 0017 y 0021.
alter table public.responsabilidades add column hora time without time zone;

create or replace function public.aplicar_comprension_local(p_familia uuid,p_cuenta uuid,p_captura uuid,p_plan jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare autor uuid; c public.capturas%rowtype; j public.trabajos_ia%rowtype; hay_trabajo boolean;
  original public.tareas%rowtype; e jsonb; persona uuid; ambito uuid; destinatario uuid;
  t uuid; resp uuid; prop uuid; clase text; titulo text; revisar boolean; rec jsonb; ejecutor uuid; hora text;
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
    ejecutor:=(e->>'ejecutor_id')::uuid; hora:=e->>'plazo_hora';
    revisar:=(e->>'por_revisar')::boolean;
    rec:=nullif(e->'recurrencia','null'::jsonb);
    if clase is null or clase not in ('tarea','responsabilidad','propuesta') or titulo is null or btrim(titulo)=''
      or char_length(titulo)>200 or revisar is null
      -- 8.1: solo quien capturó puede quedar como quien lo hace («yo llevo», «tengo que»); a otra persona se le propone.
      or (ejecutor is not null and (ejecutor<>autor or clase='propuesta'))
      or (hora is not null and hora !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$')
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
      insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,titular_id,recurrencia,hora,estado,captura_id,por_revisar)
        values(p_familia,persona,ambito,titulo,ejecutor,rec,hora::time,case when clase='propuesta' then 'pausada' else 'activa' end,c.id,revisar)
        returning id into resp;
    else
      insert into public.tareas(familia_id,persona_a_cargo_id,ambito_id,titulo,ejecutor_id,plazo_fecha,plazo_hora,por_revisar,captura_id)
        values(p_familia,persona,ambito,titulo,ejecutor,(e->>'plazo_fecha')::date,hora::time,revisar,c.id)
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

create or replace function public.ajustar_resultado(p_familia uuid,p_cuenta uuid,p_tipo text,p_id uuid,p_revision bigint,p_datos jsonb,p_palabras text[])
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
    -- 8.1: quien ya hacía la tarea pasa a ser titular de la responsabilidad; nadie nuevo queda asignado.
    insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,titular_id,recurrencia,estado,captura_id,por_revisar)
      values(p_familia,persona,ambito,previo->>'titulo',(previo->>'ejecutor_id')::uuid,rec,'activa',(previo->>'captura_id')::uuid,false) returning * into r;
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

create or replace function public.generar_tareas_recurrentes(p_hoy date,p_familia uuid default null)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare creadas integer;
begin
 if p_hoy is null then raise exception 'DATOS_INVALIDOS'; end if;
 with candidatas as (
  select r.familia_id,r.id,r.persona_a_cargo_id,r.ambito_id,r.titulo,r.titular_id,r.minutos_estimados,r.hora,d::date as fecha
  from public.responsabilidades r
  cross join generate_series(p_hoy,p_hoy+13,interval '1 day') d
  where r.estado='activa' and r.recurrencia is not null
   and exists(select 1 from public.personas_a_cargo p where p.familia_id=r.familia_id and p.id=r.persona_a_cargo_id and p.archivada_en is null)
   and exists(select 1 from public.ambitos a where a.familia_id=r.familia_id and a.id=r.ambito_id and not a.archivada)
   and (p_familia is null or r.familia_id=p_familia)
   and public.es_ocurrencia(r.recurrencia,(r.creado_en at time zone 'America/Santiago')::date,d::date)
 ), insertadas as (
  insert into public.tareas(familia_id,responsabilidad_id,persona_a_cargo_id,ambito_id,titulo,plazo_fecha,plazo_hora,
   ejecutor_id,minutos_estimados,por_revisar,ocurrencia)
  select familia_id,id,persona_a_cargo_id,ambito_id,titulo,fecha,hora,titular_id,minutos_estimados,false,fecha from candidatas
  on conflict (familia_id,responsabilidad_id,ocurrencia) where ocurrencia is not null do nothing
  returning 1
 ) select count(*) into creadas from insertadas;
 return jsonb_build_object('hoy',p_hoy,'hasta',p_hoy+13,'creadas',creadas);
end $$;

-- Editar o deshacer lo entendido (0008) sigue permitido cuando quien lo hace es el mismo autor; si otra persona ya lo tomó, no.
create or replace function public.gestionar_resultados_interpretados(p_familia uuid,p_cuenta uuid,p_captura uuid,p_cambios jsonb,p_deshacer boolean)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare autor uuid; c public.capturas%rowtype; e jsonb; n integer; esperado integer;
  objeto uuid; clase text; rev bigint; nuevo_titulo text; rev_prop bigint;
  t public.tareas%rowtype; resp public.responsabilidades%rowtype; prop public.propuestas%rowtype;
  salida jsonb:='[]'::jsonb; ids uuid[]:='{}'::uuid[];
begin
  select id into autor from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo' for share;
  if autor is null then raise exception 'FUERA_DE_FAMILIA';end if;
  select * into c from public.capturas where familia_id=p_familia and id=p_captura and autor_id=autor and estado='interpretada' for update;
  if not found then raise exception 'CAPTURA_NO_EDITABLE';end if;
  if p_deshacer is null or jsonb_typeof(p_cambios) is distinct from 'array' then raise exception 'CAMBIOS_INVALIDOS';end if;
  n:=jsonb_array_length(p_cambios);
  if n not between 1 and 50 then raise exception 'CAMBIOS_INVALIDOS';end if;
  -- Lock stable set before checking revisions. The original fallback is already discarded.
  perform 1 from public.tareas where familia_id=p_familia and captura_id=p_captura order by id for update;
  perform 1 from public.responsabilidades where familia_id=p_familia and captura_id=p_captura order by id for update;
  if p_deshacer then
    select (select count(*) from public.tareas where familia_id=p_familia and captura_id=p_captura and estado<>'descartada')
      +(select count(*) from public.responsabilidades where familia_id=p_familia and captura_id=p_captura and estado<>'archivada') into esperado;
    if n<>esperado then raise exception 'CONFLICTO_REVISION';end if;
  end if;
  for e in select value from jsonb_array_elements(p_cambios) loop
    objeto:=(e->>'id')::uuid;clase:=e->>'tipo';rev:=(e->>'revision')::bigint;nuevo_titulo:=e->>'titulo';
    rev_prop:=(e->>'revision_propuesta')::bigint;
    if objeto is null or objeto=any(ids) or clase is null or clase not in ('tarea','responsabilidad') or rev is null or rev<0
      or (not p_deshacer and (nuevo_titulo is null or btrim(nuevo_titulo)='')) then raise exception 'CAMBIOS_INVALIDOS';end if;
    ids:=array_append(ids,objeto);
    if clase='tarea' then
      select * into t from public.tareas where familia_id=p_familia and captura_id=p_captura and id=objeto;
      if not found or t.revision<>rev or t.estado<>'pendiente' or t.ejecutor_id<>autor then raise exception 'CONFLICTO_REVISION';end if;
    else
      select * into resp from public.responsabilidades where familia_id=p_familia and captura_id=p_captura and id=objeto;
      if not found or resp.revision<>rev or resp.estado not in ('activa','pausada') or resp.titular_id<>autor then raise exception 'CONFLICTO_REVISION';end if;
      if p_deshacer and exists(select 1 from public.tareas where familia_id=p_familia and responsabilidad_id=objeto) then raise exception 'CONFLICTO_REVISION';end if;
    end if;
    select * into prop from public.propuestas where familia_id=p_familia and
      ((clase='tarea' and tarea_id=objeto) or (clase='responsabilidad' and responsabilidad_id=objeto)) for update;
    if found then
      if prop.de_id<>autor or prop.estado<>'enviada' or prop.respondida_en is not null or rev_prop is distinct from prop.revision then raise exception 'CONFLICTO_REVISION';end if;
      -- Retirar solo una propuesta aún no respondida. Se conserva el registro interno y el original.
      if p_deshacer then delete from public.propuestas where familia_id=p_familia and id=prop.id;end if;
    elsif rev_prop is not null then raise exception 'CONFLICTO_REVISION';
    end if;
    if clase='tarea' then
      update public.tareas set titulo=case when p_deshacer then t.titulo else nuevo_titulo end,
        estado=case when p_deshacer then 'descartada' else t.estado end,revision=rev+1 where familia_id=p_familia and id=objeto;
    else
      update public.responsabilidades set titulo=case when p_deshacer then resp.titulo else nuevo_titulo end,
        estado=case when p_deshacer then 'archivada' else resp.estado end,revision=rev+1 where familia_id=p_familia and id=objeto;
    end if;
    insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id,en_actividad)
      values(p_familia,autor,case when p_deshacer then 'captura_resultado_deshecho' else 'captura_resultado_editado' end,clase,objeto,false);
    salida:=salida||jsonb_build_array(jsonb_build_object('id',objeto,'tipo',clase,'revision',rev+1));
  end loop;
  update public.capturas set revision=revision+1 where familia_id=p_familia and id=p_captura;
  return salida;
end $$;

revoke all on function public.aplicar_comprension_local(uuid,uuid,uuid,jsonb),
 public.ajustar_resultado(uuid,uuid,text,uuid,bigint,jsonb,text[]),public.generar_tareas_recurrentes(date,uuid),
 public.gestionar_resultados_interpretados(uuid,uuid,uuid,jsonb,boolean)
 from public,anon,authenticated,service_role;
grant execute on function public.aplicar_comprension_local(uuid,uuid,uuid,jsonb),
 public.ajustar_resultado(uuid,uuid,text,uuid,bigint,jsonb,text[]),public.generar_tareas_recurrentes(date,uuid),
 public.gestionar_resultados_interpretados(uuid,uuid,uuid,jsonb,boolean)
 to service_role;
-- Vuelta atrás: el servidor deja de enviar ejecutor_id y hora de responsabilidad (motor 8.0-local) y todo sigue funcionando.
-- La columna hora queda en null y no afecta. Reversión DDL solo con otra migración aditiva; nunca borrar filas.
