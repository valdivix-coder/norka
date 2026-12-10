-- Solo PostgreSQL aislado. Nunca en el proyecto real.
begin;
set local role service_role;
do $$declare ca uuid;cb uuid;cc uuid;f uuid;g uuid;a uuid;b uuid;c uuid;t uuid;tg uuid;p uuid:=gen_random_uuid();r jsonb;begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA A') returning id into ca;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA B') returning id into cb;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA C') returning id into cc;
 f:=(public.crear_familia(ca,'QA resolver','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 g:=(public.crear_familia(cc,'QA ajena','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 select id into a from public.integrantes where familia_id=f and cuenta_id=ca;
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,cuota_objetivo,color,icono) values(f,cb,'otro','integrante','apoyo',null,'persona-2','inicial') returning id into b;
 select id into c from public.integrantes where familia_id=g and cuenta_id=cc;
 insert into public.tareas(familia_id,titulo,por_revisar,ejecutor_id) values(f,'QA resolver',false,a) returning id into t;
 insert into public.tareas(familia_id,titulo,por_revisar,ejecutor_id) values(g,'QA otra',false,c) returning id into tg;
 r:=public.proponer_objeto(f,ca,'tarea',t,0,b,p);
 if r->>'estado'<>'enviada' or (select ejecutor_id from public.tareas where id=t)<>a or (select revision from public.tareas where id=t)<>0 then raise exception 'QA_0016_ASIGNACION';end if;
 if public.proponer_objeto(f,ca,'tarea',t,0,b,p)<>r or public.proponer_objeto(f,ca,'tarea',t,0,b,gen_random_uuid())<>r then raise exception 'QA_0016_REINTENTO';end if;
 if (select count(*) from public.propuestas where tarea_id=t)<>1 or (select count(*) from public.actividad where objeto_id=p)<>1 then raise exception 'QA_0016_DUPLICADO';end if;
 begin perform public.proponer_objeto(f,cc,'tarea',t,0,b,gen_random_uuid());raise exception 'QA_0016_FUGA';exception when raise_exception then if sqlerrm<>'FUERA_DE_FAMILIA' then raise;end if;end;
 begin perform public.proponer_objeto(f,ca,'tarea',tg,0,b,gen_random_uuid());raise exception 'QA_0016_OBJETO_AJENO';exception when raise_exception then if sqlerrm<>'OBJETO_NO_DISPONIBLE' then raise;end if;end;
 begin perform public.proponer_objeto(f,ca,'tarea',t,0,c,gen_random_uuid());raise exception 'QA_0016_PARA_AJENO';exception when raise_exception then if sqlerrm<>'PARA_INVALIDO' then raise;end if;end;
 begin perform public.proponer_objeto(f,ca,'tarea',t,0,a,gen_random_uuid());raise exception 'QA_0016_AUTOPROPUESTA';exception when raise_exception then if sqlerrm<>'PARA_INVALIDO' then raise;end if;end;
 begin perform public.proponer_objeto(f,ca,'tarea',t,1,b,gen_random_uuid());raise exception 'QA_0016_REVISION';exception when raise_exception then if sqlerrm<>'CONFLICTO_REVISION' then raise;end if;end;
 raise notice 'QA 0016: aislamiento, revisión, idempotencia, sin asignación y una actividad aprobados';
end $$;
rollback;
