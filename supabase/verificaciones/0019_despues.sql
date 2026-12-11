-- Solo metadatos. Termina sin error si pagos no se puede editar ni borrar y las fichas no se pueden borrar.
do $$
begin
 if has_table_privilege('service_role','public.pagos','UPDATE') or has_table_privilege('service_role','public.pagos','DELETE')
  or has_table_privilege('service_role','public.pagos','TRUNCATE') then raise exception 'QA_0019_PAGOS';end if;
 if has_table_privilege('service_role','public.fichas_de_pago','DELETE') or has_table_privilege('service_role','public.fichas_de_pago','TRUNCATE')
  then raise exception 'QA_0019_FICHAS';end if;
 if not (has_table_privilege('service_role','public.pagos','SELECT') and has_table_privilege('service_role','public.pagos','INSERT')
  and has_table_privilege('service_role','public.fichas_de_pago','UPDATE')) then raise exception 'QA_0019_FALTA_PERMISO';end if;
 raise notice 'QA 0019 después: pagos solo lectura y alta; fichas sin borrado';
end $$;
