-- Solo QA aislada; rollback integral, cuentas @example.invalid.
begin;set local role service_role;
do $$declare ca uuid;cb uuid;cc uuid;f uuid;g uuid;ia uuid;ib uuid;ic uuid;h uuid;hb uuid;hog uuid;persona uuid;pp uuid;t uuid:=gen_random_uuid();r uuid:=gen_random_uuid();p uuid:=gen_random_uuid();a uuid:=gen_random_uuid();p2 uuid:=gen_random_uuid();r2 uuid:=gen_random_uuid();s jsonb;antes bigint;begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA A') returning id into ca;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA B') returning id into cb;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA C') returning id into cc;
 f:=(public.crear_familia(ca,'QA edición','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 g:=(public.crear_familia(cc,'QA ajena','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 select id into ia from public.integrantes where familia_id=f and cuenta_id=ca;
 select id into ic from public.integrantes where familia_id=g and cuenta_id=cc;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,cuota_objetivo,color,icono) values(f,cb,'otro','integrante','apoyo',null,'persona-2','inicial') returning id into ib;
 select id into h from public.ambitos where familia_id=f and nombre='Hogar';
 select id into hb from public.ambitos where familia_id=g and nombre='Hogar';
 select id into hog from public.personas_a_cargo where familia_id=f and tipo='hogar';
 select id into persona from public.personas_a_cargo where familia_id=g and tipo='hogar';
 -- Nueva responsabilidad y reintento sin duplicar actividad.
 s:=public.editar_familia(f,ca,'responsabilidad',r,-1,jsonb_build_object('titulo','QA ordenar','persona_a_cargo_id',hog,'ambito_id',h,'titular_id',ia,'minutos_estimados',15));
 perform public.editar_familia(f,ca,'responsabilidad',r,-1,jsonb_build_object('titulo','QA ordenar','persona_a_cargo_id',hog,'ambito_id',h,'titular_id',ia,'minutos_estimados',15));
 if (select count(*) from public.actividad where objeto_id=r)<>1 then raise exception 'QA_0017_DUPLICADO';end if;
 -- Cualquier integrante edita, sin cambiar el titular. Revisión vieja no pisa datos.
 s:=public.editar_familia(f,cb,'responsabilidad',r,0,'{"titulo":"QA ordenar patio","minutos_estimados":30}');
 if s->>'titulo'<>'QA ordenar patio' or (s->>'revision')::int<>1 then raise exception 'QA_0017_EDITAR';end if;
 begin perform public.editar_familia(f,ca,'responsabilidad',r,0,'{"titulo":"QA viejo"}');raise exception 'QA_0017_REVISION';exception when raise_exception then if sqlerrm<>'CONFLICTO_REVISION' then raise;end if;end;
 begin perform public.editar_familia(f,ca,'responsabilidad',r,1,jsonb_build_object('titular_id',ib));raise exception 'QA_0017_ASIGNACION';exception when raise_exception then if sqlerrm<>'REQUIERE_PROPUESTA' then raise;end if;end;
 begin perform public.editar_familia(f,cb,'responsabilidad',r,1,'{"titular_id":null}');raise exception 'QA_0017_QUITAR_A_OTRA';exception when raise_exception then if sqlerrm<>'REQUIERE_PROPUESTA' then raise;end if;end;
 s:=public.editar_familia(f,ca,'responsabilidad',r,1,'{"titular_id":null,"estado":"pausada"}');
 s:=public.editar_familia(f,ca,'responsabilidad',r,2,'{"estado":"activa","recurrencia":{"tipo":"semanal","cada":1,"dias":[]}}');
 perform public.generar_tareas_recurrentes(current_date,f);
 if exists(select 1 from public.tareas where responsabilidad_id=r) then raise exception 'QA_0017_INCOMPLETA_GENERO';end if;
 -- Aislamiento de cuenta, persona y ámbito; campos extra no cruzan el RPC.
 begin perform public.editar_familia(f,cc,'responsabilidad',r,3,'{"titulo":"QA ajena"}');raise exception 'QA_0017_FUGA';exception when raise_exception then if sqlerrm<>'FUERA_DE_FAMILIA' then raise;end if;end;
 begin perform public.editar_familia(f,ca,'responsabilidad',r,3,jsonb_build_object('persona_a_cargo_id',persona));raise exception 'QA_0017_PERSONA';exception when raise_exception then if sqlerrm<>'PERSONA_INVALIDA' then raise;end if;end;
 begin perform public.editar_familia(f,ca,'responsabilidad',r,3,jsonb_build_object('ambito_id',hb));raise exception 'QA_0017_AMBITO';exception when raise_exception then if sqlerrm<>'AMBITO_INVALIDO' then raise;end if;end;
 begin perform public.editar_familia(f,ca,'responsabilidad',r,3,jsonb_build_object('familia_id',g));raise exception 'QA_0017_EXTRA';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 -- Ámbito en uso no se archiva; renombrar conserva identidad del catálogo en familias creadas después de la migración.
 begin perform public.editar_familia(f,ca,'ambito',h,0,'{"archivada":true}');raise exception 'QA_0017_ARCHIVO';exception when raise_exception then if sqlerrm<>'AMBITO_EN_USO' then raise;end if;end;
 s:=public.editar_familia(f,ca,'ambito',h,0,'{"nombre":"Casa QA"}');
 if s->>'nombre_base'<>'Hogar' then raise exception 'QA_0017_BASE';end if;
 s:=public.activar_plantilla(f,ca,gen_random_uuid(),hog,'hogar.basura','Hogar','QA sacar basura',null,15,null,'yo',null);
 if s->>'estado'<>'activada' then raise exception 'QA_0017_CATALOGO_RENOMBRADO';end if;
 -- Ámbito propio editable y recuperable.
 s:=public.editar_familia(f,cb,'ambito',a,-1,'{"nombre":"QA propio","color":"ambito-hogar","icono":"puerta","orden":9}');
 s:=public.editar_familia(f,cb,'ambito',a,0,'{"archivada":true}');s:=public.editar_familia(f,cb,'ambito',a,1,'{"archivada":false,"orden":2}');
 -- Tarea con cambios de plazo/persona/esfuerzo; no asignación ajena.
 s:=public.editar_familia(f,ca,'tarea',t,-1,jsonb_build_object('titulo','QA tarea','persona_a_cargo_id',hog,'ambito_id',h,'ejecutor_id',ia,'plazo_fecha',current_date+1,'minutos_estimados',5));
 s:=public.editar_familia(f,cb,'tarea',t,0,jsonb_build_object('titulo','QA tarea editada','plazo_fecha',current_date+2,'minutos_estimados',60));
 begin perform public.editar_familia(f,ca,'tarea',t,1,jsonb_build_object('ejecutor_id',ib));raise exception 'QA_0017_EJECUTOR';exception when raise_exception then if sqlerrm<>'REQUIERE_PROPUESTA' then raise;end if;end;
 -- Plantilla propia nunca modifica catálogo, se archiva y recupera.
 s:=public.editar_familia(f,ca,'plantilla',p,-1,jsonb_build_object('titulo','QA plantilla propia','ambito_id',h,'minutos_estimados',30));
 s:=public.editar_familia(f,cb,'plantilla',p,0,'{"titulo":"QA plantilla cambiada","archivada":true}');
 if s->>'titulo'<>'QA plantilla cambiada' or not (s->>'archivada')::boolean then raise exception 'QA_0017_PLANTILLA';end if;
 if exists(select 1 from public.actividad where familia_id=g) then raise exception 'QA_0017_ACTIVIDAD_AJENA';end if;
 -- Plantilla propia: activación atómica, otra persona solo recibe propuesta, duplicado y reintento.
 s:=public.editar_familia(f,ca,'plantilla',p,1,'{"archivada":false}');
 pp:=gen_random_uuid();s:=public.activar_plantilla_propia(f,ca,p,hog,pp,'otro',ib);
 if s->>'titular_id' is not null or s->>'propuesta_id' is null then raise exception 'QA_0017_PROPIA_PROPUESTA';end if;
 if public.activar_plantilla_propia(f,ca,p,hog,pp,'otro',ib)<>s then raise exception 'QA_0017_PROPIA_REINTENTO';end if;
 s:=public.activar_plantilla_propia(f,ca,p,hog,gen_random_uuid(),'yo',null);
 if s->>'estado'<>'duplicada' or (s->>'responsabilidad_id')::uuid<>pp or (select count(*) from public.responsabilidades where plantilla='familia.'||p::text)<>1 then raise exception 'QA_0017_PROPIA_DUPLICADA';end if;
 -- Familia de un integrante: el titular automático ignora el modo enviado.
 perform public.editar_familia(g,cc,'plantilla',p2,-1,jsonb_build_object('titulo','QA propia única','ambito_id',hb,'minutos_estimados',5));
 s:=public.activar_plantilla_propia(g,cc,p2,persona,r2,'otro',ia);
 if (s->>'titular_id')::uuid<>ic then raise exception 'QA_0017_PROPIA_UNICO';end if;
 begin perform public.activar_plantilla_propia(f,ca,p2,hog,gen_random_uuid(),'yo',null);raise exception 'QA_0017_PROPIA_AJENA';exception when raise_exception then if sqlerrm<>'PLANTILLA_INVALIDA' then raise;end if;end;
 -- Recuperar exige familia y revisión; una persona archivada no genera nuevas tareas.
 s:=public.editar_familia(f,ca,'responsabilidad',r,3,'{"estado":"archivada"}');
 if s->>'archivada_en' is null then raise exception 'QA_0017_ARCHIVO_SIN_FECHA';end if;
 s:=public.recuperar_archivo(f,ca,'responsabilidad',r,4);
 if s->>'estado'<>'activa' or s->>'archivada_en' is not null then raise exception 'QA_0017_RECUPERACION';end if;
 begin perform public.recuperar_archivo(f,cc,'responsabilidad',r,5);raise exception 'QA_0017_RECUPERACION_FUGA';exception when raise_exception then if sqlerrm<>'FUERA_DE_FAMILIA' then raise;end if;end;
 -- Un ámbito propio puede tener el nombre anterior del ámbito base sin capturar sus plantillas.
 s:=public.editar_familia(f,ca,'ambito',a,2,'{"nombre":"Hogar"}');
 s:=public.activar_plantilla(f,ca,gen_random_uuid(),hog,'hogar.ropa','Hogar','QA otra oficial',null,5,null,'yo',null);
 if (select ambito_id from public.responsabilidades where id=(s->>'responsabilidad_id')::uuid)<>h then raise exception 'QA_0017_COLISION_NOMBRE_BASE';end if;
 s:=public.editar_familia(f,ca,'plantilla',p,2,jsonb_build_object('ambito_id',a));
 -- Otra persona: evita la clave de duplicado de la activación anterior.
 insert into public.personas_a_cargo(familia_id,tipo,nombre,color,icono) values(f,'hija_hijo','QA niña','persona-3','persona') returning id into persona;
 s:=public.activar_plantilla_propia(f,ca,p,persona,gen_random_uuid(),'yo',null);
 if (select ambito_id from public.responsabilidades where id=(s->>'responsabilidad_id')::uuid)<>a then raise exception 'QA_0017_PROPIA_AMBITO_INCORRECTO';end if;
 -- Quitar la persona de circulación impide generar nuevas ocurrencias, no reescribe las existentes.
 perform public.editar_familia(f,ca,'responsabilidad',(s->>'responsabilidad_id')::uuid,0,'{"recurrencia":{"tipo":"diaria","cada":1,"dias":[]}}');
 update public.personas_a_cargo set archivada_en=now(),revision=revision+1 where id=persona;
 perform public.generar_tareas_recurrentes(current_date,f);
 if exists(select 1 from public.tareas where persona_a_cargo_id=persona) then raise exception 'QA_0017_PERSONA_ARCHIVADA_GENERO';end if;
 perform set_config('qa.archivada0017',(p2)::text,true);
 perform public.editar_familia(g,cc,'plantilla',p2,0,'{"archivada":true}');
 perform set_config('qa.familia0017',g::text,true);perform set_config('qa.cuenta0017',cc::text,true);
 raise notice 'QA 0017: crear, editar, archivo/recuperación, esfuerzo, recurrencia incompleta, plantilla, catálogo renombrado, aislamiento, revisión, idempotencia y propuestas obligatorias aprobados';
end $$;
reset role;
alter table public.plantillas_familia disable trigger plantillas_familia_fechas_archivo;
update public.plantillas_familia set archivada_en=now()-interval '721 hours' where id=current_setting('qa.archivada0017')::uuid;
alter table public.plantillas_familia enable trigger plantillas_familia_fechas_archivo;
set local role service_role;
do $$begin
 begin perform public.recuperar_archivo(current_setting('qa.familia0017')::uuid,current_setting('qa.cuenta0017')::uuid,'plantilla',current_setting('qa.archivada0017')::uuid,1);raise exception 'QA_0017_RECUPERO_EXPIRADO';exception when raise_exception then if sqlerrm<>'ARCHIVO_EXPIRADO' then raise;end if;end;
 raise notice 'QA 0017: recuperación a 30 días verificada con disparador activo';
end $$;rollback;
