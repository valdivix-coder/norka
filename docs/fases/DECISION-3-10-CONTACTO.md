# 3.10 · Contacto contextual · 11-dic-2026

Autorización textual de la propietaria: «Autorizo implementar 3.10 y luego 3.11, autorizo las migraciones necesarias y acepto las recomendaciones del modelo.»

Rige el orden posterior de su encargo: cerrar e informar 3.10 antes de pedir permiso para iniciar 3.11. No se inicia 3.11 con esta preparación.

Base remota comprobada: fase-3 @ 5deb66f1857adc02dea38dc88a6fb2a3314d6c1d. Directorio limpio independiente /workspace/remo-contacto, rama ejecutor/fase3-3-10-2026-12-11. Los cambios locales anteriores de 3.8 permanecen conservados en /workspace/remo-m y no se incorporan.

Fuentes leídas: AGENTS, AHORA, prompt §6.16 y §13.3, plan de avance y decisión final de 3.8; guía 4.0 §7.22, §7.23 y composición de hoja de persona §10.12. La corrección 0019 exige revocar privilegios heredados también a service_role.

## Preparación implementada, aún sin acreditar

Funciones puras para validar números internacionales y generar enlaces tel y wa.me sin el signo +, con codificación de todo el texto. Los mensajes viven en es-CL, fuera del núcleo. Pruebas por contexto perfil/tarea/propuesta, con y sin plazo, tildes, comillas y ausencia de teléfono. No envían mensajes ni hacen solicitudes externas.

## Pendiente para cerrar

Hoja y todos los accesos contextualizados; solicitud de teléfono con aviso en la app y límite semanal en la base; borrador 0020 y verificaciones aisladas, aplicación autorizada y permisos/cuerpos/asesores; navegador completo con capturas y accesibilidad; CI y Vercel verdes antes de integrar. El núcleo por sí solo NO termina 3.10. Se mantienen 35 %, 9/30 y 9/11 tareas de fase 3.

No hay migración aplicada ni cambios en main, fase-3, producción, corpus o IA. Vuelta atrás de esta preparación: retirar solo los archivos nuevos de contacto y la anotación; no borrar datos ni reescribir ramas. H-3.5-1 se conserva sin corregir.

## Verificación de esta preparación

Arnés local: 790/790 en 75 archivos; tipos y lint aprobados. No acredita todavía UI, base, navegador ni cierre de 3.10.

## Implementación completa en validación · 11-dic-2026

- Hoja de integrante desde los avatares de Familia: avatar de 56 px, nombre, rol, Llamar y WhatsApp juntos, en ese orden, íconos existentes llamar/enviar, sin logotipo ajeno. El avatar propio de cabecera conserva su acceso a Perfil según §6.16, con los mismos botones allí. Los avatares de personas a cargo conservan su ficha: no se pide teléfono a menores ni a personas sin cuenta.
- Detalles de tareas consultan ejecutor y titular vigentes, deduplicados, solo si son otras personas activas de esa familia. Incluyen el teléfono propio de la responsabilidad. Resolver reutiliza sus contactos de responsabilidad y añade el titular; las propuestas enviadas desde gestión y Resolver ofrecen el mensaje de propuesta.
- La identidad sale de la cookie y se compara con la cuenta de la pantalla. Pertenencia antes de leer o escribir; sin teléfonos en RPC de pedido, registros, IA o analítica. Enlaces explícitos: no se abre ni envía nada automáticamente.
- Pedido con UUID persistente por intento, revisado en base, bloqueo por familia y destinatario, FK compuestas y límite móvil de 168 horas por destinatario/familia, compartido por quienes piden, para evitar presión por múltiples remitentes. Un reintento exacto no agrega otro aviso. Con número existente no se emite pedido.
- Se crea el subconjunto compatible de avisos de §5.2 para pedir teléfono y mostrarlo al destinatario en Avisos, con enlace a su Perfil. No se adelantan respuestas de propuestas, Web Push ni otros avisos de fase 4.
- Permisos explícitos: revoke all también a service_role, luego únicamente SELECT/INSERT para tablas y EXECUTE de pedir_telefono. Sin UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER heredados; sin políticas cliente. Función invoker, search_path vacío. La tabla pedidos no contiene números.

0020 SHA-256 `3dc115bf48c2bc863fae89bf14f7cc304a4e4b85f82a19908a291095cd814d5a`. Antes real: avisos_ausente=true y pedidos_ausente=true; historial hasta 0019, sin leer filas familiares. Aplicación aún pendiente de CI verde. Se probaron privilegios por omisión de Supabase en PostgreSQL aislado: permisos, autor/destinatario, aislamiento, reintentos y vencimiento semanal en verde.

Arnés de implementación: **794/794**. Recorrido nuevo local: enlaces, pedido/reintento, aviso visible al destinatario, 360 px claro/oscuro, axe 0 y errores JS 0. Se ejecutó la suite completa local: se detiene en la prueba histórica de instalación PWA por `in-incognito` del Chromium local, sin cambiarla; la suite completa se exigirá en CI con su navegador fijado. H-3.5-1 no se modifica.

Se recuperaron 1 GB de temporales propios de navegador/venv al llenarse el disco; ningún archivo del repositorio ni dato familiar se eliminó. El directorio aislado usa dependencias del mismo lockfile mediante enlaces duros locales para permitir el build hermético de Next; no se agregaron dependencias del producto.

Pendiente de cierre: CI completa, aplicar/verificar 0020 (antes/después, md5, historial y asesores), avance rápido y CI de fase-3. Solo entonces 39 %, 10/30 hitos y 10/11 tareas. La 3.11 sigue sin iniciarse y necesita la respuesta posterior de la propietaria.
