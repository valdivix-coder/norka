-- Decisión de la propietaria (23-dic-2026): dos personas nuevas no quedan por defecto en rosa y celeste.
-- Requiere 0004. Reemplaza solo color_integrante: mismo contrato y permisos, otro orden. No modifica filas:
-- quien ya tiene color lo conserva hasta que lo cambie en su perfil.
create or replace function public.color_integrante(p_familia uuid) returns text
language plpgsql security invoker set search_path = '' as $$
declare k integer; total integer; orden constant integer[] := array[7,4,5,6,8,3,2,1];
begin
  foreach k in array orden loop
    if not exists (select 1 from public.integrantes where familia_id = p_familia and color = 'persona-' || k) then
      return 'persona-' || k;
    end if;
  end loop;
  select count(*) into total from public.integrantes where familia_id = p_familia;
  return 'persona-' || orden[(total % 8) + 1];
end;
$$;
