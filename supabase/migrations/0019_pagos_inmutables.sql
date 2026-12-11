-- 3.8 · Corrige 0018 en Supabase: los privilegios por omisión del esquema public dan a service_role
-- todos los permisos sobre tablas nuevas, y 0018 solo otorgaba sin quitar. Aquí se deja exactamente
-- lo previsto: pagos solo se leen y se agregan; las fichas se leen, agregan y editan; nada se borra.
-- No cambia filas. En un PostgreSQL sin esos privilegios por omisión no tiene efecto.
revoke update, delete, truncate, references, trigger on public.pagos from service_role;
revoke delete, truncate, references, trigger on public.fichas_de_pago from service_role;

-- Vuelta atrás (solo con orden del auditor): grant update, delete on public.pagos to service_role; grant delete on public.fichas_de_pago to service_role;
