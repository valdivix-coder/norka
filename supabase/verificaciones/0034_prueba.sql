-- Solo datos inventados; todo termina en rollback.
begin;set local role service_role;
do $$declare c uuid[]:='{}';x uuid;f uuid;i uuid[];p jsonb;otro jsonb;q uuid;n int;d text;hoy date:=(now() at time zone 'America/Santiago')::date;begin
 for n in 1..2 loop insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA '||n) returning id into x;c:=c||x;end loop;
 f:=(public.crear_familia(c[1],'QA 0034','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,cuota_objetivo,color,icono) values(f,c[2],'otro','integrante','corresponsable',0,'persona-2','inicial');
 perform public.repartir_cuotas(f);
 select array_agg(k.id order by array_position(c,k.cuenta_id)) into i from public.integrantes k where familia_id=f;
 p:=jsonb_build_object(i[1],60,i[2],40);otro:=jsonb_build_object(i[1],55,i[2],45);

 -- 1. Lo mismo, recién declinado, descansa 30 días y dice desde cuándo. No crea nada ni avisa a nadie.
 q:=gen_random_uuid();perform public.proponer_acuerdo(f,c[1],q,p);perform public.responder_acuerdo(f,c[2],q,'declinar');
 select count(*) into n from public.avisos where familia_id=f;d:=null;
 begin perform public.proponer_acuerdo(f,c[1],gen_random_uuid(),p);raise exception 'QA_0034_INSISTE';
 exception when raise_exception then if sqlerrm<>'ACUERDO_EN_PAUSA' then raise;end if;get stacked diagnostics d=pg_exception_detail;end;
 if d is distinct from (hoy+30)::text then raise exception 'QA_0034_FECHA %',d;end if;
 if (select count(*) from public.acuerdos where familia_id=f)<>1 or (select count(*) from public.avisos where familia_id=f)<>n then raise exception 'QA_0034_EFECTO';end if;

 -- 2. Repetir el mismo envío sigue respondiendo lo que pasó con él.
 if public.proponer_acuerdo(f,c[1],q,p)->>'estado'<>'declinado' then raise exception 'QA_0034_REPETIDO';end if;

 -- 3. Quien declinó puede proponer ese mismo reparto: cambiar de opinión no es insistir.
 q:=gen_random_uuid();perform public.proponer_acuerdo(f,c[2],q,p);perform public.responder_acuerdo(f,c[2],q,'retirar');

 -- 4. Otro reparto se puede proponer enseguida. Retirarlo no lo pone a descansar.
 for n in 1..2 loop q:=gen_random_uuid();perform public.proponer_acuerdo(f,c[1],q,otro);perform public.responder_acuerdo(f,c[1],q,'retirar');end loop;

 -- 5. Día 29: todavía no. Día 30: sí.
 update public.acuerdos set cerrado_en=cerrado_en-interval '29 days' where familia_id=f and estado='declinado';
 begin perform public.proponer_acuerdo(f,c[1],gen_random_uuid(),p);raise exception 'QA_0034_DIA_29';exception when raise_exception then if sqlerrm<>'ACUERDO_EN_PAUSA' then raise;end if;end;
 update public.acuerdos set cerrado_en=cerrado_en-interval '1 day' where familia_id=f and estado='declinado';
 q:=gen_random_uuid();perform public.proponer_acuerdo(f,c[1],q,p);perform public.responder_acuerdo(f,c[2],q,'declinar');

 -- 6. Si después empezó a regir otro acuerdo, el reparto declinado antes ya se puede proponer.
 update public.acuerdos set cerrado_en=cerrado_en-interval '1 day' where familia_id=f and estado='declinado';
 q:=gen_random_uuid();perform public.proponer_acuerdo(f,c[1],q,otro);perform public.responder_acuerdo(f,c[2],q,'aceptar');
 if public.proponer_acuerdo(f,c[1],gen_random_uuid(),p)->>'estado'<>'enviado' then raise exception 'QA_0034_OTRO_RIGE';end if;
 raise notice 'QA 0034: el reparto idéntico descansa 30 días y nada más';
end $$;rollback;
