begin;set local role service_role;
do $$declare ca uuid;cb uuid;cc uuid;f uuid;g uuid;ia uuid;ib uuid;ic uuid;q uuid:=gen_random_uuid();s jsonb;begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA contacto A') returning id into ca;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA contacto B') returning id into cb;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA contacto C') returning id into cc;
 f:=(public.crear_familia(ca,'QA contacto','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 g:=(public.crear_familia(cc,'QA ajena contacto','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 select id into ia from public.integrantes where familia_id=f and cuenta_id=ca;select id into ic from public.integrantes where familia_id=g and cuenta_id=cc;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,color,icono) values(f,cb,'otro','integrante','apoyo','persona-2','inicial') returning id into ib;
 s:=public.pedir_telefono(f,ca,q,ib);if s->>'estado'<>'enviado' then raise exception 'QA_0020_ENVIO';end if;
 perform public.pedir_telefono(f,ca,q,ib);
 s:=public.pedir_telefono(f,ca,gen_random_uuid(),ib);if s->>'estado'<>'ya_pedido' then raise exception 'QA_0020_LIMITE';end if;
 if (select count(*) from public.avisos where familia_id=f)<>1 or (select count(*) from public.pedidos_telefono where familia_id=f)<>1 then raise exception 'QA_0020_DUPLICADO';end if;
 begin perform public.pedir_telefono(f,cc,gen_random_uuid(),ib);raise exception 'QA_0020_CUENTA_AJENA';exception when raise_exception then if sqlerrm<>'FUERA_DE_FAMILIA' then raise;end if;end;
 begin perform public.pedir_telefono(f,ca,gen_random_uuid(),ic);raise exception 'QA_0020_DESTINO_AJENO';exception when raise_exception then if sqlerrm<>'PARA_INVALIDO' then raise;end if;end;
 begin perform public.pedir_telefono(f,ca,q,ia);raise exception 'QA_0020_PROPIO';exception when raise_exception then if sqlerrm<>'PARA_INVALIDO' then raise;end if;end;
 perform set_config('qa.contacto_familia',f::text,true);perform set_config('qa.contacto_cuenta',ca::text,true);perform set_config('qa.contacto_para',ib::text,true);
end $$;
reset role;
update public.pedidos_telefono set creado_en=now()-interval '169 hours' where familia_id=current_setting('qa.contacto_familia')::uuid;
set local role service_role;
do $$declare s jsonb;begin
 s:=public.pedir_telefono(current_setting('qa.contacto_familia')::uuid,current_setting('qa.contacto_cuenta')::uuid,gen_random_uuid(),current_setting('qa.contacto_para')::uuid);
 if s->>'estado'<>'enviado' then raise exception 'QA_0020_NUEVA_SEMANA';end if;
 raise notice 'QA 0020: aislamiento, autor, destinatario, reintento y plazo semanal real aprobados';end $$;
rollback;
