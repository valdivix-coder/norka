-- Solo metadatos. En Supabase, tras 0018, se espera true|true (privilegios heredados que 0019 quita).
select has_table_privilege('service_role','public.pagos','UPDATE') as pagos_update_heredado,
 has_table_privilege('service_role','public.pagos','DELETE') as pagos_delete_heredado;
