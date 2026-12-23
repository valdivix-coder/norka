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

| 0011_recurrencia.sql | 20261210160144 | 10-dic-2026 | apply_migration con la frase de la propietaria «Autorizo aplicar la migración 0011 de recurrencia en Supabase» y aprobación del auditor (SHA-256 16d4e70b…42ce); antes false/false/false/0; después aprobado; cuerpos md5 idénticos al archivo |

| 0012_proceso_diario.sql | 20261210160519 | 10-dic-2026 | apply_migration para cerrar la etapa C pedida por la propietaria (SHA-256 f1876e28…bdad); pg_cron 1.6.4 y dos trabajos 09:00/10:00 UTC; antes false/true; después aprobado. La CI aislada lo omite (sin pg_cron) |

| 0013_recordatorios.sql | 20261210172644 | 10-dic-2026 | apply_migration con la instrucción de la propietaria («estoy de acuerdo con crear y agregar la tabla… implementala»); SHA-256 4a377d6c…c4c8; antes false/false/0/true; después aprobado; md5 de los 3 cuerpos idénticos al archivo |

| 0014_proceso_diario_recordatorios.sql | 20261210172712 | 10-dic-2026 | apply_migration (misma instrucción); SHA-256 01da4f9b…b524; dos trabajos 09:05/10:05 UTC; ejecución real observada 17:29 UTC (trabajo temporal eliminado). La CI aislada lo omite (sin pg_cron) |

| 0008_resultados_interpretados.sql | 20261210190426 | 10-dic-2026 | apply_migration con la instrucción de la propietaria («autorizo… aplicar migraciones necesarias (revisa y ajusta el estado de la 0008)»); archivo sin cambios, SHA-256 05126cf4…bc0d; antes `nueva=true` y prerrequisitos presentes (actividad 6/6, propuestas 6/6); después: invoker, anon/authenticated sin permiso, service_role con permiso; md5 del cuerpo 9cd7159e… idéntico al archivo; asesores sin hallazgos nuevos. Queda fuera de orden numérico porque se aplicó después de 0014; la CI aislada ya la probaba sobre 0010–0014 |

| 0015_cambiar_tarea.sql | 20261210203536 | 10-dic-2026 | apply_migration con «Avanza con la 3.5, autorizo y apruebo recomendaciones»; archivo sin cambios, SHA-256 39e0042d…816d; antes `false/true/true/true`; después: invoker, search_path vacío, solo service_role; md5 del cuerpo 3158071c… idéntico al archivo; asesores sin hallazgos nuevos |

La versión 20261121030000 de 0001 es una hora asignada al registrar (queda antes de 0002). Las migraciones nuevas se aplican con apply_migration y se guardan aquí con su versión.

| 0016_proponer_objeto.sql | 20261210225052 | 10-dic-2026 | apply_migration con la autorización de la propietaria para las migraciones necesarias de 3.6; SHA-256 5b77ec57…f81ad; función ausente antes; después invoker, search_path vacío y execute solo service_role; pruebas solo en PostgreSQL aislado |

| 0017_edicion_familia.sql | 20261211045537 | 11-dic-2026 | apply_migration con autorización de la propietaria para terminar 3.7 y sus migraciones necesarias; SHA-256 048769f4be9d521e48ff560ebdd736315eb1229fcf45f68a72ec353fa3312d32; antes 0/true/true/0; después aprobado, ocho cuerpos md5 idénticos, invoker/search_path vacío/execute solo service_role. QA solo aislada; RLS cerrada para plantillas propias |

| 0018_fichas_de_pago.sql | 20261211062842 | 11-dic-2026 | apply_migration con la autorización vigente de migraciones para terminar la fase; SHA-256 f4b1aba4dac43c89ae3a0bb6aa018a95d2ed5fd25579d6c28fef6cdea090b439; antes true/true/true/0/true/true; cuatro cuerpos md5 idénticos, invoker, search_path vacío y execute solo service_role; la verificación posterior detectó UPDATE/DELETE heredados por service_role en pagos y se corrigió con 0019. QA solo aislada |

| 0019_pagos_inmutables.sql | 20261211063314 | 11-dic-2026 | apply_migration correctiva de 0018; SHA-256 49fc3276d9d9fa4cd3943259904a58a885b9e1124ceb7c689db1834b903884c4; antes true/true (privilegios por omisión de Supabase); después 0018_despues y 0019_despues sin error: pagos solo SELECT/INSERT, fichas sin DELETE. Control negativo reproducido en PostgreSQL aislado; la CI ahora simula esos privilegios por omisión |

| 0020_pedir_telefono.sql | 20261211173706 | 11-dic-2026 | apply_migration con autorización textual registrada en DECISION-3-10-CONTACTO; bytes exactos SHA-256 3dc115bf48c2bc863fae89bf14f7cc304a4e4b85f82a19908a291095cd814d5a. Antes true/true/true; después 0020_despues sin error, cuerpo md5 0ea518f07f16ee7926a1f54fc03bc435 idéntico al archivo, invoker/search_path vacío, EXECUTE solo service_role, tablas solo SELECT/INSERT y RLS cerrada. Asesores: dos INFO esperados adicionales, WARN previo sin cambios. QA exclusivamente aislada; sin filas familiares leídas |

| 0021_comprension_local.sql | 20261212061438 | 12-dic-2026 | apply_migration; «Autorizo aplicar la migración 0021», S-4 resuelta en ENCARGO-IA-V8 §6/§13. SHA-256 913a21d852acc1ae7c994aec3ecb295bcbad875d37f618c5ed41cf7be2077844. Antes 6/6 true; después sin error. Cuerpos md5: aplicar_comprension_local e28641407748ab2177defa70144b0a5e, ajustar_resultado 61441b78db6a36f121cb2859491ed4a4, olvidar_pistas 17b561828289efd013c7536af004e17c, idénticos al archivo; invoker/search_path vacío, EXECUTE solo service_role. QA CI 48940372401 success; no pruebas ni filas familiares reales. Asesores: INFO esperado pistas_ambito sin políticas; WARN anterior sin cambios |
| 0022_apodos.sql | 20261212061506 | 12-dic-2026 | apply_migration; «Autorizo aplicar la migración 0022», S-4 resuelta en ENCARGO-IA-V8 §6/§13. SHA-256 3e625da647855110a661e802890e5bdb927de305b905e55be9e2b710ea878c1e. Antes 4/4 true; después sin error. Cuerpos md5: clave_apodo a2b96a84be5dc50c8a977aca1b0930f0, guardar_apodos 781b2d887d399ef03a173fe5574cb2c5, idénticos al archivo; invoker/search_path vacío, EXECUTE solo service_role. QA CI 48940372401 success; no pruebas ni filas familiares reales. Asesores conjuntos: INFO 22 → 24 por pistas_ambito/apodos, WARN anterior sin cambios |
| 0023_comprension_quien_y_hora.sql | 20261214170312 | 14-dic-2026 | apply_migration con la instrucción de la propietaria («apruebo las modificaciones que consideres pertinentes… si quien da el texto… habla en primera persona, la tarea se le debería asignar a la persona que habla… completa la tarea como corresponda»). SHA-256 049b8ec9321d73cfde7f487ea7ea6216933efe1234dcd12d3942cc0a67022186. Antes 6/6 true y cuerpos md5 previos idénticos al repositorio (aplicar e2864140…, ajustar 61441b78…, generar cac059f5…, gestionar 9cd7159e…). Después 0023_despues sin error; cuerpos md5 aplicar_comprension_local 0fd23e1f9e508b1f3d650b32693a311f, ajustar_resultado bc86261bef1990709d674357a283742c, generar_tareas_recurrentes 8765bc3b7dafcf6d2b73743f2aeb7666, gestionar_resultados_interpretados fdea02509d212184b70dfcdea10367b7, idénticos al PostgreSQL aislado; invoker, search_path vacío, EXECUTE solo service_role. Compatible hacia atrás (el código 8.0 envía ejecutor null). QA 0023_prueba solo aislada; sin filas familiares leídas |
| 0024_examen_comprension.sql | 20261214201355 | 14-dic-2026 | apply_migration con la instrucción de la propietaria («Sí, construí el modo examen y avancemos con eso de la mejor forma posible»). SHA-256 bf980ffb41194a2b5f38760a5d52af35708983fbadb2e1345e151d54ad79cefb. Antes 5/5 true; después 0024_despues sin error; cuerpos md5 borrar_frase_examen 982102b51efa0851af81d02f8fe74ca6, cupo_examen d51f7da83de00a5d6652072b1e1472c2, guardar_frase_examen c2d3eb53c84a14ee38247f215a9f5c00, leer_examen bd1b547334742cc4584783c2e309ea5a, idénticos al PostgreSQL aislado; invoker, search_path vacío, EXECUTE solo service_role, tabla solo SELECT/INSERT/DELETE para service_role y RLS cerrada. QA 0024_prueba solo aislada; sin filas familiares leídas. Asesores: INFO 24 → 25 por examen_frases; WARN anterior sin cambios |


## 22-dic-2026 UTC · A5-2 · aplicación no confirmada, V-2 y S-4

Autorización de la propietaria, mensaje del 21-dic en Santiago: «Autorizo obligar la migración 0025 y en general autorizo obligar las migraciones hacia adelante porque tengo los permisos». En contexto se interpretó el error de dictado como aplicar 0025. Las migraciones siguientes conservan revisión del auditor y su alcance específico.

Antes de aplicar: historial hasta 0024 y 0025_antes con cinco true. Huella del texto enviado cd7d7b69c4b066b38cd51e450677c298b977704f421541ea428c8a887b43cf58, idéntica al archivo aprobado. Una sola llamada apply_migration, name 0025_examen_sello. El entorno de herramientas se reinició sin devolver su resultado. No se repitió la llamada.

Después del reinicio: list_migrations no incluye 0025; 0025_despues falló con QA_0025_FUNCION public.sellar_examen(uuid,uuid,text,jsonb). No hay aplicación confirmada. Detención V-2 y consulta S-4, sin reparación SQL ni reversión. No se ejecutó 0025_prueba en Supabase. Ninguna lectura ni conteo de tablas del examen. Sin Gemini ni datos reales. Avance 43 %, 11/30, 8/12. No avanzar A5-4. Próximo: auditor decide la recuperación; A5-3 permanece independiente, para otra respuesta. Reversión del registro documental por commit nuevo; ninguna reversión de base sin auditor.

Comprobación adicional de metadatos: tabla y cinco funciones de 0025 ausentes (6/6 true). Asesores antes del intento: 25 INFO esperados de RLS sin políticas y 1 WARN previo de protección de contraseñas filtradas desactivada. Sin cambios de configuración. La comprobación de asesores posterior de una migración aplicada queda pendiente, porque no existe aplicación confirmada.

| 0025_examen_sello.sql | 20261222015101 | 22-dic-2026 UTC | Autorización de la propietaria del 21-dic Santiago «Autorizo obligar la migración 0025», intención de aplicar confirmada por dictamen 41f8487. SHA-256 cd7d7b69c4b066b38cd51e450677c298b977704f421541ea428c8a887b43cf58. Intento 1 sin respuesta por reinicio, sin objetos ni historial. Intento 2 registrado e29bb57, previo LIMPIO y 5/5 true, apply_migration success, posterior APLICADA y _despues sin error. md5 prosrc: estado_sello_examen 4af54f416a6532e9c9616721bd902dd5; examen_frases_sellado af2a8aae58cd14b9bebba7a503762a29; leer_sello_examen 8e4a21467a17cd1655f5d0f4b147d9f4; retirar_examen 23f8882f5a62039629f950dec1dd75dc; sellar_examen 4ee91f9f29933fa9a6613d9ae39db2b7. Todos coinciden. Asesores: 25→26 INFO esperado por examen_sellos, mismo WARN previo. Sin filas del examen ni _prueba en Supabase. |

El registro anterior de aplicación no confirmada corresponde al intento 1 y se conserva como antecedente. La recuperación anterior queda resuelta con el intento 2.

| 0026_responder_propuestas.sql | 20261223094416 | 23-dic-2026 UTC | apply_migration, una sola llamada. Autorización de la propietaria: «Si», a la pregunta de hacer 4.1, incluido aplicar su cambio en la base de datos real. Revisión del auditor en DECISION-4-1-PROPUESTAS. SHA-256 b07eeec1241629115460c20e0589040114d3587bcca0216ae8af23fa868b9212. Antes 7/7 true; después 0026_despues sin error; md5 prosrc avisar_propuesta 610948ec71dbe331ce9c3fd9e4c52613, leer_avisos 1bf691cab3c8d2608d4aae79879d78e3, marcar_avisos bad64e0aeea04c21330951522980ae16, responder_propuesta 7a0b806b6d651955844060b6c2de2b26, idénticos al archivo; invoker, search_path vacío, EXECUTE solo service_role (el disparador, nadie). De `avisos` solo se actualizan leido_en y archivado_en. Asesores sin cambios: 26 INFO y 1 WARN previos. Pruebas solo en PostgreSQL aislado (CI de c9802ee); solo metadatos de producción |
