-- Solo datos inventados; todo termina en rollback.
begin;set local role service_role;
do $$declare c uuid[]:='{}';x uuid;f uuid;g uuid;i uuid[];p jsonb;q uuid;q2 uuid;s jsonb;v text;n int;mal jsonb;begin
 for n in 1..5 loop insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA '||n) returning id into x;c:=c||x;end loop;
 f:=(public.crear_familia(c[1],'QA 0029','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 g:=(public.crear_familia(c[5],'QA 0029 ajena','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 for n in 2..3 loop insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,cuota_objetivo,color,icono) values(f,c[n],'otro','integrante','corresponsable',0,'persona-'||n,'inicial');end loop;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,color,icono) values(f,c[4],'otro','integrante','apoyo','persona-4','inicial');
 update public.integrantes set creado_en=now()+array_position(c,cuenta_id)*interval '1 minute' where familia_id=f;
 perform public.repartir_cuotas(f);
 select array_agg(k.id order by array_position(c,k.cuenta_id)) into i from public.integrantes k where familia_id=f;
 p:=jsonb_build_object(i[1],50,i[2],30,i[3],20);q:=gen_random_uuid();

 -- 1. Datos inválidos, personas que no corresponden y quien no puede proponer.
 foreach mal in array array[jsonb_build_object(i[1],50,i[2],30,i[3],21),jsonb_build_object(i[1],50.5,i[2],29.5,i[3],20),jsonb_build_object(i[1],'50',i[2],30,i[3],20),
  jsonb_build_object(i[1],-10,i[2],90,i[3],20),jsonb_build_object(i[1],100),'{}'::jsonb,'[]'::jsonb] loop
  begin perform public.proponer_acuerdo(f,c[1],q,mal);raise exception 'QA_0029_DATOS %',mal;exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;
 end loop;
 foreach mal in array array[jsonb_build_object(i[1],50,i[2],50),jsonb_build_object(i[1],50,i[2],30,i[4],20)] loop
  begin perform public.proponer_acuerdo(f,c[1],q,mal);raise exception 'QA_0029_PERSONAS %',mal;exception when raise_exception then if sqlerrm<>'ACUERDO_VENCIDO' then raise;end if;end;
 end loop;
 begin perform public.proponer_acuerdo(f,c[1],q,jsonb_build_object(i[1],34,i[2],33,i[3],33));raise exception 'QA_0029_IGUAL';exception when raise_exception then if sqlerrm<>'SIN_CAMBIOS' then raise;end if;end;
 foreach x in array array[c[4],c[5]] loop
  begin perform public.proponer_acuerdo(f,x,q,p);raise exception 'QA_0029_QUIEN';exception when raise_exception then if sqlerrm<>'FUERA_DE_FAMILIA' then raise;end if;end;
 end loop;
 if exists(select 1 from public.acuerdos where familia_id=f) then raise exception 'QA_0029_EFECTO';end if;

 -- 2. Proponer no cambia nada todavía; repetir el envío no duplica; avisa solo a los demás corresponsables.
 s:=public.proponer_acuerdo(f,c[1],q,p);
 if s->>'estado'<>'enviado' or public.proponer_acuerdo(f,c[1],q,p)<>s then raise exception 'QA_0029_PROPONER';end if;
 if (select array_agg(cuota_objetivo order by array_position(i,id)) from public.integrantes where familia_id=f and participacion='corresponsable')<>array[34,33,33]::smallint[] then raise exception 'QA_0029_ANTES_DE_TIEMPO';end if;
 if (select count(*) from public.avisos where familia_id=f and tipo='acuerdo')<>2 or exists(select 1 from public.avisos where familia_id=f and tipo='acuerdo' and para_id in (i[1],i[4])) then raise exception 'QA_0029_AVISOS';end if;
 if public.leer_avisos(f,c[2])->'avisos'->0->>'tipo'<>'acuerdo' or public.leer_avisos(f,c[2])->'avisos'->0->'propuesta'<>'null'::jsonb then raise exception 'QA_0029_BANDEJA';end if;
 begin perform public.proponer_acuerdo(f,c[2],gen_random_uuid(),jsonb_build_object(i[1],40,i[2],40,i[3],20));raise exception 'QA_0029_DOS';exception when raise_exception then if sqlerrm<>'YA_HAY_UNO' then raise;end if;end;
 begin perform public.proponer_acuerdo(f,c[2],q,p);raise exception 'QA_0029_ID';exception when raise_exception then if sqlerrm<>'ID_EN_USO' then raise;end if;end;

 -- 3. Lectura: solo corresponsables de la familia.
 if (public.leer_acuerdo(f,c[1])->>'acepte')::boolean is not true or (public.leer_acuerdo(f,c[2])->>'acepte')::boolean is not false or public.leer_acuerdo(f,c[4]) is not null then raise exception 'QA_0029_LEER';end if;
 begin perform public.leer_acuerdo(f,c[5]);raise exception 'QA_0029_LEER_AJENA';exception when raise_exception then if sqlerrm<>'FUERA_DE_FAMILIA' then raise;end if;end;

 -- 4. Quién responde: el autor solo retira; los demás no retiran; un apoyo y otra familia, nada.
 begin perform public.responder_acuerdo(f,c[1],q,'aceptar');raise exception 'QA_0029_AUTOR';exception when raise_exception then if sqlerrm<>'ACUERDO_NO_ENCONTRADO' then raise;end if;end;
 begin perform public.responder_acuerdo(f,c[2],q,'retirar');raise exception 'QA_0029_RETIRAR';exception when raise_exception then if sqlerrm<>'ACUERDO_NO_ENCONTRADO' then raise;end if;end;
 begin perform public.responder_acuerdo(f,c[4],q,'aceptar');raise exception 'QA_0029_APOYO';exception when raise_exception then if sqlerrm<>'FUERA_DE_FAMILIA' then raise;end if;end;
 begin perform public.responder_acuerdo(g,c[5],q,'aceptar');raise exception 'QA_0029_CRUCE';exception when raise_exception then if sqlerrm<>'ACUERDO_NO_ENCONTRADO' then raise;end if;end;
 begin perform public.responder_acuerdo(f,c[2],q,'enviado');raise exception 'QA_0029_RESPUESTA';exception when raise_exception then if sqlerrm<>'DATOS_INVALIDOS' then raise;end if;end;

 -- 5. Rige solo cuando aceptan todos. Repetir la respuesta no hace nada dos veces.
 if public.responder_acuerdo(f,c[2],q,'aceptar')->>'estado'<>'enviado' or public.responder_acuerdo(f,c[2],q,'aceptar')->>'estado'<>'enviado' then raise exception 'QA_0029_UNA';end if;
 if (select cuota_objetivo from public.integrantes where id=i[1])<>34 then raise exception 'QA_0029_PARCIAL';end if;
 if public.responder_acuerdo(f,c[3],q,'aceptar')->>'estado'<>'vigente' or public.responder_acuerdo(f,c[3],q,'aceptar')->>'estado'<>'vigente' then raise exception 'QA_0029_VIGENTE';end if;
 if (select array_agg(cuota_objetivo order by array_position(i,id)) from public.integrantes where familia_id=f and participacion='corresponsable')<>array[50,30,20]::smallint[] then raise exception 'QA_0029_CUOTAS';end if;
 if (select count(*) from public.avisos where familia_id=f and tipo='acuerdo_vigente')<>2 or public.leer_acuerdo(f,c[1]) is not null then raise exception 'QA_0029_CIERRE';end if;
 begin perform public.responder_acuerdo(f,c[2],q,'declinar');raise exception 'QA_0029_TARDE';exception when raise_exception then if sqlerrm<>'YA_RESPONDIDO' then raise;end if;end;

 -- 6. Uno declina: no cambia nada, se avisa el resultado sin decir quién, y se puede proponer otro.
 q:=gen_random_uuid();perform public.proponer_acuerdo(f,c[2],q,jsonb_build_object(i[1],40,i[2],40,i[3],20));
 perform public.responder_acuerdo(f,c[1],q,'aceptar');
 s:=public.responder_acuerdo(f,c[3],q,'declinar');
 if s->>'estado'<>'declinado' or (select cuota_objetivo from public.integrantes where id=i[1])<>50 then raise exception 'QA_0029_DECLINAR';end if;
 if (select count(*) from public.avisos where familia_id=f and tipo='acuerdo_declinado' and de_id is null)<>2 then raise exception 'QA_0029_DISCRETO';end if;

 -- 7. Retirar archiva los avisos pendientes.
 q:=gen_random_uuid();perform public.proponer_acuerdo(f,c[1],q,jsonb_build_object(i[1],40,i[2],40,i[3],20));
 s:=public.responder_acuerdo(f,c[1],q,'retirar');
 if s->>'estado'<>'retirado' or exists(select 1 from public.avisos where objeto_id=q and archivado_en is null) then raise exception 'QA_0029_RETIRADO';end if;

 -- 8. Si cambian los corresponsables, lo que estaba en espera vence: no se aplica ni estorba al siguiente.
 q:=gen_random_uuid();perform public.proponer_acuerdo(f,c[1],q,jsonb_build_object(i[1],40,i[2],40,i[3],20));
 update public.integrantes set participacion='apoyo',cuota_objetivo=null where id=i[3];perform public.repartir_cuotas(f);
 if public.leer_acuerdo(f,c[2]) is not null or public.responder_acuerdo(f,c[2],q,'aceptar')->>'estado'<>'vencido' then raise exception 'QA_0029_VENCIDO';end if;
 if (select cuota_objetivo from public.integrantes where id=i[1])<>50 then raise exception 'QA_0029_VENCIDO_APLICO';end if;
 q:=gen_random_uuid();perform public.proponer_acuerdo(f,c[1],q,jsonb_build_object(i[1],60,i[2],40));
 update public.integrantes set participacion='corresponsable',cuota_objetivo=0 where id=i[3];perform public.repartir_cuotas(f);
 q2:=gen_random_uuid();perform public.proponer_acuerdo(f,c[1],q2,jsonb_build_object(i[1],60,i[2],40,i[3],0));
 if (select estado from public.acuerdos where id=q)<>'vencido' then raise exception 'QA_0029_REEMPLAZO';end if;
 raise notice 'QA 0029: acuerdo solo rige cuando todos aceptan';
end $$;rollback;
