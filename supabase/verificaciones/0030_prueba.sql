-- Solo datos inventados; todo termina en rollback.
begin;set local role service_role;
do $$declare c uuid;f uuid;n int;v text[]:='{}';k text;begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA 1') returning id into c;
 f:=(public.crear_familia(c,'QA 0030','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 for n in 2..9 loop
  insert into public.cuentas(correo,nombre) values(gen_random_uuid()||'@example.invalid','QA '||n) returning id into c;
  insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,color,icono)
   values(f,c,'otro','integrante','apoyo',public.color_integrante(f),'inicial') returning color into k;v:=v||k;
 end loop;
 if (select color from public.integrantes where familia_id=f and permiso='administrador')<>'persona-7'
  or v<>array['persona-4','persona-5','persona-6','persona-8','persona-3','persona-2','persona-1','persona-7'] then raise exception 'QA_0030_ORDEN %',v;end if;
 -- Un color libre no ocupa ninguno de los sugeridos; el que se libera vuelve a ofrecerse.
 update public.integrantes set color='#1e90ff' where familia_id=f and color='persona-5';
 if public.color_integrante(f)<>'persona-5' then raise exception 'QA_0030_LIBRE';end if;
 raise notice 'QA 0030: orden, vuelta al inicio y color libre aprobados';
end $$;
rollback;
