-- 5.1 · Fechas clave, guiones y sugerencias (prompt maestro §5.2 y §6.9). Aditiva: no cambia ni borra filas existentes.
-- La fecha de un cumpleaños vive solo en la persona: aquí se guarda qué plan le toca y si está activa.
create table public.guiones(
 id uuid primary key default gen_random_uuid(),familia_id uuid not null references public.familias(id),
 clave text,nombre text not null check(btrim(nombre)<>'' and char_length(nombre)<=80),
 tipo_de_fecha_clave text not null check(tipo_de_fecha_clave in ('cumpleanos','celebracion','periodo_escolar','propia')),
 aparece_dias integer not null check(aparece_dias between 1 and 180),
 revision bigint not null default 0 check(revision>=0),creado_en timestamptz not null default now(),
 unique(familia_id,id),unique(familia_id,clave));
create table public.guion_pasos(
 id uuid primary key default gen_random_uuid(),familia_id uuid not null,guion_id uuid not null,
 titulo text not null check(btrim(titulo)<>'' and char_length(titulo)<=200),
 dias_antes integer not null check(dias_antes between 0 and 180),ambito_id uuid not null,
 minutos_estimados integer check(minutos_estimados between 0 and 2147483647),orden integer not null,
 -- El paso va solo si alguien de la familia va al colegio («¿pide traje?»).
 solo_colegio boolean not null default false,
 foreign key(familia_id,guion_id) references public.guiones(familia_id,id),
 foreign key(familia_id,ambito_id) references public.ambitos(familia_id,id));
create index guion_pasos_guion on public.guion_pasos(familia_id,guion_id,orden);
create table public.fechas_clave(
 id uuid primary key default gen_random_uuid(),familia_id uuid not null references public.familias(id),
 tipo text not null check(tipo in ('cumpleanos','celebracion','periodo_escolar','propia')),
 clave text,titulo text check(btrim(titulo)<>'' and char_length(titulo)<=80),
 persona_a_cargo_id uuid,integrante_id uuid,
 regla jsonb check(regla->>'tipo' in ('fija','domingo','pascua','ingresada')),
 fecha_inicio date,fecha_fin date,activa boolean not null default true,guion_id uuid,
 revision bigint not null default 0 check(revision>=0),creado_en timestamptz not null default now(),
 unique(familia_id,id),unique(familia_id,clave),unique(persona_a_cargo_id),unique(integrante_id),
 foreign key(familia_id,persona_a_cargo_id) references public.personas_a_cargo(familia_id,id),
 foreign key(familia_id,integrante_id) references public.integrantes(familia_id,id),
 foreign key(familia_id,guion_id) references public.guiones(familia_id,id),
 check(case when tipo='cumpleanos' then num_nonnulls(persona_a_cargo_id,integrante_id)=1 and num_nonnulls(clave,titulo,regla,fecha_inicio)=0
  else num_nonnulls(persona_a_cargo_id,integrante_id)=0 and num_nonnulls(titulo,regla)=2 end),
 check((tipo in ('celebracion','periodo_escolar'))=(clave is not null)),
 check(fecha_fin is null or (tipo='periodo_escolar' and fecha_inicio is not null and fecha_fin>=fecha_inicio)));
create table public.sugerencias(
 id uuid primary key default gen_random_uuid(),familia_id uuid not null references public.familias(id),
 regla text not null check(regla in ('R1','R2','R3','R4','R5','R6','R7','R8','R9','R10','R11','R12','R13','R14')),
 -- «pregunta_fecha»: la pregunta del colegio y su plan son la misma regla, el mismo objeto y el mismo año.
 objeto_tipo text not null check(objeto_tipo in ('fecha_clave','pregunta_fecha','responsabilidad','tarea','ficha_de_pago','persona_a_cargo','integrante')),
 objeto_id uuid not null,
 -- Año de la fecha clave, no del día en que aparece.
 anio integer check(anio between 2000 and 2200),
 texto text not null check(btrim(texto)<>''),motivo text not null check(btrim(motivo)<>''),
 estado text not null default 'nueva' check(estado in ('nueva','aceptada','aplazada','descartada')),
 mostrar_desde date not null,veces_aplazada smallint not null default 0 check(veces_aplazada between 0 and 2),
 respondida_por uuid,respondida_en timestamptz,creado_en timestamptz not null default now(),
 unique(familia_id,id),unique nulls not distinct(familia_id,regla,objeto_tipo,objeto_id,anio),
 foreign key(familia_id,respondida_por) references public.integrantes(familia_id,id));

alter table public.guiones enable row level security;
alter table public.guion_pasos enable row level security;
alter table public.fechas_clave enable row level security;
alter table public.sugerencias enable row level security;
revoke all on public.guiones,public.guion_pasos,public.fechas_clave,public.sugerencias from public,anon,authenticated,service_role;
grant select,insert,update on public.guiones,public.fechas_clave,public.sugerencias to service_role;
grant select,insert,update,delete on public.guion_pasos to service_role;

-- Las 8 celebraciones, los 3 períodos escolares y los 13 guiones de §6.9. Repetirla no duplica ni pisa lo que la familia cambió.
create function public.sembrar_anticipacion(p_familia uuid) returns void
language plpgsql security invoker set search_path='' as $$
declare g jsonb;nuevo uuid;con_hijos boolean;
 catalogo constant jsonb:=$json${
 "guiones":[
  {"clave":"cumpleanos_hija_hijo","nombre":"Cumpleaños de hija o hijo","tipo":"cumpleanos","aparece":37,"pasos":[
   [30,"Decidir cómo celebrar y cuánto gastar",20,"Hogar"],[21,"Lista de invitados y enviar invitaciones",30,"Hogar"],
   [14,"Reservar el lugar o definir que es en casa",20,"Hogar"],[10,"Comprar el regalo",45,"Compras"],
   [7,"Encargar la torta",15,"Compras"],[5,"Comprar cotillón y decoración",40,"Compras"],
   [2,"Compras de comida",60,"Compras"],[1,"Preparar y decorar",60,"Hogar"]]},
  {"clave":"cumpleanos_adulto","nombre":"Cumpleaños de integrante o de adulto dependiente","tipo":"cumpleanos","aparece":21,"pasos":[
   [14,"Elegir y comprar el regalo",45,"Compras"],[7,"Organizar la celebración o reservar",20,"Hogar"],[0,"Saludar",5,"Hogar"]]},
  {"clave":"cumpleanos_mascota","nombre":"Cumpleaños de mascota","tipo":"cumpleanos","aparece":10,"pasos":[[7,"Comprar un premio",15,"Compras"]]},
  {"clave":"ano_nuevo","nombre":"Año Nuevo","tipo":"celebracion","aparece":10,"pasos":[
   [7,"Definir dónde y con quién se pasa",15,"Hogar"],[2,"Compras",60,"Compras"]]},
  {"clave":"pascua","nombre":"Pascua de Resurrección","tipo":"celebracion","aparece":14,"pasos":[
   [10,"Comprar huevitos",20,"Compras"],[1,"Preparar la búsqueda",20,"Hogar"]]},
  {"clave":"dia_de_la_madre_y_del_padre","nombre":"Día de la Madre y Día del Padre","tipo":"celebracion","aparece":14,"pasos":[
   [10,"Regalo o detalle",30,"Compras"],[5,"Definir el plan o reservar",15,"Hogar"]]},
  {"clave":"dia_del_nino","nombre":"Día del Niño","tipo":"celebracion","aparece":14,"pasos":[
   [10,"Regalo o detalle",30,"Compras"],[3,"Definir el plan del día",15,"Hogar"]]},
  {"clave":"fiestas_patrias","nombre":"Fiestas Patrias","tipo":"celebracion","aparece":21,"pasos":[
   [14,"Revisar si el colegio pide traje o hay acto",15,"Colegio",true],[7,"Definir el plan",15,"Hogar"],[3,"Compras",60,"Compras"]]},
  {"clave":"halloween","nombre":"Halloween","tipo":"celebracion","aparece":21,"pasos":[
   [14,"Conseguir el disfraz",45,"Compras"],[3,"Comprar dulces",20,"Compras"]]},
  {"clave":"navidad","nombre":"Navidad","tipo":"celebracion","aparece":52,"pasos":[
   [45,"Lista de regalos y cuánto gastar",30,"Hogar"],[35,"Comprar los regalos",120,"Compras"],
   [20,"Armar el árbol y decorar",60,"Hogar"],[14,"Definir dónde y con quién se pasa",15,"Hogar"],
   [7,"Planificar la cena",20,"Hogar"],[3,"Compras de la cena",90,"Compras"],[1,"Envolver los regalos",45,"Hogar"]]},
  {"clave":"inicio_de_clases","nombre":"Inicio de clases","tipo":"periodo_escolar","aparece":37,"pasos":[
   [30,"Conseguir la lista de útiles",20,"Colegio"],[21,"Comprar los útiles",120,"Colegio"],
   [14,"Revisar y comprar uniforme",60,"Colegio"],[7,"Marcar ropa y útiles",45,"Colegio"],[1,"Dejar la mochila lista",15,"Colegio"]]},
  {"clave":"vacaciones_de_invierno","nombre":"Vacaciones de invierno","tipo":"periodo_escolar","aparece":28,"pasos":[
   [21,"Definir quién cuida cada día",30,"Hogar"],[14,"Inscribir en taller o armar panoramas",30,"Hogar"]]},
  {"clave":"vacaciones_de_verano","nombre":"Vacaciones de verano","tipo":"periodo_escolar","aparece":52,"pasos":[
   [45,"Definir quién cuida y si hay viaje",30,"Hogar"],[30,"Inscripciones y reservas",45,"Hogar"]]}],
 "fechas":[
  {"clave":"ano_nuevo","titulo":"Año Nuevo","guion":"ano_nuevo","regla":{"tipo":"fija","dia":1,"mes":1}},
  {"clave":"pascua","titulo":"Pascua de Resurrección","guion":"pascua","regla":{"tipo":"pascua"},"con_hijos":true},
  {"clave":"dia_de_la_madre","titulo":"Día de la Madre","guion":"dia_de_la_madre_y_del_padre","regla":{"tipo":"domingo","n":2,"mes":5}},
  {"clave":"dia_del_padre","titulo":"Día del Padre","guion":"dia_de_la_madre_y_del_padre","regla":{"tipo":"domingo","n":3,"mes":6}},
  {"clave":"dia_del_nino","titulo":"Día del Niño","guion":"dia_del_nino","regla":{"tipo":"domingo","n":2,"mes":8},"con_hijos":true},
  {"clave":"fiestas_patrias","titulo":"Fiestas Patrias","guion":"fiestas_patrias","regla":{"tipo":"fija","dia":18,"mes":9}},
  {"clave":"halloween","titulo":"Halloween","guion":"halloween","regla":{"tipo":"fija","dia":31,"mes":10},"con_hijos":true},
  {"clave":"navidad","titulo":"Navidad","guion":"navidad","regla":{"tipo":"fija","dia":25,"mes":12}},
  {"clave":"inicio_de_clases","titulo":"Inicio de clases","guion":"inicio_de_clases","regla":{"tipo":"ingresada"}},
  {"clave":"vacaciones_de_invierno","titulo":"Vacaciones de invierno","guion":"vacaciones_de_invierno","regla":{"tipo":"ingresada"}},
  {"clave":"vacaciones_de_verano","titulo":"Vacaciones de verano","guion":"vacaciones_de_verano","regla":{"tipo":"ingresada"}}]
 }$json$;
begin
 for g in select value from jsonb_array_elements(catalogo->'guiones') loop
  insert into public.guiones(familia_id,clave,nombre,tipo_de_fecha_clave,aparece_dias)
   values(p_familia,g->>'clave',g->>'nombre',g->>'tipo',(g->>'aparece')::int) on conflict(familia_id,clave) do nothing returning id into nuevo;
  if nuevo is not null then
   insert into public.guion_pasos(familia_id,guion_id,titulo,dias_antes,ambito_id,minutos_estimados,orden,solo_colegio)
    select p_familia,nuevo,p.value->>1,(p.value->>0)::int,
     coalesce((select a.id from public.ambitos a where a.familia_id=p_familia and a.nombre_base=p.value->>3),
      (select a.id from public.ambitos a where a.familia_id=p_familia order by a.archivada,a.orden,a.id limit 1)),
     (p.value->>2)::int,p.ordinality,coalesce((p.value->>4)::boolean,false)
    from jsonb_array_elements(g->'pasos') with ordinality p;
  end if;
 end loop;
 con_hijos:=exists(select 1 from public.personas_a_cargo where familia_id=p_familia and tipo='hija_hijo' and archivada_en is null);
 insert into public.fechas_clave(familia_id,tipo,clave,titulo,regla,guion_id,activa)
  select p_familia,u.tipo_de_fecha_clave,f->>'clave',f->>'titulo',f->'regla',u.id,con_hijos or not coalesce((f->>'con_hijos')::boolean,false)
  from jsonb_array_elements(catalogo->'fechas') f join public.guiones u on u.familia_id=p_familia and u.clave=f->>'guion'
  on conflict(familia_id,clave) do nothing;
 insert into public.fechas_clave(familia_id,tipo,persona_a_cargo_id,guion_id)
  select p_familia,'cumpleanos',p.id,u.id from public.personas_a_cargo p join public.guiones u on u.familia_id=p_familia
   and u.clave=case p.tipo when 'hija_hijo' then 'cumpleanos_hija_hijo' when 'mascota' then 'cumpleanos_mascota' else 'cumpleanos_adulto' end
  where p.familia_id=p_familia and p.tipo<>'hogar' on conflict(persona_a_cargo_id) do nothing;
 insert into public.fechas_clave(familia_id,tipo,integrante_id,guion_id)
  select p_familia,'cumpleanos',i.id,u.id from public.integrantes i join public.guiones u on u.familia_id=p_familia and u.clave='cumpleanos_adulto'
  where i.familia_id=p_familia on conflict(integrante_id) do nothing;
end $$;

-- Cada persona nueva trae su cumpleaños. La primera hija o hijo activa Pascua, Día del Niño y Halloween si nadie los tocó.
create function public.fecha_de_cumpleanos() returns trigger
language plpgsql security invoker set search_path='' as $$
declare plan text:='cumpleanos_adulto';
begin
 if tg_table_name='integrantes' then
  insert into public.fechas_clave(familia_id,tipo,integrante_id,guion_id)
   select new.familia_id,'cumpleanos',new.id,id from public.guiones where familia_id=new.familia_id and clave=plan;
 elsif new.tipo<>'hogar' then
  if new.tipo in ('hija_hijo','mascota') then plan:='cumpleanos_'||new.tipo;end if;
  insert into public.fechas_clave(familia_id,tipo,persona_a_cargo_id,guion_id)
   select new.familia_id,'cumpleanos',new.id,id from public.guiones where familia_id=new.familia_id and clave=plan;
  if new.tipo='hija_hijo' then
   update public.fechas_clave set activa=true where familia_id=new.familia_id and clave in ('pascua','dia_del_nino','halloween') and not activa and revision=0;
  end if;
 end if;
 return null;
end $$;
create trigger integrantes_fecha_cumpleanos after insert on public.integrantes for each row execute function public.fecha_de_cumpleanos();
create trigger personas_fecha_cumpleanos after insert on public.personas_a_cargo for each row execute function public.fecha_de_cumpleanos();

-- Mismo cuerpo de 0017, con la siembra al final.
create or replace function public.inicializar_familia() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.personas_a_cargo(familia_id,tipo,nombre,color,icono)
    values (new.id,'hogar','El hogar','ambito-hogar','puerta');
  insert into public.ambitos(familia_id,nombre,color,icono,orden,exige_plazo,nombre_base)
    select new.id, nombre, color, icono, orden, exige_plazo, nombre
    from (values
      ('Salud','ambito-salud','cruz',1,true),
      ('Colegio','ambito-colegio','birrete',2,true),
      ('Pagos y finanzas','ambito-pagos','tarjeta',3,true),
      ('Crianza diaria','ambito-crianza','corazon',4,false),
      ('Hogar','ambito-hogar','puerta',5,false),
      ('Mascotas','ambito-mascotas','huella',6,false),
      ('Trámites','ambito-tramites','documento',7,true),
      ('Compras','ambito-compras','bolsa',8,false)
    ) as iniciales(nombre,color,icono,orden,exige_plazo);
  perform public.sembrar_anticipacion(new.id);
  return new;
end;
$$;

-- R7 («lleva 3 días sin titular») necesita saber desde cuándo. Lo existente parte hoy; no se inventa una fecha anterior.
alter table public.responsabilidades add column titular_desde timestamptz not null default now();
create function public.anotar_cambio_titular() returns trigger
language plpgsql security invoker set search_path='' as $$
begin new.titular_desde:=now();return new;end $$;
create trigger responsabilidades_titular_desde before update on public.responsabilidades
 for each row when(new.titular_id is distinct from old.titular_id) execute function public.anotar_cambio_titular();

revoke all on function public.sembrar_anticipacion(uuid),public.fecha_de_cumpleanos(),public.anotar_cambio_titular() from public,anon,authenticated;
grant execute on function public.sembrar_anticipacion(uuid),public.fecha_de_cumpleanos(),public.anotar_cambio_titular() to service_role;

-- Familias que ya existen: reciben las mismas filas nuevas, sin tocar lo suyo.
do $$declare f uuid;begin for f in select id from public.familias loop perform public.sembrar_anticipacion(f);end loop;end $$;
-- Vuelta atrás: otra migración que quite los dos disparadores de cumpleaños, devuelva inicializar_familia a 0017 y borre estas 4 tablas y titular_desde.
