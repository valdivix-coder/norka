-- Solo QA aislada; rollback integral, cuentas @example.invalid, nombres ficticios.
begin;set local role service_role;
do $$declare ca uuid;cb uuid;cc uuid;f uuid;g uuid;ia uuid;ib uuid;ic uuid;sofia uuid;ajena uuid;salud uuid;colegio uuid;hogar uuid;tramites uuid;amb_ajeno uuid;
 k1 uuid:=gen_random_uuid();k2 uuid:=gen_random_uuid();k3 uuid:=gen_random_uuid();k4 uuid:=gen_random_uuid();s jsonb;t1 uuid;t2 uuid;t3 uuid;r1 uuid;n integer;begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA Ana') returning id into ca;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA Beto') returning id into cb;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA Caro') returning id into cc;
 f:=(public.crear_familia(ca,'QA V8','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 g:=(public.crear_familia(cc,'QA V8 ajena','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 select id into ia from public.integrantes where familia_id=f and cuenta_id=ca;select id into ic from public.integrantes where familia_id=g and cuenta_id=cc;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,color,icono) values(f,cb,'otro','integrante','apoyo','persona-2','inicial') returning id into ib;
 insert into public.personas_a_cargo(familia_id,tipo,nombre,color,icono) values(f,'hija_hijo','Sofía QA','persona-3','inicial') returning id into sofia;
 insert into public.personas_a_cargo(familia_id,tipo,nombre,color,icono) values(g,'hija_hijo','Ajena QA','persona-3','inicial') returning id into ajena;
 select id into salud from public.ambitos where familia_id=f and nombre_base='Salud';select id into colegio from public.ambitos where familia_id=f and nombre_base='Colegio';
 select id into hogar from public.ambitos where familia_id=f and nombre_base='Hogar';select id into tramites from public.ambitos where familia_id=f and nombre_base='Trámites';
 select id into amb_ajeno from public.ambitos where familia_id=g and nombre_base='Hogar';
 -- 1. Plan local de dos elementos, sin consentimiento de IA: reemplaza el original de forma atómica.
 perform public.guardar_captura(f,ca,k1,'QA dentista Sofía mañana; QA comprar pan','texto');
 s:=public.aplicar_comprension_local(f,ca,k1,jsonb_build_array(
   jsonb_build_object('tipo','tarea','titulo','QA dentista Sofía','persona_a_cargo_id',sofia,'ambito_id',salud,'plazo_fecha',current_date+1,'plazo_hora','16:30','recurrencia',null,'dirigida_a_id',null,'ejecutor_id',null,'por_revisar',false),
   jsonb_build_object('tipo','tarea','titulo','QA comprar pan','persona_a_cargo_id',null,'ambito_id',null,'plazo_fecha',null,'plazo_hora',null,'recurrencia',null,'dirigida_a_id',null,'ejecutor_id',null,'por_revisar',false)));
 if s->>'estado'<>'aplicada' or jsonb_array_length(s->'objetos')<>2 then raise exception 'QA_0021_APLICAR %',s;end if;
 t1:=(s->'objetos'->0->>'tarea_id')::uuid;t2:=(s->'objetos'->1->>'tarea_id')::uuid;
 if (select estado from public.capturas where id=k1)<>'interpretada' then raise exception 'QA_0021_ESTADO';end if;
 if (select count(*) from public.tareas where captura_id=k1 and estado='pendiente')<>2 or (select count(*) from public.tareas where captura_id=k1 and estado='descartada')<>1 then raise exception 'QA_0021_ORIGINAL';end if;
 if (select por_revisar from public.tareas where id=t1) or not (select por_revisar from public.tareas where id=t2) then raise exception 'QA_0021_POR_REVISAR';end if;
 if exists(select 1 from public.integrantes where id=ia and consentimiento_ia) then raise exception 'QA_0021_CONSENTIMIENTO';end if;
 -- 2. Reintento idempotente.
 s:=public.aplicar_comprension_local(f,ca,k1,'[]'::jsonb);if s->>'estado'<>'ya_aplicada' then raise exception 'QA_0021_REINTENTO';end if;
 -- 3. Aislamiento: cuenta ajena, autor distinto, persona y ámbito ajenos, propuesta a sí mismo, captura editada.
 perform public.guardar_captura(f,ca,k2,'QA trámite','texto');
 begin perform public.aplicar_comprension_local(f,cc,k2,'[{"tipo":"tarea","titulo":"x","por_revisar":true}]');raise exception 'QA_0021_FUGA';exception when raise_exception then if sqlerrm<>'FUERA_DE_FAMILIA' then raise;end if;end;
 begin perform public.aplicar_comprension_local(f,cb,k2,'[{"tipo":"tarea","titulo":"x","por_revisar":true}]');raise exception 'QA_0021_AUTOR';exception when raise_exception then if sqlerrm<>'CAPTURA_NO_DISPONIBLE' then raise;end if;end;
 begin perform public.aplicar_comprension_local(f,ca,k2,jsonb_build_array(jsonb_build_object('tipo','tarea','titulo','x','persona_a_cargo_id',ajena,'por_revisar',false)));raise exception 'QA_0021_PERSONA';exception when raise_exception then if sqlerrm<>'PERSONA_INVALIDA' then raise;end if;end;
 begin perform public.aplicar_comprension_local(f,ca,k2,jsonb_build_array(jsonb_build_object('tipo','tarea','titulo','x','ambito_id',amb_ajeno,'por_revisar',false)));raise exception 'QA_0021_AMBITO';exception when raise_exception then if sqlerrm<>'AMBITO_INVALIDO' then raise;end if;end;
 begin perform public.aplicar_comprension_local(f,ca,k2,jsonb_build_array(jsonb_build_object('tipo','propuesta','titulo','x','dirigida_a_id',ia,'por_revisar',false)));raise exception 'QA_0021_PROPIA';exception when raise_exception then if sqlerrm<>'PLAN_INVALIDO' then raise;end if;end;
 begin perform public.aplicar_comprension_local(f,ca,k2,'[{"tipo":"nota","titulo":"x","por_revisar":true}]');raise exception 'QA_0021_NOTA';exception when raise_exception then if sqlerrm<>'PLAN_INVALIDO' then raise;end if;end;
 perform public.editar_resultado_captura(f,ca,k2,(select id from public.tareas where captura_id=k2),0,'QA trámite editado',false);
 begin perform public.aplicar_comprension_local(f,ca,k2,'[{"tipo":"tarea","titulo":"x","por_revisar":true}]');raise exception 'QA_0021_MANUAL_PREVALECE';exception when raise_exception then if sqlerrm<>'CAPTURA_MODIFICADA' then raise;end if;end;
 -- 4. Propuesta local a otra persona integrante; trabajo de IA vigente bloquea; vencido se cierra como fallido.
 perform public.guardar_captura(f,ca,k3,'QA pídele a Beto','texto');
 reset role;insert into public.trabajos_ia(familia_id,captura_id,estado,intentos,reservado_hasta) values(f,k3,'reservado',1,now()+interval '60 seconds');set local role service_role;
 begin perform public.aplicar_comprension_local(f,ca,k3,'[{"tipo":"tarea","titulo":"x","por_revisar":true}]');raise exception 'QA_0021_EN_PROCESO';exception when raise_exception then if sqlerrm<>'CAPTURA_EN_PROCESO' then raise;end if;end;
 reset role;update public.trabajos_ia set reservado_hasta=now()-interval '1 second' where captura_id=k3;update public.capturas set estado='fallida' where id=k3;set local role service_role;
 s:=public.aplicar_comprension_local(f,ca,k3,jsonb_build_array(jsonb_build_object('tipo','propuesta','titulo','QA llevar auto','persona_a_cargo_id',null,'ambito_id',tramites,'dirigida_a_id',ib,'por_revisar',false)));
 if (select count(*) from public.propuestas where tarea_id=(s->'objetos'->0->>'tarea_id')::uuid and para_id=ib)<>1 then raise exception 'QA_0021_PROPUESTA';end if;
 if (select estado from public.trabajos_ia where captura_id=k3)<>'fallido' then raise exception 'QA_0021_TRABAJO';end if;
 -- 5. Ajuste en un toque: persona, ámbito con plazo obligatorio, fecha y hora. Nunca asigna a nadie.
 s:=public.ajustar_resultado(f,ca,'tarea',t2,0,jsonb_build_object('persona_a_cargo_id',sofia,'ambito_id',tramites),array['comprar']);
 if (s->>'revision')::int<>1 or not (s->>'por_revisar')::boolean or s->'faltan'<>'["fecha"]'::jsonb then raise exception 'QA_0021_AJUSTE_FALTA_FECHA %',s;end if;
 s:=public.ajustar_resultado(f,ca,'tarea',t2,1,jsonb_build_object('ambito_id',hogar,'plazo_fecha',current_date+2,'plazo_hora','09:15'),array['comprar']);
 if (s->>'por_revisar')::boolean or s->'faltan'<>'[]'::jsonb or s->>'plazo_hora'<>'09:15' then raise exception 'QA_0021_AJUSTE %',s;end if;
 if (select count(*) from public.pistas_ambito where familia_id=f)<>2 then raise exception 'QA_0021_PISTA_CONTEO';end if;
 -- «pan» tiene 3 letras: el servidor no la envía y la función la rechaza.
 begin perform public.ajustar_resultado(f,ca,'tarea',t2,2,'{"ambito_id":null}',array['pan']);raise exception 'QA_0021_PALABRA';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 s:=public.ajustar_resultado(f,ca,'tarea',t2,2,jsonb_build_object('ambito_id',tramites),array['comprar','tramite']);
 s:=public.ajustar_resultado(f,ca,'tarea',t2,3,jsonb_build_object('ambito_id',hogar),array['comprar']);
 -- comprar→Trámites 2 veces y comprar→Hogar 2 veces; «tramite» no está en el título: no se aprende.
 if (select veces from public.pistas_ambito where familia_id=f and palabra='comprar' and ambito_id=hogar)<>2 or (select veces from public.pistas_ambito where familia_id=f and palabra='comprar' and ambito_id=tramites)<>2
  or exists(select 1 from public.pistas_ambito where palabra='tramite') then raise exception 'QA_0021_PISTAS';end if;
 -- Sin cambio de ámbito no aprende.
 s:=public.ajustar_resultado(f,ca,'tarea',t2,4,jsonb_build_object('plazo_hora',null),array['comprar']);
 if (select veces from public.pistas_ambito where familia_id=f and palabra='comprar' and ambito_id=hogar)<>2 then raise exception 'QA_0021_SIN_CAMBIO';end if;
 -- Rechazos: revisión vieja, otra persona integrante, asignar a otra persona, hora sin fecha, clave extra, otra familia, persona ajena.
 begin perform public.ajustar_resultado(f,ca,'tarea',t2,0,'{"plazo_hora":null}',null);raise exception 'QA_0021_REVISION';exception when raise_exception then if sqlerrm<>'CONFLICTO_REVISION' then raise;end if;end;
 begin perform public.ajustar_resultado(f,cb,'tarea',t2,5,'{"plazo_hora":null}',null);raise exception 'QA_0021_SOLO_AUTOR';exception when raise_exception then if sqlerrm<>'SOLO_AUTOR' then raise;end if;end;
 begin perform public.ajustar_resultado(f,ca,'tarea',t2,5,jsonb_build_object('ejecutor_id',ib),null);raise exception 'QA_0021_ASIGNAR';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 begin perform public.ajustar_resultado(f,ca,'tarea',t2,5,'{"plazo_fecha":null,"plazo_hora":"10:00"}',null);raise exception 'QA_0021_HORA';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 begin perform public.ajustar_resultado(f,ca,'tarea',t2,5,'{"titulo":"otro"}',null);raise exception 'QA_0021_EXTRA';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 begin perform public.ajustar_resultado(f,cc,'tarea',t2,5,'{"plazo_hora":null}',null);raise exception 'QA_0021_AJENA';exception when raise_exception then if sqlerrm<>'FUERA_DE_FAMILIA' then raise;end if;end;
 begin perform public.ajustar_resultado(f,ca,'tarea',t2,5,jsonb_build_object('persona_a_cargo_id',ajena),null);raise exception 'QA_0021_PERSONA_AJENA';exception when raise_exception then if sqlerrm<>'PERSONA_INVALIDA' then raise;end if;end;
 begin perform public.ajustar_resultado(f,ca,'tarea',t2,5,'{"plazo_fecha":"mañana"}',null);raise exception 'QA_0021_FECHA';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 -- Tarea manual (sin captura) no se ajusta por esta vía.
 perform public.editar_familia(f,ca,'tarea',k4,-1,jsonb_build_object('titulo','QA manual','persona_a_cargo_id',sofia,'ambito_id',hogar));
 begin perform public.ajustar_resultado(f,ca,'tarea',k4,0,'{"plazo_hora":null}',null);raise exception 'QA_0021_MANUAL';exception when raise_exception then if sqlerrm<>'REGISTRO_AUSENTE' then raise;end if;end;
 -- 6. Responsabilidad nacida de captura: sin nulos, queda revisada.
 perform public.guardar_captura(f,ca,gen_random_uuid(),'QA regar','texto');
 s:=public.aplicar_comprension_local(f,ca,(select id from public.capturas where texto_original='QA regar' and familia_id=f),jsonb_build_array(jsonb_build_object('tipo','responsabilidad','titulo','QA regar','persona_a_cargo_id',sofia,'ambito_id',hogar,'recurrencia','{"tipo":"semanal","cada":1,"dias":["lunes"]}'::jsonb,'por_revisar',true)));
 r1:=(s->'objetos'->0->>'responsabilidad_id')::uuid;
 begin perform public.ajustar_resultado(f,ca,'responsabilidad',r1,0,'{"ambito_id":null}',null);raise exception 'QA_0021_RESP_NULO';exception when raise_exception then if sqlerrm<>'AMBITO_INVALIDO' then raise;end if;end;
 s:=public.ajustar_resultado(f,ca,'responsabilidad',r1,0,jsonb_build_object('ambito_id',salud),array['regar']);
 if (s->>'por_revisar')::boolean then raise exception 'QA_0021_RESP %',s;end if;
 -- «Pedírselo a…» (0016) funciona cuando la tarea ya quedó revisada.
 s:=public.proponer_objeto(f,ca,'tarea',t2,5,ib,gen_random_uuid());if s->>'estado'<>'enviada' then raise exception 'QA_0021_PEDIR';end if;
 -- 6b. Tarea que se repite: al completar persona y ámbito con su recurrencia, se convierte en responsabilidad.
 perform public.guardar_captura(f,ca,gen_random_uuid(),'QA todos los domingos mochilas','texto');
 s:=public.aplicar_comprension_local(f,ca,(select id from public.capturas where texto_original='QA todos los domingos mochilas' and familia_id=f),
   '[{"tipo":"tarea","titulo":"QA todos los domingos mochilas","por_revisar":true}]');
 t3:=(s->'objetos'->0->>'tarea_id')::uuid;
 begin perform public.ajustar_resultado(f,ca,'tarea',t3,0,'{"recurrencia":{"tipo":"semanal","cada":1,"dias":["domingo"]}}',null);raise exception 'QA_0021_REC_INCOMPLETA';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 begin perform public.ajustar_resultado(f,ca,'tarea',t3,0,jsonb_build_object('persona_a_cargo_id',sofia,'ambito_id',hogar,'recurrencia','{"tipo":"semanal","cada":1,"dias":["dom"]}'::jsonb),null);raise exception 'QA_0021_REC_DIA';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 begin perform public.ajustar_resultado(f,ca,'tarea',t3,0,jsonb_build_object('persona_a_cargo_id',sofia,'ambito_id',hogar,'recurrencia','{"tipo":"semanal","cada":1.5,"dias":[]}'::jsonb),null);raise exception 'QA_0021_REC_CADA';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 s:=public.ajustar_resultado(f,ca,'tarea',t3,0,jsonb_build_object('persona_a_cargo_id',sofia,'ambito_id',hogar,'recurrencia','{"tipo":"semanal","cada":1,"dias":["domingo"]}'::jsonb),null);
 if s->>'tipo'<>'responsabilidad' or (s->>'reemplaza')::uuid<>t3 or (select estado from public.tareas where id=t3)<>'descartada'
  or (select recurrencia->'dias'->>0 from public.responsabilidades where id=(s->>'id')::uuid)<>'domingo' then raise exception 'QA_0021_CONVERTIR %',s;end if;
 -- 7. Deshacer de 0008 sigue funcionando después de ajustar.
 s:=public.gestionar_resultados_interpretados(f,ca,k1,jsonb_build_array(jsonb_build_object('id',t1,'tipo','tarea','revision',0),jsonb_build_object('id',t2,'tipo','tarea','revision',5,'revision_propuesta',0)),true);
 if (select count(*) from public.tareas where captura_id=k1 and estado='descartada')<>3 then raise exception 'QA_0021_DESHACER';end if;
 -- 8. Actividad interna, nunca en el muro; nada en la familia ajena; olvidar pistas.
 if exists(select 1 from public.actividad where familia_id=f and tipo='resultado_ajustado' and en_actividad) or exists(select 1 from public.actividad where familia_id=g) then raise exception 'QA_0021_ACTIVIDAD';end if;
 begin perform public.olvidar_pistas(f,cc);raise exception 'QA_0021_OLVIDAR_AJENA';exception when raise_exception then if sqlerrm<>'FUERA_DE_FAMILIA' then raise;end if;end;
 n:=public.olvidar_pistas(f,cb);if n<3 or exists(select 1 from public.pistas_ambito where familia_id=f) then raise exception 'QA_0021_OLVIDAR %',n;end if;
 raise notice 'QA 0021: plan local, idempotencia, aislamiento, ajuste en un toque, aprendizaje acotado, deshacer y olvido aprobados';
end $$;
rollback;
