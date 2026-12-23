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

## Migración aplicada y verificada · 11-dic-2026

0020 aplicada una sola vez mediante apply_migration, versión real **20261211173706**, después de las tres CI verdes en la rama: [arnés 48836877940](https://github.com/valdivix-coder/norka/actions/runs/48836877940), [SQL 48836877987](https://github.com/valdivix-coder/norka/actions/runs/48836877987), [navegador completo 48836877919](https://github.com/valdivix-coder/norka/actions/runs/48836877919). Vercel de rama dpl_75wxxBaEwgTXYVMVG4xVbP2aKNtF READY, SHA 44314990bed5c750d27dc74c3c4004fc0f345b82, target null.

Antes: avisos_ausente=true, pedidos_ausente=true, funcion_ausente=true; historial hasta 0019. Después: 0020_despues sin error; md5(prosrc) **0ea518f07f16ee7926a1f54fc03bc435** igual al archivo; prosecdef=false y search_path vacío. Se comprueban RLS sin políticas cliente, EXECUTE exclusivo de service_role y ausencia de UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER en las tablas. No se ejecutó 0020_prueba en el proyecto real.

Asesores de seguridad: [RLS sin políticas](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy) pasa de 20 a 22 INFO, exactamente avisos y pedidos_telefono cerradas por diseño; sin nuevas advertencias. Se conserva el WARN previo de [protección de contraseñas filtradas](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection), fuera de este alcance.

Capturas sintéticas y resultados: [oscuro 360 px](evidencia-3-10/contacto-oscuro-360.png), [claro 360 px](evidencia-3-10/contacto-claro-360.png), [axe y JS](evidencia-3-10/contacto.json). El recorrido completo de CI supera también la prueba histórica de PWA que el navegador local en incógnito no acredita.

NO VERIFICADO: apertura física de Teléfono/WhatsApp en iPhone y envío externo; comprobar opcionalmente tocando los enlaces en un teléfono de QA y revisando el borrador, sin necesidad de enviarlo. Los enlaces exactos se prueban automáticamente en todos los contextos; no se hicieron comunicaciones reales.

Vuelta atrás: retirar los accesos de contacto con un commit probado desde fase-3; conservar tablas, avisos y pedidos para no perder historial ni romper idempotencia. Cualquier DDL de reversión sería una migración aditiva específica. Main, producción Vercel, prompts y corpus permanecen intactos.

## Cierre acreditado sobre fase-3 · 11-dic-2026

Avance rápido **5deb66f → 44314990bed5c750d27dc74c3c4004fc0f345b82**, sin fusión ni reescritura. En ese commit integrado: [arnés 48838385318](https://github.com/valdivix-coder/norka/actions/runs/48838385318) success (794/794); [SQL 48838385375](https://github.com/valdivix-coder/norka/actions/runs/48838385375) success; [navegador completo 48838385235](https://github.com/valdivix-coder/norka/actions/runs/48838385235) success. Vercel **dpl_A5hL9JMLdge6McmAzNkZctrR1njh** READY, fase-3, SHA integrado, target null, región gru1.

Criterios: enlaces exactos en cada contexto con tildes/comillas y sin plazo; alternativa sin teléfono; pedido/aviso idempotentes y límite semanal en SQL; aislamiento y sesión; ambos botones con íconos existentes y sin marca ajena; recorrido 360 px claro/oscuro axe 0 JS 0; migración aplicada y verificada; suite completa e integración verdes. **3.10 cerrada; hito transversal 3.4 acreditado (+4): 39 %, 10/30 hitos (3 + 9×4), 10/11 tareas de fase 3**. No representa porcentaje total del producto. 3.11 no se inicia hasta la respuesta de la propietaria al informe.

Registro final solo documental, historial y capturas; antes del commit se repitió npm run arnes: 76 archivos y 794 pruebas aprobadas, tipos y lint en verde. Sin modificaciones posteriores de código ni SQL aplicado.

## Precisión del límite semanal y mensaje desde una tarea · 23-dic-2026 (B5 del dictamen S-8, A5-7)

- **El límite de 1 pedido de número por semana se cuenta por destinatario** dentro de cada familia, sin importar quién lo pida. Así nadie recibe varios pedidos en la misma semana. Ya funcionaba así desde la 0020; aquí queda escrito.
- **Plazo legible.** El mensaje dice «20 de diciembre», no «2026-12-20». Se resuelve en `src/lib/contacto.ts`, para todas las pantallas.
- **Teléfono de la propia tarea** (pediatra, colegio): «Hola, te escribo por “[título]” ([plazo]).». El título ya no se usa como nombre.
