-- Solo datos inventados; todo termina en rollback.
begin;set local role service_role;
do $$declare ca uuid;cb uuid;cc uuid;f uuid;ia uuid;ib uuid;ic uuid;hogar uuid;amb uuid;t uuid;r uuid;q uuid;s jsonb;d text;v text;n bigint;hoy date:=(now() at time zone 'America/Santiago')::date;begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA A') returning id into ca;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA B') returning id into cb;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA C') returning id into cc;
 f:=(public.crear_familia(ca,'QA 0033','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 select id into ia from public.integrantes where familia_id=f;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,color,icono) values(f,cb,'otro','integrante','apoyo','persona-2','inicial') returning id into ib;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,color,icono) values(f,cc,'otro','integrante','apoyo','persona-3','inicial') returning id into ic;
 select id into hogar from public.personas_a_cargo where familia_id=f and tipo='hogar';
 select id into amb from public.ambitos where familia_id=f and not exige_plazo order by orden limit 1;

 -- 1. Una responsabilidad se ajusta solo con una de las dos frases. Nada de texto libre ni de fecha.
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo,titular_id) values(f,hogar,amb,'QA uno',ia) returning id into r;
 q:=gen_random_uuid();perform public.proponer_objeto(f,ca,'responsabilidad',r,0,ib,q);
 foreach v in array array['QA nota','me sirve tener los datos','Me sirve tener los datos.','Me sirve tener los datos ya'] loop
  begin perform public.responder_propuesta(f,cb,q,0,'ajustada',null,v);raise exception 'QA_0033_TEXTO_LIBRE %',v;exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 end loop;
 begin perform public.responder_propuesta(f,cb,q,0,'ajustada',hoy+1,'Me sirve tener los datos');raise exception 'QA_0033_FECHA';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 if (select estado from public.propuestas where id=q)<>'enviada' or (select titular_id from public.responsabilidades where id=r)<>ia then raise exception 'QA_0033_EFECTO';end if;
 s:=public.responder_propuesta(f,cb,q,0,'ajustada',null,' Me sirve ver cómo se hace ');
 if s->>'estado'<>'ajustada' or (select respuesta_nota from public.propuestas where id=q)<>'Me sirve ver cómo se hace' or (select titular_id from public.responsabilidades where id=r)<>ib
  or public.responder_propuesta(f,cb,q,0,'ajustada',null,'Me sirve ver cómo se hace')<>s then raise exception 'QA_0033_FRASE';end if;

 -- 2. Una tarea se ajusta solo con otra fecha.
 insert into public.tareas(familia_id,persona_a_cargo_id,ambito_id,titulo,ejecutor_id,plazo_fecha,por_revisar) values(f,hogar,amb,'QA dos',ia,hoy+2,false) returning id into t;
 q:=gen_random_uuid();perform public.proponer_objeto(f,ca,'tarea',t,0,ib,q);
 begin perform public.responder_propuesta(f,cb,q,0,'ajustada',hoy+5,'Me sirve tener los datos');raise exception 'QA_0033_TAREA_FRASE';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 begin perform public.responder_propuesta(f,cb,q,0,'ajustada',null,'Me sirve tener los datos');raise exception 'QA_0033_TAREA_SIN_FECHA';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;

 -- 3. Tarea declinada: no se puede insistir con lo mismo; se dice desde cuándo.
 perform public.responder_propuesta(f,cb,q,0,'declinada');
 if (select plazo_al_responder from public.propuestas where id=q)<>hoy+2 then raise exception 'QA_0033_PLAZO';end if;
 begin perform public.proponer_objeto(f,ca,'tarea',t,0,ib,gen_random_uuid());raise exception 'QA_0033_INSISTIR';
 exception when raise_exception then get stacked diagnostics d=pg_exception_detail;if sqlerrm<>'PROPUESTA_EN_PAUSA' or d<>(hoy+30)::text then raise;end if;end;
 if (select count(*) from public.propuestas where tarea_id=t)<>1 or (select count(*) from public.avisos where para_id=ib and tipo='propuesta' and objeto_id not in (select id from public.propuestas where familia_id=f))<>0 then raise exception 'QA_0033_AVISO';end if;
 -- Repetir el mismo envío sigue sin fallar.
 if public.proponer_objeto(f,ca,'tarea',t,0,ib,q)->>'estado'<>'declinada' then raise exception 'QA_0033_REPETIR';end if;
 -- A otra persona sí. Y si otra persona se lo propone a quien declinó, no se le dice que hubo un «no».
 perform public.proponer_objeto(f,ca,'tarea',t,0,ic,gen_random_uuid());perform public.proponer_objeto(f,cc,'tarea',t,0,ib,gen_random_uuid());
 -- Con otra fecha vuelve a ser una propuesta nueva. (Aquí now() no avanza: la primera respuesta se corre una hora atrás.)
 update public.propuestas set respondida_en=now()-interval '1 hour' where id=q;
 perform public.cambiar_tarea(f,ca,t,0,'posponer',hoy+9);select revision into n from public.tareas where id=t;
 q:=gen_random_uuid();perform public.proponer_objeto(f,ca,'tarea',t,n,ib,q);perform public.responder_propuesta(f,cb,q,0,'declinada');
 begin perform public.proponer_objeto(f,ca,'tarea',t,n,ib,gen_random_uuid());raise exception 'QA_0033_INSISTIR_2';exception when raise_exception then if sqlerrm<>'PROPUESTA_EN_PAUSA' then raise;end if;end;

 -- 4. Responsabilidad declinada: descansa 30 días justos, también si nació de una captura o plantilla.
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo) values(f,hogar,amb,'QA tres') returning id into r;
 insert into public.propuestas(familia_id,de_id,para_id,tipo,responsabilidad_id) values(f,ia,ib,'nueva_responsabilidad',r) returning id into q;
 perform public.responder_propuesta(f,cb,q,0,'declinada');
 begin perform public.proponer_objeto(f,ca,'responsabilidad',r,0,ib,gen_random_uuid());raise exception 'QA_0033_RESP';exception when raise_exception then if sqlerrm<>'PROPUESTA_EN_PAUSA' then raise;end if;end;
 update public.propuestas set respondida_en=now()-interval '29 days' where id=q;
 begin perform public.proponer_objeto(f,ca,'responsabilidad',r,0,ib,gen_random_uuid());raise exception 'QA_0033_DIA_29';exception when raise_exception then if sqlerrm<>'PROPUESTA_EN_PAUSA' then raise;end if;end;
 update public.propuestas set respondida_en=((hoy-30)+time '12:00') at time zone 'America/Santiago' where id=q;
 perform public.proponer_objeto(f,ca,'responsabilidad',r,0,ib,gen_random_uuid());

 -- 5. Una nota escrita antes se conserva y se lee.
 update public.propuestas set respuesta_nota='QA nota antigua' where id=q;
 if (select respuesta_nota from public.propuestas where id=q)<>'QA nota antigua' then raise exception 'QA_0033_HISTORIA';end if;
 raise notice 'QA 0033: frases fijas, pausa de 30 días, cambio de fecha y privacidad aprobadas';end $$;
rollback;
