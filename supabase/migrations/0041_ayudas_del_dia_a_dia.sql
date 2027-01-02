-- 5.7 · Ayudas del día a día: reglas R5, R6, R7, R8, R9, R12 y R13 (§6.9). Requiere 0022, 0035 y 0036.
-- Aditiva: tres funciones nuevas. La base entrega hechos; qué se sugiere lo decide src/core/usecases/ayudas.ts. No modifica filas.
create function public.leer_ayudas(p_familia uuid,p_cuenta uuid) returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare yo uuid;hoy date:=(now() at time zone 'America/Santiago')::date;begin
 select id into yo from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo';
 if yo is null then raise exception 'FUERA_DE_FAMILIA';end if;
 return jsonb_build_object('yo',yo,
  'familia_creada',(select (creado_en at time zone 'America/Santiago')::date from public.familias where id=p_familia),
  'integrantes',coalesce((select jsonb_agg(jsonb_build_object('id',i.id,'nombre',c.nombre,'creada',(i.creado_en at time zone 'America/Santiago')::date,'sin_cumple',i.cumple_dia is null or i.cumple_mes is null) order by i.creado_en,i.id)
    from public.integrantes i join public.cuentas c on c.id=i.cuenta_id where i.familia_id=p_familia and i.estado='activo'),'[]'::jsonb),
  'personas',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'nombre',p.nombre,'creada',(p.creado_en at time zone 'America/Santiago')::date,'sin_cumple',p.cumple_dia is null or p.cumple_mes is null,
     'responsabilidades',(select count(*) from public.responsabilidades r where r.familia_id=p_familia and r.persona_a_cargo_id=p.id)) order by p.creado_en,p.id)
    from public.personas_a_cargo p where p.familia_id=p_familia and p.archivada_en is null and p.tipo<>'hogar'),'[]'::jsonb),
  -- R5 y R9: los pagos de los últimos 100 días, del más nuevo al más antiguo, con la responsabilidad del último.
  'fichas',coalesce((select jsonb_agg(jsonb_build_object('id',f.id,'nombre',f.nombre,'revision',f.revision,'monto_habitual',f.monto_habitual,'pagos',q.pagos,
     'responsabilidad',(select jsonb_build_object('id',r.id,'revision',r.revision) from public.pagos g join public.tareas t on t.familia_id=g.familia_id and t.id=g.tarea_id
       join public.responsabilidades r on r.familia_id=t.familia_id and r.id=t.responsabilidad_id and r.estado='activa' and r.recurrencia is null and r.ficha_de_pago_id=f.id
       where g.familia_id=p_familia and g.ficha_de_pago_id=f.id order by g.fecha desc,g.creado_en desc limit 1)) order by f.nombre,f.id)
    from public.fichas_de_pago f cross join lateral (select jsonb_agg(jsonb_build_object('monto',g.monto,'fecha',g.fecha,'plazo',t.plazo_fecha,'marcado_por',g.marcado_por) order by g.fecha desc,g.creado_en desc) pagos
      from public.pagos g join public.tareas t on t.familia_id=g.familia_id and t.id=g.tarea_id where g.familia_id=p_familia and g.ficha_de_pago_id=f.id and g.fecha>hoy-100) q
    where f.familia_id=p_familia and q.pagos is not null),'[]'::jsonb),
  -- R6: mismo título sin mayúsculas ni tildes, sin responsabilidad y sin una ya creada con ese nombre. La clave es estable para ese título.
  'repetidas',coalesce((select jsonb_agg(jsonb_build_object('id',x.id,'titulo',x.titulo,'veces',x.veces,'ultima',x.ultima,'ejecutor_id',x.ejecutor_id,'persona_id',x.persona_id,'ambito_id',x.ambito_id,'minutos',x.minutos) order by x.ultima desc,x.titulo)
    from (select md5(p_familia::text||public.clave_apodo(t.titulo))::uuid id,count(*) veces,max((t.cerrada_en at time zone 'America/Santiago')::date) ultima,
      (array_agg(t.titulo order by t.cerrada_en desc))[1] titulo,(array_agg(t.ejecutor_id order by t.cerrada_en desc))[1] ejecutor_id,(array_agg(t.minutos_estimados order by t.cerrada_en desc))[1] minutos,
      (array_agg(coalesce(p.id,h.id) order by t.cerrada_en desc))[1] persona_id,(array_agg(coalesce(a.id,b.id) order by t.cerrada_en desc))[1] ambito_id
     from public.tareas t left join public.personas_a_cargo p on p.familia_id=t.familia_id and p.id=t.persona_a_cargo_id and p.archivada_en is null
      left join public.personas_a_cargo h on h.familia_id=t.familia_id and h.tipo='hogar' left join public.ambitos a on a.familia_id=t.familia_id and a.id=t.ambito_id and not a.archivada
      left join public.ambitos b on b.familia_id=t.familia_id and b.nombre_base='Hogar' and not b.archivada
     where t.familia_id=p_familia and t.responsabilidad_id is null and t.estado='hecha' and not t.por_revisar and t.cerrada_en>now()-interval '30 days' and public.clave_apodo(t.titulo)<>''
     group by public.clave_apodo(t.titulo) having count(*)>=3) x
    where x.persona_id is not null and x.ambito_id is not null and not exists(select 1 from public.responsabilidades r where r.familia_id=p_familia and r.estado<>'archivada' and public.clave_apodo(r.titulo)=public.clave_apodo(x.titulo))),'[]'::jsonb),
  -- R7: la espera se cuenta desde que quedó sin titular o desde la última respuesta. Con una propuesta en curso, nada.
  'sin_titular',coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'titulo',r.titulo,'revision',r.revision,'desde',(greatest(r.titular_desde,u.ultima) at time zone 'America/Santiago')::date) order by greatest(r.titular_desde,u.ultima),r.id)
    from public.responsabilidades r join public.personas_a_cargo p on p.familia_id=r.familia_id and p.id=r.persona_a_cargo_id and p.archivada_en is null
    left join lateral (select max(o.respondida_en) ultima,bool_or(o.estado='enviada') espera from public.propuestas o where o.familia_id=r.familia_id and o.responsabilidad_id=r.id) u on true
    where r.familia_id=p_familia and r.estado='activa' and not r.por_revisar and r.titular_id is null and u.espera is not true),'[]'::jsonb),
  -- R8: veces que se pospuso, sin las que se deshicieron.
  'movidas',coalesce((select jsonb_agg(jsonb_build_object('id',t.id,'titulo',t.titulo,'revision',t.revision,'veces',v.veces,'ejecutor_id',t.ejecutor_id,'plazo_hora',to_char(t.plazo_hora,'HH24:MI')) order by t.plazo_fecha,t.id)
    from public.tareas t join (select z.objeto_id,count(*) veces from (select c.objeto_id,c.tipo,lead(c.tipo) over(partition by c.objeto_id order by c.creado_en,c.id) despues from public.actividad c
       where c.familia_id=p_familia and c.objeto_tipo='tarea' and c.tipo in ('tarea_pospuesta','tarea_restaurada','tarea_hecha','tarea_descartada')) z
      where z.tipo='tarea_pospuesta' and z.despues is distinct from 'tarea_restaurada' group by z.objeto_id having count(*)>=3) v on v.objeto_id=t.id
    where t.familia_id=p_familia and t.estado in ('pendiente','pospuesta') and not t.por_revisar
     and not exists(select 1 from public.propuestas o where o.familia_id=p_familia and o.tarea_id=t.id and o.estado='enviada')),'[]'::jsonb),
  'guardadas',coalesce((select jsonb_agg(jsonb_build_object('regla',s.regla,'objeto_id',s.objeto_id,'anio',s.anio,'estado',s.estado,'mostrar_desde',s.mostrar_desde,'veces_aplazada',s.veces_aplazada))
    from public.sugerencias s where s.familia_id=p_familia and s.regla in ('R5','R6','R7','R8','R9','R12','R13')),'[]'::jsonb));
end $$;

-- «Ahora no», «No sugerir esto» y, en R8, lo ya resuelto. Si otra persona respondió mientras tanto, no se pisa.
create function public.guardar_ayuda(p_familia uuid,p_cuenta uuid,p_regla text,p_objeto_tipo text,p_objeto_id uuid,p_anio integer,p_texto text,p_motivo text,
 p_estado text,p_mostrar_desde date,p_veces integer,p_veces_antes integer) returns jsonb language plpgsql security invoker set search_path='' as $$
declare yo uuid;s public.sugerencias%rowtype;begin
 select id into yo from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo';
 if yo is null then raise exception 'FUERA_DE_FAMILIA';end if;
 if p_objeto_id is null or p_veces_antes is null or p_estado is null or p_estado not in ('aceptada','aplazada','descartada')
  or not coalesce((p_regla,p_objeto_tipo) in (('R5','ficha_de_pago'),('R6','tarea'),('R7','responsabilidad'),('R8','tarea'),('R9','ficha_de_pago'),('R12','persona_a_cargo'),('R13','persona_a_cargo'),('R13','integrante')),false)
  or (p_anio is null)<>(p_regla in ('R12','R13')) then raise exception 'DATOS_INVALIDOS';end if;
 perform 1 from public.familias where id=p_familia for update;
 select * into s from public.sugerencias where familia_id=p_familia and regla=p_regla and objeto_tipo=p_objeto_tipo and objeto_id=p_objeto_id and anio is not distinct from p_anio;
 if (found and (s.estado in ('aceptada','descartada') or s.veces_aplazada<>p_veces_antes)) or (not found and p_veces_antes<>0) then raise exception 'SUGERENCIA_CAMBIO';end if;
 insert into public.sugerencias(familia_id,regla,objeto_tipo,objeto_id,anio,texto,motivo,estado,mostrar_desde,veces_aplazada,respondida_por,respondida_en)
  values(p_familia,p_regla,p_objeto_tipo,p_objeto_id,p_anio,p_texto,p_motivo,p_estado,p_mostrar_desde,p_veces,yo,now())
  on conflict(familia_id,regla,objeto_tipo,objeto_id,anio) do update set estado=excluded.estado,mostrar_desde=excluded.mostrar_desde,veces_aplazada=excluded.veces_aplazada,
   respondida_por=excluded.respondida_por,respondida_en=excluded.respondida_en;
 return jsonb_build_object('estado',p_estado);
end $$;

-- R13: completa un cumpleaños que falta. Nunca cambia uno que ya está.
create function public.completar_cumpleanos(p_familia uuid,p_cuenta uuid,p_objeto_tipo text,p_id uuid,p_dia integer,p_mes integer) returns jsonb language plpgsql security invoker set search_path='' as $$
declare rev bigint;begin
 if not exists(select 1 from public.integrantes where familia_id=p_familia and cuenta_id=p_cuenta and estado='activo') then raise exception 'FUERA_DE_FAMILIA';end if;
 if p_dia is null or p_mes is null or p_mes not between 1 and 12 or p_dia not between 1 and extract(day from make_date(2024,p_mes,1)+interval '1 month -1 day') then raise exception 'DATOS_INVALIDOS';end if;
 if p_objeto_tipo='persona_a_cargo' then
  update public.personas_a_cargo set cumple_dia=p_dia,cumple_mes=p_mes,revision=revision+1 where familia_id=p_familia and id=p_id and tipo<>'hogar' and archivada_en is null and (cumple_dia is null or cumple_mes is null) returning revision into rev;
 elsif p_objeto_tipo='integrante' then
  update public.integrantes set cumple_dia=p_dia,cumple_mes=p_mes,revision=revision+1 where familia_id=p_familia and id=p_id and estado='activo' and (cumple_dia is null or cumple_mes is null) returning revision into rev;
 else raise exception 'DATOS_INVALIDOS';end if;
 if rev is null then raise exception 'SUGERENCIA_CAMBIO';end if;
 return jsonb_build_object('revision',rev);
end $$;

do $$declare f text;begin foreach f in array array['leer_ayudas(uuid,uuid)','guardar_ayuda(uuid,uuid,text,text,uuid,integer,text,text,text,date,integer,integer)','completar_cumpleanos(uuid,uuid,text,uuid,integer,integer)'] loop
 execute 'revoke all on function public.'||f||' from public,anon,authenticated';execute 'grant execute on function public.'||f||' to service_role';end loop;end $$;
-- Vuelta atrás: dejar de llamar. Las respuestas guardadas no estorban.
