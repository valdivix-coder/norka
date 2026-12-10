# Historial de migraciones (proyecto norka, yplhlooidqzqhrjbwrdp)

| Archivo | Versión en Supabase | Aplicada | Cómo |
| --- | --- | --- | --- |
| 0001_cuentas_y_familias.sql | 20261121030000 | 21-nov-2026 | A mano en el editor SQL; registrada después en el historial sin repetir el SQL |
| 0002_personas_y_ambitos.sql | 20261121131915 | 21-nov-2026 | apply_migration, con autorización escrita de Simón |
| 0003_sesiones.sql | 20261124212830 | 24-nov-2026 | apply_migration, con autorización escrita de Simón |
| 0004_familias_e_invitaciones.sql | 20261125113029 | 25-nov-2026 | apply_migration, con autorización escrita de Simón |

| 0005_captura.sql | 20261126030716 | 26-nov-2026 | apply_migration; prueba con rollback y RPC de servidor |

| 0006_editar_captura.sql | 20261126031155 | 26-nov-2026 | apply_migration; prueba de revisión, autor y original con rollback |

| 0007_interpretacion.sql | 20261126145358 | 26-nov-2026 | apply_migration con autorización expresa; pruebas aisladas y en transacción con rollback; RLS y funciones verificadas |

| 0009_laboratorio_evaluaciones.sql | 20261203200738 | 3-dic-2026 | apply_migration con autorización expresa de Simón («te autorizo a implementar los cambios en Supabase», 17:06); probada antes en transacción con rollback (inserción, RLS activa, anon sin permiso) |

| 0010_activar_plantillas.sql | 20261210140731 | 10-dic-2026 | apply_migration con la autorización registrada de la propietaria y aprobación S-4 del auditor (SHA-256 e4b48209…2e80); antes 0/true/true; después aprobado |

La versión 20261121030000 de 0001 es una hora asignada al registrar (queda antes de 0002). Las migraciones nuevas se aplican con apply_migration y se guardan aquí con su versión.
