-- Datos ficticios aislados; nunca ejecutar en el proyecto real.
begin;
set local role service_role;
do $$
declare
 a uuid; b uuid; ca uuid; cb uuid; cc uuid; ia uuid; ib uuid; ic uuid; salud uuid; hogar uuid; hogarb uuid;
 t1 uuid; t2 uuid; t3 uuid; t4 uuid; tb uuid; tp uuid; r jsonb; hoy date; n int;
begin
 hoy:=(now() at time zone 'America/Santiago')::date;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()::text||'@example.invalid','QA A') returning id into ca;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()::text||'@example.invalid','QA B') returning id into cb;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()::text||'@example.invalid','QA C') returning id into cc;
 a:=(public.crear_familia(ca,'QA cambiar A','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 b:=(public.crear_familia(cb,'QA cambiar B','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 select id into ia from public.integrantes where familia_id=a and cuenta_id=ca;
 select id into ib from public.integrantes where familia_id=b and cuenta_id=cb;
 select id into salud from public.ambitos where familia_id=a and nombre='Salud';
 select id into hogar from public.ambitos where familia_id=a and nombre='Hogar';
 select id into hogarb from public.ambitos where familia_id=b and nombre='Hogar';
 insert into public.tareas(familia_id,ambito_id,titulo,plazo_fecha,por_revisar,ejecutor_id) values(a,hogar,'QA basura',hoy+1,false,ia) returning id into t1;
 insert into public.tareas(familia_id,ambito_id,titulo,plazo_fecha,plazo_hora,por_revisar,ejecutor_id) values(a,salud,'QA control',hoy+2,time '10:00',false,ia) returning id into t2;
 insert into public.tareas(familia_id,ambito_id,titulo,plazo_fecha,por_revisar,ejecutor_id) values(a,hogar,'QA descartar',hoy+3,false,ia) returning id into t3;
 insert into public.tareas(familia_id,ambito_id,titulo,plazo_fecha,por_revisar) values(a,hogar,'QA por revisar',hoy,true) returning id into tp;
 insert into public.tareas(familia_id,ambito_id,titulo,plazo_fecha,por_revisar,ejecutor_id) values(b,hogarb,'QA otra familia',hoy+1,false,ib) returning id into tb;

 -- Hecho: guarda quién y cuándo, sube la revisión, deja actividad visible y cancela sus recordatorios.
 perform public.programar_recordatorios(now(),a);
 if not exists(select 1 from public.recordatorios where tarea_id=t1 and estado='pendiente') then raise exception 'QA_0015_SIN_RECORDATORIO_INICIAL';end if;
 r:=public.cambiar_tarea(a,ca,t1,0,'hecha');
 if r->>'estado'<>'hecha' or (r->>'revision')::int<>1 or (r->>'cerrada_por')::uuid<>ia or r->>'cerrada_en' is null then raise exception 'QA_0015_HECHA %',r;end if;
 if not exists(select 1 from public.actividad where objeto_id=t1 and tipo='tarea_hecha' and actor_id=ia and en_actividad) then raise exception 'QA_0015_ACTIVIDAD_HECHA';end if;
 if exists(select 1 from public.recordatorios where tarea_id=t1 and estado='pendiente') then raise exception 'QA_0015_RECORDATORIO_NO_CANCELADO';end if;
 -- Revisión vieja: no pisa el cambio de otra persona.
 begin perform public.cambiar_tarea(a,ca,t1,0,'descartar'); raise exception 'QA_0015_REVISION_VIEJA';
 exception when raise_exception then if sqlerrm<>'CONFLICTO_REVISION' then raise;end if; end;
 -- Una tarea hecha no se vuelve a marcar ni se pospone.
 begin perform public.cambiar_tarea(a,ca,t1,1,'posponer',hoy+5); raise exception 'QA_0015_CERRADA_ACEPTADA';
 exception when raise_exception then if sqlerrm<>'TAREA_CERRADA' then raise;end if; end;
 -- Deshacer el Hecho: vuelve a pendiente con su plazo, limpia el cierre, oculta la actividad y reprograma.
 r:=public.cambiar_tarea(a,ca,t1,1,'restaurar',hoy+1,null,null,'pendiente');
 if r->>'estado'<>'pendiente' or (r->>'revision')::int<>2 or r->>'cerrada_por' is not null or r->>'cerrada_en' is not null
  or (r->>'plazo_fecha')::date<>hoy+1 then raise exception 'QA_0015_RESTAURAR %',r;end if;
 if exists(select 1 from public.actividad where objeto_id=t1 and tipo='tarea_hecha' and en_actividad) then raise exception 'QA_0015_ACTIVIDAD_NO_OCULTA';end if;
 if not exists(select 1 from public.recordatorios where tarea_id=t1 and estado='pendiente') then raise exception 'QA_0015_RECORDATORIO_NO_REPROGRAMADO';end if;

 -- Posponer a mañana con su hora; deshacer devuelve el plazo anterior.
 r:=public.cambiar_tarea(a,ca,t2,0,'posponer',hoy+3,time '10:00');
 if r->>'estado'<>'pospuesta' or (r->>'plazo_fecha')::date<>hoy+3 or r->>'plazo_hora'<>'10:00:00' then raise exception 'QA_0015_POSPONER %',r;end if;
 r:=public.cambiar_tarea(a,ca,t2,1,'cambiar_plazo',hoy+6,null);
 if r->>'estado'<>'pospuesta' or (r->>'plazo_fecha')::date<>hoy+6 or r->>'plazo_hora' is not null then raise exception 'QA_0015_PLAZO %',r;end if;
 r:=public.cambiar_tarea(a,ca,t2,2,'restaurar',hoy+2,time '10:00',null,'pendiente');
 if r->>'estado'<>'pendiente' or (r->>'plazo_fecha')::date<>hoy+2 then raise exception 'QA_0015_RESTAURAR_POSPUESTA %',r;end if;
 -- §6.8: en Salud no se puede quitar el plazo; el error sale con su código y no cambia nada.
 begin perform public.cambiar_tarea(a,ca,t2,3,'cambiar_plazo',null,null); raise exception 'QA_0015_SIN_PLAZO_ACEPTADO';
 exception when raise_exception then if sqlerrm<>'PLAZO_OBLIGATORIO' then raise;end if; end;
 if (select revision from public.tareas where id=t2)<>3 then raise exception 'QA_0015_EFECTO_PARCIAL';end if;
 -- Posponer sin fecha o con hora sin fecha: datos inválidos.
 begin perform public.cambiar_tarea(a,ca,t2,3,'posponer'); raise exception 'QA_0015_POSPONER_SIN_FECHA';
 exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if; end;
 begin perform public.cambiar_tarea(a,ca,t2,3,'cambiar_plazo',null,time '09:00'); raise exception 'QA_0015_HORA_SIN_FECHA';
 exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if; end;

 -- Editar: recorta espacios; vacío o más de 200 caracteres se rechaza.
 r:=public.cambiar_tarea(a,ca,t3,0,'editar',null,null,'  QA sacar la basura  ');
 if r->>'titulo'<>'QA sacar la basura' or (r->>'plazo_fecha')::date<>hoy+3 then raise exception 'QA_0015_EDITAR %',r;end if;
 begin perform public.cambiar_tarea(a,ca,t3,1,'editar',null,null,'   '); raise exception 'QA_0015_TITULO_VACIO';
 exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if; end;
 begin perform public.cambiar_tarea(a,ca,t3,1,'editar',null,null,repeat('x',201)); raise exception 'QA_0015_TITULO_LARGO';
 exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if; end;
 -- Descartar no borra; deshacer la devuelve.
 r:=public.cambiar_tarea(a,ca,t3,1,'descartar');
 if r->>'estado'<>'descartada' or not exists(select 1 from public.tareas where id=t3) then raise exception 'QA_0015_DESCARTAR %',r;end if;
 r:=public.cambiar_tarea(a,ca,t3,2,'restaurar',hoy+3,null,null,'pendiente');
 if r->>'estado'<>'pendiente' then raise exception 'QA_0015_RESTAURAR_DESCARTADA %',r;end if;
 begin perform public.cambiar_tarea(a,ca,t3,3,'restaurar',hoy+3,null,null,'hecha'); raise exception 'QA_0015_RESTAURAR_HECHA';
 exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if; end;

 -- Por revisar se corrige en su tarjeta de captura, no desde Hoy.
 begin perform public.cambiar_tarea(a,ca,tp,0,'hecha'); raise exception 'QA_0015_POR_REVISAR_ACEPTADA';
 exception when raise_exception then if sqlerrm<>'TAREA_POR_REVISAR' then raise;end if; end;
 -- Aislamiento: la cuenta de B no toca A, y A no encuentra la tarea de B con su familia.
 begin perform public.cambiar_tarea(a,cb,t1,2,'hecha'); raise exception 'QA_0015_FUERA_ACEPTADA';
 exception when raise_exception then if sqlerrm<>'FUERA_DE_FAMILIA' then raise;end if; end;
 begin perform public.cambiar_tarea(a,ca,tb,0,'hecha'); raise exception 'QA_0015_CRUCE_ACEPTADO';
 exception when raise_exception then if sqlerrm<>'TAREA_NO_ENCONTRADA' then raise;end if; end;
 begin perform public.cambiar_tarea(a,cc,t1,2,'hecha'); raise exception 'QA_0015_SIN_INTEGRANTE';
 exception when raise_exception then if sqlerrm<>'FUERA_DE_FAMILIA' then raise;end if; end;
 if (select estado from public.tareas where id=tb)<>'pendiente' then raise exception 'QA_0015_OTRA_FAMILIA_CAMBIADA';end if;
 begin perform public.cambiar_tarea(a,ca,t1,2,'borrar'); raise exception 'QA_0015_ACCION_ACEPTADA';
 exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if; end;

 -- Cada cambio deja una línea; solo el Hecho aparece en Actividad.
 select count(*) into n from public.actividad where familia_id=a and objeto_tipo='tarea';
 if n<>8 then raise exception 'QA_0015_ACTIVIDAD_CUENTA %',n;end if;
 if exists(select 1 from public.actividad where familia_id=a and objeto_tipo='tarea' and en_actividad) then raise exception 'QA_0015_ACTIVIDAD_VISIBLE';end if;
 if exists(select 1 from public.actividad where familia_id=b) then raise exception 'QA_0015_ACTIVIDAD_B';end if;
 raise notice 'QA 0015: hecho, posponer, plazo, editar, descartar, deshacer, revisión, plazo obligatorio, por revisar, aislamiento, actividad y recordatorios aprobados';
end $$;
rollback;
