-- Datos ficticios aislados; nunca ejecutar en el proyecto real.
begin;
set local role service_role;
do $$
declare
 a uuid; b uuid; ca uuid; cb uuid; ia uuid; ib uuid; h uuid; hb uuid;
 salud uuid; pagos uuid; hogar uuid; hogarb uuid; cap uuid:=gen_random_uuid(); tc uuid;
 t1 uuid; t2 uuid; t3 uuid; t4 uuid; t5 uuid; t6 uuid; t7 uuid; t8 uuid; r jsonb;
 ahora constant timestamptz:='2026-12-10 12:00-03';
begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()::text||'@example.invalid','QA A') returning id into ca;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()::text||'@example.invalid','QA B') returning id into cb;
 a:=(public.crear_familia(ca,'QA recordatorios A','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 b:=(public.crear_familia(cb,'QA recordatorios B','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 select id into ia from public.integrantes where familia_id=a and cuenta_id=ca;
 select id into ib from public.integrantes where familia_id=b and cuenta_id=cb;
 select id into h from public.personas_a_cargo where familia_id=a and tipo='hogar';
 select id into hb from public.personas_a_cargo where familia_id=b and tipo='hogar';
 select id into salud from public.ambitos where familia_id=a and nombre='Salud';
 select id into pagos from public.ambitos where familia_id=a and nombre='Pagos y finanzas';
 select id into hogar from public.ambitos where familia_id=a and nombre='Hogar';
 select id into hogarb from public.ambitos where familia_id=b and nombre='Hogar';

 -- §6.8: manual sin plazo en ámbito obligatorio se rechaza; con plazo o en otro ámbito, no.
 begin
  insert into public.tareas(familia_id,ambito_id,titulo,por_revisar) values(a,salud,'QA control sin plazo',false);
  raise exception 'QA_0013_SIN_PLAZO_ACEPTADO';
 exception when raise_exception then if sqlerrm<>'PLAZO_OBLIGATORIO' then raise;end if; end;
 insert into public.tareas(familia_id,ambito_id,titulo,por_revisar) values(a,hogar,'QA hogar sin plazo',false);
 -- Captura sin plazo pasada a un ámbito obligatorio: no se rechaza, queda por revisar.
 tc:=(public.guardar_captura(a,ca,cap,'QA captura','texto')->>'tarea_id')::uuid;
 update public.tareas set ambito_id=salud,por_revisar=false where id=tc;
 if not (select por_revisar from public.tareas where id=tc) then raise exception 'QA_0013_CAPTURA_NO_QUEDA_POR_REVISAR';end if;
 -- Quitar el plazo a mano en un ámbito obligatorio también se rechaza.
 insert into public.tareas(familia_id,ambito_id,titulo,plazo_fecha,por_revisar,ejecutor_id) values(a,pagos,'QA pago',date '2026-12-20',false,ia) returning id into t1;
 begin
  update public.tareas set plazo_fecha=null where id=t1; raise exception 'QA_0013_QUITAR_PLAZO_ACEPTADO';
 exception when raise_exception then if sqlerrm<>'PLAZO_OBLIGATORIO' then raise;end if; end;

 insert into public.tareas(familia_id,ambito_id,titulo,plazo_fecha,por_revisar,ejecutor_id) values(a,salud,'QA salud hoy',date '2026-12-10',false,ia) returning id into t2;
 insert into public.tareas(familia_id,ambito_id,titulo,plazo_fecha,plazo_hora,por_revisar,ejecutor_id) values(a,hogar,'QA con hora',date '2026-12-11',time '18:30',false,ia) returning id into t3;
 insert into public.tareas(familia_id,ambito_id,titulo,plazo_fecha,por_revisar,ejecutor_id) values(a,hogar,'QA lejana',date '2026-12-30',false,ia) returning id into t4;
 insert into public.tareas(familia_id,ambito_id,titulo,plazo_fecha,por_revisar) values(a,hogar,'QA sin ejecutor',date '2026-12-12',false) returning id into t5;
 insert into public.tareas(familia_id,ambito_id,titulo,plazo_fecha,por_revisar,ejecutor_id) values(a,pagos,'QA pago mañana',date '2026-12-11',false,ia) returning id into t6;
 insert into public.tareas(familia_id,ambito_id,titulo,plazo_fecha,por_revisar,ejecutor_id,estado) values(a,hogar,'QA hecha',date '2026-12-12',false,ia,'hecha') returning id into t7;
 insert into public.tareas(familia_id,ambito_id,titulo,plazo_fecha,por_revisar,ejecutor_id) values(b,hogarb,'QA otra familia',date '2026-12-12',false,ib) returning id into t8;

 r:=public.programar_recordatorios(ahora,a);
 -- t1: 17 y 20-dic 09:00; t3: 11-dic 17:30; t6: solo el día (3 días antes ya pasó). t2 ya pasó; t4 fuera de ventana; t5 sin ejecutor; t7 hecha.
 if (r->>'creados')::int<>4 or (r->>'cancelados')::int<>0 then raise exception 'QA_0013_PRIMERA %',r;end if;
 if (select array_agg(regla||'@'||to_char(enviar_en at time zone 'UTC','MM-DD HH24:MI') order by enviar_en) from public.recordatorios where familia_id=a)
   <>array['pagos_dia@12-11 12:00','hora_antes@12-11 20:30','pagos_3_dias@12-17 12:00','pagos_dia@12-20 12:00'] then raise exception 'QA_0013_INSTANTES';end if;
 if exists(select 1 from public.recordatorios where familia_id=a and (destinatario_id<>ia or estado<>'pendiente')) then raise exception 'QA_0013_VALORES';end if;
 if exists(select 1 from public.recordatorios where familia_id=b) then raise exception 'QA_0013_OTRA_FAMILIA';end if;

 r:=public.programar_recordatorios(ahora,a);
 if (r->>'creados')::int<>0 or (r->>'cancelados')::int<>0 then raise exception 'QA_0013_REEJECUCION %',r;end if;

 -- Reprogramar la tarea: cancela el aviso viejo y crea el nuevo.
 update public.tareas set plazo_fecha=date '2026-12-13' where id=t3;
 r:=public.programar_recordatorios(ahora,a);
 if (r->>'creados')::int<>1 or (r->>'cancelados')::int<>1 then raise exception 'QA_0013_REPROGRAMAR %',r;end if;
 if not exists(select 1 from public.recordatorios where tarea_id=t3 and estado='cancelado' and cancelado_en=ahora) then raise exception 'QA_0013_CANCELADO';end if;
 -- Tarea hecha: se cancelan sus avisos; reabierta: se vuelven a programar aunque existan cancelados.
 update public.tareas set estado='hecha' where id=t1;
 r:=public.programar_recordatorios(ahora,a);
 if (r->>'cancelados')::int<>2 then raise exception 'QA_0013_HECHA %',r;end if;
 update public.tareas set estado='pendiente' where id=t1;
 r:=public.programar_recordatorios(ahora,a);
 if (r->>'creados')::int<>2 then raise exception 'QA_0013_REABIERTA %',r;end if;

 -- Todas las familias: B recibe el suyo.
 r:=public.programar_recordatorios(ahora,null);
 if (r->>'creados')::int<>1 or not exists(select 1 from public.recordatorios where tarea_id=t8 and destinatario_id=ib) then raise exception 'QA_0013_TODAS %',r;end if;

 -- Un aviso no puede apuntar a la tarea o al integrante de otra familia.
 begin
  insert into public.recordatorios(familia_id,tarea_id,destinatario_id,regla,enviar_en) values(a,t8,ia,'dia_plazo',now());
  raise exception 'QA_0013_CRUCE_ACEPTADO';
 exception when foreign_key_violation then null; end;
 begin
  perform public.programar_recordatorios(null,a); raise exception 'QA_0013_SIN_VALIDAR';
 exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if; end;
 raise notice 'QA 0013: plazo obligatorio, captura por revisar, reglas e instantes, ventana, aislamiento, reejecución, reprogramación y cancelación aprobados';
end $$;
rollback;
