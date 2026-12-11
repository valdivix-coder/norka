-- O1 del dictamen S-6: atomicidad comprobable de activar_plantilla. Solo PostgreSQL aislado y desechable de la CI.
-- La llamada que falla va como SENTENCIA PROPIA (sin bloque exception que la envuelva) y el recuento se hace después.
-- Control negativo: una función de QA que traga el error SÍ deja huella con este mismo método,
-- lo que prueba que el método detecta efectos parciales. Funciones, disparador y tabla de QA se eliminan al final;
-- la familia ficticia queda en la base desechable de la CI.
\set ON_ERROR_STOP on
create table public.qa_0010_ids(clave text primary key, valor uuid);
do $$
declare ca uuid; cb uuid; f uuid; h uuid; d uuid;
begin
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()::text||'@example.invalid','QA atomicidad') returning id into ca;
 insert into public.cuentas(correo,nombre) values(gen_random_uuid()::text||'@example.invalid','QA atomicidad B') returning id into cb;
 f:=(public.crear_familia(ca,'QA atomicidad','otro','QA','corresponsable',null,null,null)->>'familia_id')::uuid;
 select id into h from public.personas_a_cargo where familia_id=f and tipo='hogar';
 insert into public.integrantes(familia_id,cuenta_id,rol_familiar,permiso,participacion,cuota_objetivo,color,icono)
  values(f,cb,'otro','integrante','apoyo',null,'persona-2','inicial') returning id into d;
 insert into public.qa_0010_ids values('familia',f),('cuenta',ca),('hogar',h),('para',d);
end $$;
create function public.qa_0010_falla() returns trigger language plpgsql as $$ begin raise exception 'QA_0010_FALLO_ACTIVIDAD'; end $$;
create trigger qa_0010_falla before insert on public.actividad for each row execute function public.qa_0010_falla();
create function public.qa_0010_no_atomica(p_familia uuid) returns void language plpgsql as $$
begin
 insert into public.responsabilidades(familia_id,persona_a_cargo_id,ambito_id,titulo)
  select p_familia,(select valor from public.qa_0010_ids where clave='hogar'),(select id from public.ambitos where familia_id=p_familia limit 1),'QA control negativo';
 -- Defecto deliberado: traga el fallo de la actividad y termina con éxito, dejando la responsabilidad a medias.
 begin
  insert into public.actividad(familia_id,actor_id,tipo,objeto_tipo,objeto_id) values(p_familia,gen_random_uuid(),'x','x',gen_random_uuid());
 exception when others then null; end;
end $$;
\set ON_ERROR_STOP off
-- Sentencias propias: deben fallar.
select public.activar_plantilla((select valor from public.qa_0010_ids where clave='familia'),(select valor from public.qa_0010_ids where clave='cuenta'),gen_random_uuid(),(select valor from public.qa_0010_ids where clave='hogar'),'hogar.aseo','Hogar','QA atomicidad',null,15,null,'otro',(select valor from public.qa_0010_ids where clave='para'));
\set ON_ERROR_STOP on
do $$
declare f uuid:=(select valor from public.qa_0010_ids where clave='familia');
begin
 if (select count(*) from public.responsabilidades where familia_id=f and titulo='QA atomicidad')<>0
  or (select count(*) from public.propuestas where familia_id=f)<>0
  or (select count(*) from public.actividad where familia_id=f)<>0 then raise exception 'QA_0010_EFECTO_PARCIAL';end if;
 raise notice 'QA 0010 atomicidad real: llamada fallida como sentencia propia, 0 responsabilidades, 0 propuestas y 0 actividad';
end $$;
-- Control negativo: la función defectuosa NO falla y deja una responsabilidad huérfana; el mismo método la detecta.
select public.qa_0010_no_atomica((select valor from public.qa_0010_ids where clave='familia'));
do $$
begin
 if (select count(*) from public.responsabilidades where titulo='QA control negativo')<>1 then raise exception 'QA_0010_CONTROL_NO_DETECTA';end if;
 raise notice 'QA 0010 control negativo: el método sí detecta un efecto parcial (1 fila huérfana en la función defectuosa)';
end $$;
delete from public.responsabilidades where titulo='QA control negativo';
drop trigger qa_0010_falla on public.actividad;
drop function public.qa_0010_no_atomica(uuid);
drop function public.qa_0010_falla();
drop table public.qa_0010_ids;
