-- Solo QA aislada; rollback integral, cuentas @example.invalid, nombres y frases ficticios.
begin;set local role service_role;
do $$declare ca uuid;cb uuid;cc uuid;f uuid;g uuid;ia uuid;ib uuid;ic uuid;sofia uuid;nota jsonb;r jsonb;s jsonb;i int;ok boolean;borrar uuid[]:='{}';x uuid;h text;begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','Ana QA') returning id into ca;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','Francisco QA') returning id into cb;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','Caro QA') returning id into cc;
 f:=(public.crear_familia(ca,'QA sello','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 g:=(public.crear_familia(cc,'QA sello ajena','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 select id into ia from public.integrantes where familia_id=f and cuenta_id=ca;
 select id into ic from public.integrantes where familia_id=g and cuenta_id=cc;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,color,icono) values(f,cb,'otro','integrante','apoyo','persona-2','inicial') returning id into ib;
 insert into public.personas_a_cargo(familia_id,tipo,nombre,color,icono) values(f,'hija_hijo','Sofía','persona-3','inicial') returning id into sofia;
 insert into public.apodos(familia_id,persona_a_cargo_id,texto,clave,creado_por) values(f,sofia,'Sofi','sofi',ia);
 nota:=jsonb_build_array(jsonb_build_object('tipo','nota'));
 -- Incompleto.
 begin perform public.sellar_examen(f,ca,'8.1-local','{"acuerdo":true,"sin_ia":true,"voz_sin_corregir":true}');raise exception 'QA_0025_INCOMPLETO';exception when raise_exception then if sqlerrm<>'EXAMEN_INCOMPLETO' then raise;end if;end;
 -- 50 frases de una sola persona: no se sella.
 for i in 1..20 loop perform public.guardar_frase_examen(f,ca,'diaria','nota','diaria qa '||i,nota);end loop;
 for i in 1..15 loop perform public.guardar_frase_examen(f,ca,'voz','nota','voz qa '||i,nota);end loop;
 for i in 1..15 loop x:=public.guardar_frase_examen(f,ca,'coordinacion','nota','coordinacion qa '||i,nota);if i<=10 then borrar:=borrar||x;end if;end loop;
 begin perform public.sellar_examen(f,ca,'8.1-local','{"acuerdo":true,"sin_ia":true,"voz_sin_corregir":true}');raise exception 'QA_0025_UN_AUTOR';exception when raise_exception then if sqlerrm<>'UN_SOLO_AUTOR' then raise;end if;end;
 -- Antes del sello se puede borrar lo propio; la segunda persona escribe 9 y falta participación.
 foreach x in array borrar loop if not public.borrar_frase_examen(f,ca,x) then raise exception 'QA_0025_BORRAR_ANTES';end if;end loop;
 for i in 1..9 loop perform public.guardar_frase_examen(f,cb,'coordinacion','nota','otra persona qa '||i,nota);end loop;
 x:=public.guardar_frase_examen(f,ca,'coordinacion','nota','relleno qa',nota);
 begin perform public.sellar_examen(f,ca,'8.1-local','{"acuerdo":true,"sin_ia":true,"voz_sin_corregir":true}');raise exception 'QA_0025_MINIMO';exception when raise_exception then if sqlerrm<>'PARTICIPACION_INSUFICIENTE' then raise;end if;end;
 perform public.borrar_frase_examen(f,ca,x);
 perform public.guardar_frase_examen(f,cb,'coordinacion','nota','otra persona qa 10',nota);
 -- Confirmaciones, versión y pertenencia.
 begin perform public.sellar_examen(f,ca,'8.1-local','{"acuerdo":true,"sin_ia":true,"voz_sin_corregir":false}');raise exception 'QA_0025_CONFIRMAR';exception when raise_exception then if sqlerrm<>'SIN_CONFIRMAR' then raise;end if;end;
 begin perform public.sellar_examen(f,ca,'8.1-local','{"acuerdo":true,"sin_ia":true}');raise exception 'QA_0025_CONFIRMAR_FALTA';exception when raise_exception then if sqlerrm<>'SIN_CONFIRMAR' then raise;end if;end;
 begin perform public.sellar_examen(f,ca,'Versión Ñ','{"acuerdo":true,"sin_ia":true,"voz_sin_corregir":true}');raise exception 'QA_0025_VERSION';exception when raise_exception then if sqlerrm<>'DATOS' then raise;end if;end;
 begin perform public.sellar_examen(f,cc,'8.1-local','{"acuerdo":true,"sin_ia":true,"voz_sin_corregir":true}');raise exception 'QA_0025_AJENA';exception when raise_exception then if sqlerrm<>'NO_ES_INTEGRANTE' then raise;end if;end;
 if public.estado_sello_examen(f,ca) is not null then raise exception 'QA_0025_ESTADO_ANTES';end if;
 begin perform public.leer_sello_examen(f,ca);raise exception 'QA_0025_SIN_SELLO';exception when raise_exception then if sqlerrm<>'SIN_SELLO' then raise;end if;end;
 -- Sello: solo huella y conteos.
 r:=public.sellar_examen(f,cb,'8.1-local','{"voz_sin_corregir":true,"acuerdo":true,"sin_ia":true}');
 if r->>'huella' !~ '^[0-9a-f]{64}$' or (r->>'frases')::int<>50 or (r->>'autores')::int<>2 or r ? 'instantanea' or r::text ~ 'qa ' then raise exception 'QA_0025_SELLAR %',r;end if;
 select huella into h from public.examen_sellos where familia_id=f;
 if h<>r->>'huella' or h<>encode(sha256(convert_to((select instantanea from public.examen_sellos where familia_id=f)::text,'UTF8')),'hex') then raise exception 'QA_0025_HUELLA';end if;
 s:=(select instantanea from public.examen_sellos where familia_id=f);
 if jsonb_array_length(s->'frases')<>50 or jsonb_array_length(s->'integrantes')<>2 or (select e->'apodos' from jsonb_array_elements(s->'personas') e where (e->>'id')::uuid=sofia)<>'["Sofi"]'::jsonb
  or (select count(*) from jsonb_array_elements(s->'frases') e where (e->>'integrante_id')::uuid=ib)<>10 then raise exception 'QA_0025_INSTANTANEA';end if;
 if (select sellado_por from public.examen_sellos where familia_id=f)<>ib then raise exception 'QA_0025_SELLADO_POR';end if;
 -- Estado sin textos; lectura completa solo con la huella íntegra.
 r:=public.estado_sello_examen(f,ca);
 if r->>'huella'<>h or r ? 'instantanea' or r::text ~ 'qa ' then raise exception 'QA_0025_ESTADO %',r;end if;
 r:=public.leer_sello_examen(f,ca);
 if r->>'huella'<>h or jsonb_array_length(r->'instantanea'->'frases')<>50 then raise exception 'QA_0025_LEER';end if;
 begin perform public.estado_sello_examen(f,cc);raise exception 'QA_0025_ESTADO_AJENO';exception when raise_exception then if sqlerrm<>'NO_ES_INTEGRANTE' then raise;end if;end;
 begin perform public.leer_sello_examen(f,cc);raise exception 'QA_0025_LEER_AJENO';exception when raise_exception then if sqlerrm<>'NO_ES_INTEGRANTE' then raise;end if;end;
 -- Congelado: no entra, no sale, no cambia, no se sella dos veces.
 begin perform public.sellar_examen(f,ca,'8.1-local','{"acuerdo":true,"sin_ia":true,"voz_sin_corregir":true}');raise exception 'QA_0025_DOBLE';exception when raise_exception then if sqlerrm<>'YA_SELLADO' then raise;end if;end;
 select id into x from public.examen_frases where familia_id=f and integrante_id=ia limit 1;
 begin perform public.borrar_frase_examen(f,ca,x);raise exception 'QA_0025_BORRAR_SELLADO';exception when raise_exception then if sqlerrm<>'EXAMEN_SELLADO' then raise;end if;end;
 begin delete from public.examen_frases where familia_id=f;raise exception 'QA_0025_DELETE_SELLADO';exception when raise_exception then if sqlerrm<>'EXAMEN_SELLADO' then raise;end if;end;
 begin insert into public.examen_frases(familia_id,integrante_id,escrita_el,grupo,intencion,texto,elementos) values(f,ia,current_date,'diaria','nota','colada qa',nota);raise exception 'QA_0025_INSERT_SELLADO';exception when raise_exception then if sqlerrm<>'EXAMEN_SELLADO' then raise;end if;end;
 begin update public.examen_frases set texto='cambiada qa' where familia_id=f;raise exception 'QA_0025_UPDATE';exception when insufficient_privilege then null;end;
 begin update public.examen_sellos set huella=repeat('0',64) where familia_id=f;raise exception 'QA_0025_UPDATE_SELLO';exception when insufficient_privilege then null;end;
 if (select count(*) from public.examen_frases where familia_id=f)<>50 then raise exception 'QA_0025_CONGELADO';end if;
 -- La otra familia sigue libre.
 perform public.guardar_frase_examen(g,cc,'diaria','nota','familia ajena qa',nota);
 if public.estado_sello_examen(g,cc) is not null then raise exception 'QA_0025_AISLAMIENTO';end if;
 -- Persona retirada: sin acceso al sello ni a la retirada.
 update public.integrantes set estado='retirado' where id=ib;
 begin perform public.leer_sello_examen(f,cb);raise exception 'QA_0025_RETIRADA_LEER';exception when raise_exception then if sqlerrm<>'NO_ES_INTEGRANTE' then raise;end if;end;
 begin perform public.retirar_examen(f,cb);raise exception 'QA_0025_RETIRADA_RETIRAR';exception when raise_exception then if sqlerrm<>'NO_ES_INTEGRANTE' then raise;end if;end;
 update public.integrantes set estado='activo' where id=ib;
 begin perform public.retirar_examen(f,cc);raise exception 'QA_0025_RETIRAR_AJENA';exception when raise_exception then if sqlerrm<>'NO_ES_INTEGRANTE' then raise;end if;end;
 -- Retirada del consentimiento: borra frases y sello de esa familia, y nada más.
 r:=public.retirar_examen(f,cb);
 if (r->>'frases')::int<>50 or (r->>'sellos')::int<>1 or exists(select 1 from public.examen_frases where familia_id=f) or exists(select 1 from public.examen_sellos where familia_id=f)
  or not exists(select 1 from public.examen_frases where familia_id=g) or coalesce(current_setting('remo.retirar_examen',true),'')<>'' then raise exception 'QA_0025_RETIRAR %',r;end if;
 perform public.guardar_frase_examen(f,ca,'diaria','nota','de nuevo qa',nota);
 if exists(select 1 from public.tareas where familia_id in (f,g)) then raise exception 'QA_0025_EFECTOS';end if;
 raise notice 'QA 0025: completitud, dos personas, mínimo, confirmaciones, huella, congelado, aislamiento, retiro y retirada aprobados';
end $$;
rollback;
-- Manipulación de la instantánea (solo un superusuario podría): la lectura la detecta.
begin;
do $$declare ca uuid;cb uuid;f uuid;ia uuid;nota jsonb:='[{"tipo":"nota"}]';i int;h1 text;h2 text;begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','Ana QA') returning id into ca;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','Francisco QA') returning id into cb;
 f:=(public.crear_familia(ca,'QA alterada','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,color,icono) values(f,cb,'otro','integrante','apoyo','persona-2','inicial');
 for i in 1..20 loop perform public.guardar_frase_examen(f,ca,'diaria','nota','d qa '||i,nota);end loop;
 for i in 1..15 loop perform public.guardar_frase_examen(f,cb,'voz','nota','v qa '||i,nota);end loop;
 for i in 1..15 loop perform public.guardar_frase_examen(f,cb,'coordinacion','nota','c qa '||i,nota);end loop;
 -- Determinista: la misma familia sellada con otra zona horaria de sesión da la misma huella.
 begin perform set_config('TimeZone','UTC',true);h1:=public.sellar_examen(f,ca,'8.1-local','{"acuerdo":true,"sin_ia":true,"voz_sin_corregir":true}')->>'huella';raise exception 'QA_DESHACER';
 exception when raise_exception then if sqlerrm<>'QA_DESHACER' then raise;end if;end;
 perform set_config('TimeZone','Pacific/Auckland',true);
 h2:=public.sellar_examen(f,ca,'8.1-local','{"acuerdo":true,"sin_ia":true,"voz_sin_corregir":true}')->>'huella';
 if h1 is null or h1<>h2 then raise exception 'QA_0025_DETERMINISTA';end if;
 update public.examen_sellos set instantanea=jsonb_set(instantanea,'{zona}','"UTC"') where familia_id=f;
 begin perform public.leer_sello_examen(f,ca);raise exception 'QA_0025_ALTERADA';exception when raise_exception then if sqlerrm<>'SELLO_ALTERADO' then raise;end if;end;
 raise notice 'QA 0025: huella determinista e instantánea alterada detectada';
end $$;
rollback;
