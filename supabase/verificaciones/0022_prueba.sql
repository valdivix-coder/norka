-- Solo QA aislada; rollback integral, cuentas @example.invalid, nombres ficticios.
begin;set local role service_role;
do $$declare ca uuid;cb uuid;cc uuid;f uuid;g uuid;ia uuid;ib uuid;sofia uuid;toby uuid;hog uuid;ajena uuid;s jsonb;begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','Ana QA') returning id into ca;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','Francisco QA') returning id into cb;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','Caro QA') returning id into cc;
 f:=(public.crear_familia(ca,'QA apodos','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 g:=(public.crear_familia(cc,'QA apodos ajena','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 select id into ia from public.integrantes where familia_id=f and cuenta_id=ca;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,color,icono) values(f,cb,'otro','integrante','apoyo','persona-2','inicial') returning id into ib;
 insert into public.personas_a_cargo(familia_id,tipo,nombre,color,icono) values(f,'hija_hijo','Sofía','persona-3','inicial') returning id into sofia;
 insert into public.personas_a_cargo(familia_id,tipo,nombre,color,icono) values(f,'mascota','Toby','persona-4','inicial') returning id into toby;
 insert into public.personas_a_cargo(familia_id,tipo,nombre,color,icono) values(g,'hija_hijo','Ajena','persona-3','inicial') returning id into ajena;
 select id into hog from public.personas_a_cargo where familia_id=f and tipo='hogar';
 if public.clave_apodo('  Sofí  la-Reina ')<>'sofi la reina' or public.clave_apodo('Ñuñoa')<>'nunoa' then raise exception 'QA_0022_CLAVE';end if;
 -- Cualquier integrante guarda apodos de una persona a cargo; reemplazo atómico.
 s:=public.guardar_apodos(f,cb,sofia,null,array['Sofi','la Sofi']);
 if s<>'["Sofi","la Sofi"]'::jsonb or (select count(*) from public.apodos where persona_a_cargo_id=sofia)<>2 then raise exception 'QA_0022_GUARDAR';end if;
 s:=public.guardar_apodos(f,ca,sofia,null,array['Sofí','Chofi']);
 if (select array_agg(clave order by clave) from public.apodos where persona_a_cargo_id=sofia)<>array['chofi','sofi'] then raise exception 'QA_0022_REEMPLAZO';end if;
 -- Apodo propio de integrante; nunca el de otra persona integrante.
 s:=public.guardar_apodos(f,cb,null,ib,array['Pancho']);
 begin perform public.guardar_apodos(f,ca,null,ib,array['Panchito']);raise exception 'QA_0022_AJENO';exception when raise_exception then if sqlerrm<>'SOLO_PROPIOS' then raise;end if;end;
 -- Rechazos: repetido entre personas, nombre de otra persona, hogar, archivada, otra familia, más de 5, vacío, duplicado interno.
 begin perform public.guardar_apodos(f,ca,toby,null,array['Pancho']);raise exception 'QA_0022_EN_USO';exception when raise_exception then if sqlerrm<>'APODO_EN_USO' then raise;end if;end;
 begin perform public.guardar_apodos(f,ca,toby,null,array['sofia']);raise exception 'QA_0022_NOMBRE';exception when raise_exception then if sqlerrm<>'APODO_ES_NOMBRE' then raise;end if;end;
 begin perform public.guardar_apodos(f,ca,toby,null,array['Francisco QA']);raise exception 'QA_0022_NOMBRE_INTEGRANTE';exception when raise_exception then if sqlerrm<>'APODO_ES_NOMBRE' then raise;end if;end;
 begin perform public.guardar_apodos(f,ca,toby,null,array['el hogar']);raise exception 'QA_0022_HOGAR_PALABRA';exception when raise_exception then if sqlerrm<>'APODO_INVALIDO' then raise;end if;end;
 begin perform public.guardar_apodos(f,ca,hog,null,array['Casita']);raise exception 'QA_0022_HOGAR';exception when raise_exception then if sqlerrm<>'PERSONA_INVALIDA' then raise;end if;end;
 begin perform public.guardar_apodos(f,ca,ajena,null,array['Aje']);raise exception 'QA_0022_PERSONA_AJENA';exception when raise_exception then if sqlerrm<>'PERSONA_INVALIDA' then raise;end if;end;
 begin perform public.guardar_apodos(f,cc,toby,null,array['Tobi']);raise exception 'QA_0022_FUGA';exception when raise_exception then if sqlerrm<>'FUERA_DE_FAMILIA' then raise;end if;end;
 begin perform public.guardar_apodos(f,ca,toby,null,array['a1','a2','a3','a4','a5','a6']);raise exception 'QA_0022_LIMITE';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 begin perform public.guardar_apodos(f,ca,toby,null,array[' Tobi']);raise exception 'QA_0022_ESPACIOS';exception when raise_exception then if sqlerrm<>'APODO_INVALIDO' then raise;end if;end;
 begin perform public.guardar_apodos(f,ca,toby,null,array['Tobi','tobí']);raise exception 'QA_0022_REPETIDO';exception when raise_exception then if sqlerrm<>'APODO_REPETIDO' then raise;end if;end;
 begin perform public.guardar_apodos(f,ca,toby,ia,array['Tobi']);raise exception 'QA_0022_AMBOS';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 begin perform public.guardar_apodos(f,ca,toby,null,array['!!']);raise exception 'QA_0022_SIMBOLOS';exception when raise_exception then if sqlerrm<>'APODO_INVALIDO' then raise;end if;end;
 -- Lista vacía borra los apodos.
 s:=public.guardar_apodos(f,ca,sofia,null,'{}'::text[]);
 if s<>'[]'::jsonb or exists(select 1 from public.apodos where persona_a_cargo_id=sofia) then raise exception 'QA_0022_VACIAR';end if;
 if exists(select 1 from public.actividad where familia_id=f and tipo='apodos_guardados' and en_actividad) or exists(select 1 from public.actividad where familia_id=g) then raise exception 'QA_0022_ACTIVIDAD';end if;
 raise notice 'QA 0022: clave, reemplazo, propios, unicidad, nombres reservados y aislamiento aprobados';
end $$;
rollback;
