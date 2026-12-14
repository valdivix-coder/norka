-- 3.11. SOLO PostgreSQL aislado. Nunca ejecutar en Supabase real.
-- Reloj civil explícito para generación/recordatorios. Los sellos now() de auditoría
-- permanecen reales: no se reemplazan funciones de PostgreSQL ni del producto.
-- La semana simulada empieza el lunes siguiente al día real (Santiago), siempre en el futuro como al escribirla:
-- con fechas fijas, la prueba fallaba cuando el reloj real entraba en esa semana (14-dic-2026).
begin;
set local role service_role;
do $$
declare f uuid;g uuid;ca uuid;cb uuid;cc uuid;cg uuid;a uuid;b uuid;c uuid;
 hogar uuid;sol uuid;ah uuid;ap uuid;rd uuid;rp uuid;tp uuid;tz uuid;tt uuid;td uuid;
 ficha uuid:=gen_random_uuid();pago uuid:=gen_random_uuid();propuesta uuid:=gen_random_uuid();
 d date;instante timestamptz;r jsonb;antes int;total int;hechas int;esperadas int;
 lunes date:=(now() at time zone 'America/Santiago')::date+(8-extract(isodow from (now() at time zone 'America/Santiago')::date))::int;
begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA Mar') returning id into ca;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA Luz') returning id into cb;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA Alex') returning id into cc;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA Ajena') returning id into cg;
 f:=(public.crear_familia(ca,'QA semana','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 g:=(public.crear_familia(cg,'QA aislada','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 select id into a from public.integrantes where familia_id=f and cuenta_id=ca;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,cuota_objetivo,color,icono)
 values(f,cb,'otro','integrante','apoyo',null,'persona-2','inicial') returning id into b;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,cuota_objetivo,color,icono)
 values(f,cc,'otro','integrante','apoyo',null,'persona-3','inicial') returning id into c;
 select id into hogar from public.personas_a_cargo where familia_id=f and tipo='hogar';
 insert into public.personas_a_cargo(familia_id,tipo,nombre,color,icono)
 values(f,'hija_hijo','QA Sol','persona-2','inicial') returning id into sol;
 select id into ah from public.ambitos where familia_id=f and nombre='Hogar';
 select id into ap from public.ambitos where familia_id=f and nombre='Pagos y finanzas';
 if (select count(*) from public.integrantes where familia_id=f)<>3 or (select count(*) from public.personas_a_cargo where familia_id=f)<>2 then raise exception 'SEMANA_FAMILIA';end if;
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,titular_id,recurrencia,creado_en)
 values(f,sol,ah,'QA preparar mochila',a,'{"tipo":"diaria","cada":1,"dias":[],"dia_mes":null}',(lunes+time '06:00') at time zone 'America/Santiago') returning id into rd;
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,titular_id)
 values(f,hogar,ap,'QA cuota',a) returning id into rp;
 perform public.guardar_ficha_pago(f,ca,ficha,-1,'{"nombre":"QA cuota","monto_habitual":45000}'::jsonb);
 perform public.vincular_ficha_pago(f,ca,rp,0,ficha);
 insert into public.tareas(familia_id,responsabilidad_id,persona_a_cargo_id,ambito_id,titulo,plazo_fecha,ejecutor_id,por_revisar)
 values(f,rp,hogar,ap,'QA pagar cuota',lunes+1,a,false) returning id into tp;
 insert into public.tareas(familia_id,persona_a_cargo_id,ambito_id,titulo,plazo_fecha,ejecutor_id,por_revisar)
 values(f,hogar,ah,'QA posponer',lunes,a,false) returning id into tz;
 insert into public.tareas(familia_id,persona_a_cargo_id,ambito_id,titulo,plazo_fecha,ejecutor_id,por_revisar)
 values(f,sol,ah,'QA proponer',lunes+6,a,false) returning id into tt;
 for n in 0..6 loop
  d:=lunes+n;instante:=(d+time '06:00') at time zone 'America/Santiago';
  if ((d+time '02:59:59') at time zone 'UTC' at time zone 'America/Santiago')::date<>d-1
    or ((d+time '03:00:00') at time zone 'UTC' at time zone 'America/Santiago')::date<>d then raise exception 'SEMANA_MEDIANOCHE';end if;
  perform public.generar_tareas_recurrentes(d,f);
  r:=public.generar_tareas_recurrentes(d,f);if (r->>'creadas')::int<>0 then raise exception 'SEMANA_RECURRENCIA_DUPLICADA';end if;
  perform public.programar_recordatorios(instante,f);
  r:=public.programar_recordatorios(instante,f);if (r->>'creados')::int<>0 then raise exception 'SEMANA_AVISO_DUPLICADO';end if;
  if not exists(select 1 from public.recordatorios where familia_id=f) then raise exception 'SEMANA_SIN_RECORDATORIOS';end if;
  td:=gen_random_uuid();
  perform public.editar_familia(f,ca,'tarea',td,-1,jsonb_build_object('titulo','QA creada '||d,'persona_a_cargo_id',hogar,'ambito_id',ah,'ejecutor_id',a,'plazo_fecha',d));
  perform public.cambiar_tarea(f,ca,td,0,'hecha');
  select id into td from public.tareas where responsabilidad_id=rd and ocurrencia=d;
  perform public.cambiar_tarea(f,case when n%3=0 then ca when n%3=1 then cb else cc end,td,0,'hecha');
  if n=0 then perform public.cambiar_tarea(f,ca,tz,0,'posponer',lunes+2);end if;
  if n=1 then
   r:=public.registrar_pago(f,ca,pago,tp,0,45000,b);
   if public.registrar_pago(f,ca,pago,tp,0,45000,b)<>r then raise exception 'SEMANA_REINTENTO_PAGO';end if;
  end if;
  if n=2 then perform public.cambiar_tarea(f,cc,tz,1,'hecha');end if;
  if n=3 then
   r:=public.proponer_objeto(f,ca,'tarea',tt,0,b,propuesta);
   if public.proponer_objeto(f,ca,'tarea',tt,0,b,propuesta)<>r then raise exception 'SEMANA_REINTENTO_PROPUESTA';end if;
   if (select ejecutor_id from public.tareas where id=tt)<>a then raise exception 'SEMANA_ASIGNACION_SIN_ACEPTAR';end if;
  end if;
  if exists(select 1 from public.tareas where familia_id=f and estado='hecha' and id in(select tarea_id from public.recordatorios where estado='pendiente')) then raise exception 'SEMANA_AVISO_HECHA';end if;
  if exists(select 1 from public.tareas where familia_id=f and ocurrencia is not null group by responsabilidad_id,ocurrencia having count(*)>1) then raise exception 'SEMANA_DUPLICADOS';end if;
  select count(*),count(*) filter(where estado='hecha') into total,hechas from public.tareas
   where familia_id=f and not por_revisar and estado<>'descartada' and plazo_fecha between lunes and lunes+6;
  esperadas:=2*(n+1)+case when n>=1 then 1 else 0 end+case when n>=2 then 1 else 0 end;
  if total<>11+n or hechas<>esperadas then raise exception 'SEMANA_CUADRATURA dia % total % hechas %',n,total,hechas;end if;
  if exists(select 1 from public.tareas where familia_id=g) or exists(select 1 from public.actividad where familia_id=g) or exists(select 1 from public.recordatorios where familia_id=g) then raise exception 'SEMANA_FUGA';end if;
  raise notice 'SEMANA_DIA % total=% hechas=%',d,total,hechas;
 end loop;
 if (select count(*) from public.pagos where familia_id=f)<>1 or (select sum(monto) from public.pagos where familia_id=f)<>45000 then raise exception 'SEMANA_PAGOS';end if;
 if (select count(*) from public.propuestas where familia_id=f and estado='enviada')<>1 then raise exception 'SEMANA_PROPUESTAS';end if;
 begin perform public.cambiar_tarea(f,cg,tt,0,'hecha');raise exception 'SEMANA_AISLAMIENTO';exception when raise_exception then if sqlerrm<>'FUERA_DE_FAMILIA' then raise;end if;end;
 raise notice 'SEMANA_APROBADA 7 dias; 3 integrantes; 2 personas; 16/17; pago 45000; propuesta sin reasignacion; recordatorios; aislamiento';
end $$;
rollback;
