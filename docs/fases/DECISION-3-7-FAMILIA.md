# 3.7 · Familia y ficha · 11-dic-2026

## Alcance y autorización

La propietaria autorizó continuar hasta terminar 3.7, aceptó las recomendaciones y las migraciones necesarias el 11-dic-2026. Rama independiente `ejecutor/fase3-3-7-2026-12-11`, base `22a3f096b41269628d35d58eb7ec472fdab2e2ad`. La reserva local anterior no se integra: se recuperaron sus piezas de 3.7 y se revisaron contra el cierre vigente de 3.6. Esta es una revisión técnica del ejecutor, no un dictamen independiente del auditor.

Fuentes: prompt maestro §6.4, §6.11 y §13.3; guía gráfica 4.0, especialmente §2.5, §7 y §10.12. Sin dependencias, proveedores, gastos, cron ni cambios de inteligencia. Main y producción de Vercel quedan intactos.

## Resultado implementado

- Familia: anillos y acceso a cada ficha, integrantes y acceso a Ajustes. Ficha: avance, ámbitos, próximo plazo, asignación, responsabilidades y tareas; cumpleaños y días restantes.
- Edición de un valor por vez en una hoja, sin hojas anidadas. Crear tareas, responsabilidades y plantillas propias en contexto. Esfuerzo inicial **Sin esfuerzo (null)**, opciones de la guía y Otro. Recurrencias incompletas se conservan; no se inventan fechas. Cambiar recurrencia afecta nuevas tareas y conserva las ya creadas.
- Asignarse o dejar la propia asignación sin titular; proponer a otra persona sin apropiarse de su consentimiento. Ventana de Deshacer de 5 s antes de enviar propuestas. Pausa, archivo y descarte con Deshacer; recuperación desde Ajustes durante 720 horas. Archivos históricos sin fecha se muestran como tales: no se fabrica una fecha de archivo.
- Ámbitos propios: agregar, nombre, color, icono, orden y archivo. No se archiva un ámbito con responsabilidades no archivadas. Identidad canónica independiente del nombre visible: renombrar Hogar no rompe ni captura las plantillas oficiales. Plantillas propias separadas del catálogo oficial congelado, activación idempotente y duplicados visibles.
- Correcciones O2–O4 de 3.1: pertenencia dentro del manejo de errores, precarga de activas y nueva elección ante errores deterministas de titular; UUID conservado ante respuesta incierta.

## Seguridad y datos

Acciones de servidor: cuenta de cookie comparada con la cuenta esperada, pertenencia antes de leer/escribir, DTO estricto sin campos de otra familia y RPC con clave de servicio solo en servidor. Adaptadores verifican familia, id, revisión y valores confirmados; JSONB se compara sin depender del orden de claves. Sin respuestas de éxito ficticias ante fallo de red.

0017 añade metadatos de archivo y ámbito canónico, tabla privada de plantillas familiares y RPC de edición/recuperación/activación propia. RLS sin políticas públicas y funciones SECURITY INVOKER con search_path vacío, execute solo service_role. Bloqueo por familia, control de revisión, FK compuestas e idempotencia protegen aislamiento y concurrencia. La generación recurrente excluye personas y ámbitos archivados sin borrar tareas anteriores.

La migración rellena exclusivamente la nueva columna `ambitos.nombre_base` a partir de los ocho nombres canónicos; no cambia sus nombres visibles ni elimina filas. No se inspeccionan filas familiares reales: antes y después se usan agregados y metadatos. QA SQL con cuentas `@example.invalid` solo en PostgreSQL aislado y rollback, nunca en Supabase real.

## Validación y evidencia

Local: arnés 764/764, tipos y lint; build Next; SQL completo equivalente al flujo aislado (incluido control negativo de atomicidad); recorrido Familia/ficha/Ajustes y recuperación, 12 combinaciones 360/390 px × claro/oscuro con 0 violaciones axe, texto al 200 % sin desborde y 0 errores JS. [Resultado y capturas sintéticas](evidencia-3-7/familia-gestion.json). La prueba de recuperación espera la confirmación del servidor y la retirada de la fila antes de comprobar Deshacer, evitando confundir una fila anterior aún visible durante refresh con el estado final.

Huella SHA-256 de 0017: `048769f4be9d521e48ff560ebdd736315eb1229fcf45f68a72ec353fa3312d32`. Pendiente registrar CI remota y aplicación real. No acreditar 35 % hasta integrar con comprobaciones verdes.

## Límites

Las pruebas de interfaz emulan REST con datos sintéticos; SQL aislado prueba las restricciones reales. No sustituyen VoiceOver/iPhone físico ni certifican latencia. Tratamientos y otras fechas quedan en sus fases, no se simulan. Se conserva H-3.5-1 de duración de animaciones compartidas para 9.1. La respuesta de guardado de metadatos depende de confirmación del servidor; no se acredita rendimiento optimista integral. Máximo 1000 filas por lectura: el adaptador rechaza desbordes en vez de mostrar totales incompletos.

## Vuelta atrás

Retirar la interfaz mediante commit probado y avance hacia delante; conservar plantillas, responsabilidades, actividad y metadatos. No ejecutar drops ni borrar filas. Cualquier reversión de esquema necesita una nueva migración revisada que restaure las funciones previas sin pérdida. La migración 0017 no se reaplica. Ninguna solicitud de examen, prompt, corpus, catálogo oficial ni migración 0001–0016 se modifica.

### Regresión detectada y corregida

Navegador remoto 48715934459 falló al exigir Compras en Familia. Se restituye la lista de ámbitos activos y se conserva la navegación inferior de la ficha; no se alteran las pruebas históricas. La guía reserva la pantalla sin barra para Resolver, no para esta ficha. El commit fallido no se integra ni se usa como puerta de aplicación.
