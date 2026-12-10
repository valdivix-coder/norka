-- Datos ficticios aislados; nunca ejecutar esta prueba en una familia real.
begin;
set local role service_role;
do $$
declare
 a uuid; b uuid; ca uuid; cb uuid; cc uuid; cd uuid; ia uuid; ib uuid; ic uuid; otro_hogar uuid;
 h uuid; h2 uuid; muerta uuid; r jsonb; repetido jsonb; original uuid; propuesta uuid;
 n uuid; cuenta integer; texto text;
begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()::text||'@example.invalid','QA A') returning id into ca;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()::text||'@example.invalid','QA B') returning id into cb;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()::text||'@example.invalid','QA C') returning id into cc;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()::text||'@example.invalid','QA D') returning id into cd;
 a:=(public.crear_familia(ca,'QA plantilla A','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 b:=(public.crear_familia(cb,'QA plantilla B','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 select id into ia from public.integrantes where familia_id=a and cuenta_id=ca;
 select id into ib from public.integrantes where familia_id=b and cuenta_id=cb;
 select id into h from public.personas_a_cargo where familia_id=a and tipo='hogar';
 select id into otro_hogar from public.personas_a_cargo where familia_id=b and tipo='hogar';
 insert into public.personas_a_cargo(familia_id,nombre,tipo,color,icono) values(a,'QA otra persona','hija_hijo','persona-2','inicial') returning id into h2;
 insert into public.personas_a_cargo(familia_id,nombre,tipo,color,icono,archivada_en) values(a,'QA archivada','hija_hijo','persona-2','inicial',now()) returning id into muerta;
 original:=gen_random_uuid();r:=public.activar_plantilla(a,ca,original,h,'hogar.aseo','Hogar','QA plantilla',null,15,null,'otro',ib);
 if r->>'estado'<>'activada' or (r->>'titular_id')::uuid<>ia or r->>'propuesta_id' is not null then raise exception 'QA_UNICO';end if;
 repetido:=public.activar_plantilla(a,ca,original,h,'hogar.aseo','Hogar','QA plantilla',null,15,null,null,null);
 if repetido<>r then raise exception 'QA_REINTENTO_UNICO';end if;
 repetido:=public.activar_plantilla(a,ca,gen_random_uuid(),h,'hogar.aseo','Hogar','QA plantilla',null,15,null,'yo',null);
 if repetido->>'estado'<>'duplicada' or (repetido->>'responsabilidad_id')::uuid<>original then raise exception 'QA_DUPLICADO';end if;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,cuota_objetivo,color,icono)
 values(a,cc,'otro','integrante','apoyo',null,'persona-2','inicial') returning id into ic;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,cuota_objetivo,color,icono,estado)
 values(a,cd,'otro','integrante','apoyo',null,'persona-2','inicial','retirado');
 r:=public.activar_plantilla(a,ca,gen_random_uuid(),h,'hogar.basura','Hogar','QA plantilla',null,15,null,'yo',null);
 if (r->>'titular_id')::uuid<>ia or r->>'propuesta_id' is not null then raise exception 'QA_YO';end if;
 n:=gen_random_uuid();r:=public.activar_plantilla(a,ca,n,h,'hogar.cocinar','Hogar','QA plantilla',null,15,null,'otro',ic);
 propuesta:=(r->>'propuesta_id')::uuid;
 if r->>'titular_id' is not null or propuesta is null then raise exception 'QA_OTRO_TITULAR';end if;
 if not exists(select 1 from public.propuestas where id=propuesta and familia_id=a and de_id=ia and para_id=ic and responsabilidad_id=n and tipo='nueva_responsabilidad' and estado='enviada') then raise exception 'QA_OTRO_PROPUESTA';end if;
 repetido:=public.activar_plantilla(a,ca,n,h,'hogar.cocinar','Hogar','QA plantilla',null,15,null,'otro',ic);
 if repetido<>r then raise exception 'QA_REINTENTO_PROPUESTA';end if;
 repetido:=public.activar_plantilla(a,ca,gen_random_uuid(),h,'hogar.cocinar','Hogar','QA plantilla',null,15,null,'otro',ic);
 if repetido->>'estado'<>'duplicada' or repetido->>'propuesta_id' is not null then raise exception 'QA_DUPLICADO_PROPUESTA';end if;
 r:=public.activar_plantilla(a,ca,gen_random_uuid(),h,'hogar.regar-plantas','Hogar','QA plantilla',null,15,null,'sin_titular',null);
 if r->>'titular_id' is not null or r->>'propuesta_id' is not null then raise exception 'QA_SIN_TITULAR';end if;
 insert into public.ambitos(familia_id,nombre,color,icono,orden,exige_plazo) values(b,'QA solo B','hogar','hogar',99,false);
 begin
  perform public.activar_plantilla(a,ca,gen_random_uuid(),h,'qa.modo','Hogar','QA plantilla',null,15,null,null,null);raise exception 'QA_NO_RECHAZO_MODO_REQUERIDO';
 exception when raise_exception then if sqlerrm<>'MODO_REQUERIDO' then raise;end if;end;
 begin
  perform public.activar_plantilla(a,ca,gen_random_uuid(),h,'qa.para-autor','Hogar','QA plantilla',null,15,null,'otro',ia);raise exception 'QA_NO_RECHAZO_PARA_INVALIDO';
 exception when raise_exception then if sqlerrm<>'PARA_INVALIDO' then raise;end if;end;
 begin
  perform public.activar_plantilla(a,ca,gen_random_uuid(),h,'qa.para-ajeno','Hogar','QA plantilla',null,15,null,'otro',ib);raise exception 'QA_NO_RECHAZO_PARA_INVALIDO';
 exception when raise_exception then if sqlerrm<>'PARA_INVALIDO' then raise;end if;end;
 begin
  perform public.activar_plantilla(a,ca,gen_random_uuid(),h,'qa.para-null','Hogar','QA plantilla',null,15,null,'otro',null);raise exception 'QA_NO_RECHAZO_PARA_INVALIDO';
 exception when raise_exception then if sqlerrm<>'PARA_INVALIDO' then raise;end if;end;
 begin
  perform public.activar_plantilla(a,ca,gen_random_uuid(),h,'qa.para-retirado','Hogar','QA plantilla',null,15,null,'otro',(select id from public.integrantes where familia_id=a and cuenta_id=cd));raise exception 'QA_NO_RECHAZO_PARA_INVALIDO';
 exception when raise_exception then if sqlerrm<>'PARA_INVALIDO' then raise;end if;end;
 begin
  perform public.activar_plantilla(a,ca,original,h2,'hogar.aseo','Hogar','QA plantilla',null,15,null,'yo',null);raise exception 'QA_NO_RECHAZO_ID_EN_USO';
 exception when raise_exception then if sqlerrm<>'ID_EN_USO' then raise;end if;end;
 begin
  perform public.activar_plantilla(a,ca,original,h,'qa.id-otro','Hogar','QA plantilla',null,15,null,'yo',null);raise exception 'QA_NO_RECHAZO_ID_EN_USO';
 exception when raise_exception then if sqlerrm<>'ID_EN_USO' then raise;end if;end;
 begin
  perform public.activar_plantilla(b,cb,original,otro_hogar,'hogar.aseo','Hogar','QA plantilla',null,15,null,'yo',null);raise exception 'QA_NO_RECHAZO_ID_EN_USO';
 exception when raise_exception then if sqlerrm<>'ID_EN_USO' then raise;end if;end;
 begin
  perform public.activar_plantilla(a,cb,gen_random_uuid(),h,'hogar.aseo','Hogar','QA plantilla',null,15,null,'yo',null);raise exception 'QA_NO_RECHAZO_FUERA_DE_FAMILIA';
 exception when raise_exception then if sqlerrm<>'FUERA_DE_FAMILIA' then raise;end if;end;
 begin
  perform public.activar_plantilla(a,ca,gen_random_uuid(),muerta,'hogar.aseo','Hogar','QA plantilla',null,15,null,'yo',null);raise exception 'QA_NO_RECHAZO_PERSONA_INVALIDA';
 exception when raise_exception then if sqlerrm<>'PERSONA_INVALIDA' then raise;end if;end;
 begin
  perform public.activar_plantilla(a,ca,gen_random_uuid(),otro_hogar,'hogar.aseo','Hogar','QA plantilla',null,15,null,'yo',null);raise exception 'QA_NO_RECHAZO_PERSONA_INVALIDA';
 exception when raise_exception then if sqlerrm<>'PERSONA_INVALIDA' then raise;end if;end;
 begin
  perform public.activar_plantilla(a,ca,gen_random_uuid(),h,'hogar.aseo','QA solo B','QA plantilla',null,15,null,'yo',null);raise exception 'QA_NO_RECHAZO_AMBITO_INVALIDO';
 exception when raise_exception then if sqlerrm<>'AMBITO_INVALIDO' then raise;end if;end;
 begin
  perform public.activar_plantilla(a,ca,gen_random_uuid(),h,'hogar.aseo','Hogar','',null,15,null,'yo',null);raise exception 'QA_NO_RECHAZO_DATOS_INVALIDOS';
 exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 begin
  perform public.activar_plantilla(a,ca,gen_random_uuid(),h,'hogar.aseo','Hogar','QA plantilla',null,null,null,'yo',null);raise exception 'QA_NO_RECHAZO_DATOS_INVALIDOS';
 exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 update public.responsabilidades set estado='archivada' where id=original;
 r:=public.activar_plantilla(a,ca,gen_random_uuid(),h,'hogar.aseo','Hogar','QA plantilla',null,15,null,'yo',null);
 if r->>'estado'<>'activada' or (r->>'responsabilidad_id')::uuid=original then raise exception 'QA_REACTIVACION';end if;
 r:=public.activar_plantilla(a,ca,gen_random_uuid(),h2,'hogar.aseo','Hogar','QA plantilla',null,15,null,'yo',null);
 if r->>'estado'<>'activada' then raise exception 'QA_OTRA_PERSONA';end if;
 if (select count(*) from public.responsabilidades where familia_id=a)<>6 then raise exception 'QA_RECUENTO_RESPONSABILIDADES';end if;
 if (select count(*) from public.propuestas where familia_id=a)<>1 then raise exception 'QA_RECUENTO_PROPUESTAS';end if;
 if (select count(*) from public.actividad where familia_id=a and tipo='responsabilidad_agregada' and en_actividad)<>6 then raise exception 'QA_RECUENTO_ACTIVIDAD';end if;
 if exists(select 1 from public.responsabilidades r where r.familia_id=a and
  (select count(*) from public.actividad ac where ac.familia_id=a and ac.objeto_id=r.id and ac.objeto_tipo='responsabilidad' and ac.en_actividad)<>1) then raise exception 'QA_UNA_ACTIVIDAD_POR_ALTA';end if;
 raise notice 'QA 0010: titular único, tres modos, propuestas, reintentos, duplicados, aislamiento, datos inválidos, archivo y actividad aprobados';
end $$;
-- M3: provocar un fallo de actividad y comprobar que la llamada no deja efectos parciales.
-- Todo objeto de esta comprobación desaparece con el rollback final; solo PostgreSQL aislado.
-- El propietario crea el disparador de QA; la activación que falla se ejecuta como service_role.
-- No se concede DDL al rol de servicio. El rollback quita el disparador y la función temporal.
reset role;
create function pg_temp.qa_0010_fallar_actividad() returns trigger language plpgsql set search_path='' as $$
begin raise exception 'QA_0010_FALLO_ACTIVIDAD'; end $$;
create trigger qa_0010_fallo before insert on public.actividad for each row execute function pg_temp.qa_0010_fallar_actividad();
set local role service_role;
do $$
declare ca uuid; cb uuid; f uuid; h uuid; destinatario uuid; n uuid:=gen_random_uuid();
begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()::text||'@example.invalid','QA atomicidad') returning id into ca;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()::text||'@example.invalid','QA propuesta atómica') returning id into cb;
 f:=(public.crear_familia(ca,'QA atomicidad','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 select id into h from public.personas_a_cargo where familia_id=f and tipo='hogar';
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,cuota_objetivo,color,icono)
 values(f,cb,'otro','integrante','apoyo',null,'persona-2','inicial') returning id into destinatario;
 begin
  perform public.activar_plantilla(f,ca,n,h,'hogar.aseo','Hogar','QA atomicidad',null,15,null,'otro',destinatario);
  raise exception 'QA_0010_NO_PROPAGO_ERROR';
 exception when raise_exception then
  if sqlerrm<>'QA_0010_FALLO_ACTIVIDAD' then raise;end if;
 end;
 if (select count(*) from public.responsabilidades where familia_id=f)<>0 or
    (select count(*) from public.propuestas where familia_id=f)<>0 or
    (select count(*) from public.actividad where familia_id=f)<>0 then raise exception 'QA_0010_EFECTO_PARCIAL';end if;
 raise notice 'QA 0010 atomicidad: error propagado, 0 responsabilidades, 0 propuestas y 0 actividad';
end $$;
reset role;
rollback;
