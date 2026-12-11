# 3.6 · Resolver: decisiones y evidencia

10-dic-2026. Base `fase-3` @ `d7c45500e333e83c97fcd39ff767733c461db425`. Encargo vigente: cerrar 3.6 primero e informar antes de solicitar continuar 3.7. No es un dictamen independiente del auditor.

## Alcance

Prompt maestro §6.3 y §13.3; guía Remo 4.0 §7.29, §9.2 y §12. Ruta `/familia/[familiaId]/resolver`, accesible desde Hoy. Cabecera y barra inferior generales ocultas; conserva el enlace Volver a Hoy. Cola personal de todas las tareas abiertas clasificadas, incluidas futuras y sin plazo, ordenada por fecha, hora e id. Sin plazo al final. El servidor obtiene cuenta desde la cookie y verifica pertenencia antes de leer. Los contactos se limitan a las responsabilidades referidas por esa cola. Máximo 1000 tareas: si se excede, muestra error, nunca un total incompleto.

Hecho y Posponer usan la RPC 0015 vigente. Posponer ofrece mañana, tres días y fecha elegida, conservando hora. Proponer usa 0016: destinatario activo explícito, no cambia ejecutor ni titular. Se admiten tareas o responsabilidades en ese puerto, pero 3.6 solo ofrece tareas. Las respuestas a propuestas pertenecen a 4.1. El cierre distingue hechas, pospuestas y propuestas; no llama hechas a las propuestas. Teléfono normalizado y enlace https sin credenciales; Pagar espera las fichas de 3.8, no se simula una operación financiera.

## Interacción y errores

Respuesta visual inmediata y Deshacer durante 5 s antes de enviar. Una acción siguiente confirma la anterior sin imponer cinco segundos de espera por tarjeta. Reintentar conserva el UUID de la propuesta. Una revisión vieja no pisa cambios; una cola de otra cuenta se rechaza aunque se haya cambiado la sesión. El enlace de salida espera a confirmar el cambio pendiente; si falla, conserva la revisión en pantalla. Al cerrar la pestaña se intenta enviar; los cambios aún no confirmados viven en la pestaña, como en 3.5. La cola persistente de operaciones es de fase 9: no se promete funcionamiento sin conexión de Resolver. Las tareas originales siguen guardadas en el servidor.

Gestos con bloqueo de eje de 10 px, exclusión de bordes de 24 px, derecha/izquierda al 40 % o 800 px/s, arriba a 120 px o 800 px/s; cancelación y multitáctil no ejecutan acciones. Botones equivalentes, foco en la tarea siguiente, estado anunciado, movimiento reducido, colores/tipos/iconos oficiales y Hecho lima. Se usa la ilustración oficial del estado vacío desde el servidor, sin enviar lectura de archivos al navegador.

## Migración 0016

`0016_proponer_objeto.sql`, SHA-256 `5b77ec5719a4a87035afbe98f52497c65b75ca1bf37a82372c1a9bdec8df81ad`. Aditiva: una función invoker, search_path vacío, permiso de ejecución solo service_role, sin políticas nuevas, DML previo ni cambios de contrato IA. Bloquea objeto y destinatario, comprueba familia/revisión/estado, reutiliza propuesta existente y deja una sola actividad. El UUID identifica el intento y la deduplicación también evita dos propuestas pendientes iguales al mismo destinatario. Un error aborta toda la llamada.

La propietaria autorizó las migraciones necesarias en su encargo del 10-dic-2026; la instrucción posterior limita esta entrega a 3.6. 0017 y toda la preparación de 3.7 permanecen fuera de esta rama y no se aplican. 0016 aplicada después de arnés, SQL y navegador en verde (ver evidencia de cierre abajo).

## Verificación

- Arnés local: 746/746 en el código final, TypeScript y ESLint sin errores.
- PostgreSQL 17 aislado: verificaciones anteriores y 0016 aprobadas; sin filas ni credenciales familiares reales.
- Navegador local: puntero bajo umbral, izquierda y arriba, botones, Deshacer sin envío, acciones consecutivas, propuesta sin asignación; 360 px claro/oscuro, axe 0 y errores JS 0. Evidencia: `resolver.json` y capturas en `NORKA_QA_OUT`. La CI conserva el artefacto.
- NO VERIFICADO: sensaciones hápticas y gestos de Safari en un iPhone físico. La emulación no los acredita. No bloquean este recorrido automatizado.
- No se llamó a Gemini, ni se cambiaron corpus, solicitudes, prompts, catálogo, 0010, main o Vercel de producción.

## Avance y continuidad

3.6 suma una tarea de fase 3, no un hito ponderado completo. Al cerrarse: 7/11 tareas de fase 3; avance acreditado 31 % (8/30). El grupo 3.5/3.6/3.7 solo llegará a 35 % después de terminar 3.7 y cumplir sus criterios. La preparación local de 3.7 está conservada en `ejecutor/fase3-3-7-reserva-2026-12-10` @ `99740c6`; es trabajo pendiente, no integrado ni aprobado. Se solicitará autorización para retomarla después de informar el cierre de 3.6. La reserva es local, sin publicar: no integrarla ni hacer cherry-pick completo, porque contiene un prototipo anterior de Resolver. Retomar 3.7 desde la fase-3 actual y revisar/reaplicar únicamente sus cambios.

## Vuelta atrás

Revertir los commits de 3.6 en una rama y probar antes de integrar. Retirar su enlace no elimina tareas, propuestas ni actividad. Dejar 0016 sin llamadas es suficiente; cualquier reversión DDL requiere un encargo específico. Nunca borrar propuestas ni reescribir la historia de fase-3.

## Evidencia de cierre · 10-dic-2026

Código `1c82c08f56a9496aaf902cc9b7045a43c9ae09aa`. Avance rápido de fase-3 desde `d7c4550` a ese código, sin fusiones ni cambios en main. CI y vista previa del código integrado comprobadas en verde; 3.6 cerrada. El registro documental final no cambia código ni SQL de 0016.

| Comprobación en rama ejecutora | Resultado |
| --- | --- |
| [Arnés 48665914032](https://github.com/valdivix-coder/norka/actions/runs/48665914032) | success; 745 pruebas |
| [SQL 48665914130](https://github.com/valdivix-coder/norka/actions/runs/48665914130) | success, incluida 0016 |
| [Navegador 48665913928](https://github.com/valdivix-coder/norka/actions/runs/48665913928) | success, recorrido completo con Resolver |
| Vercel `dpl_EyJXuL5jhQGvKVUE3RM9ksXUgL8e` | READY, SHA del código, rama ejecutora, target null |
| 0016, versión Supabase `20261210225052` | aplicación única con apply_migration, sin reformatear el archivo |
| Antes | `funcion_ausente=true`; historial anterior idéntico al comprobado |
| Después | verificación 0016 sin error; definer=false, anon=false, authenticated=false, service_role=true, search_path vacío |
| Cuerpo de la función | md5 `ad16517d9afb1b7e8a65a5aa1ed3361c`, idéntico al archivo |
| Asesores de seguridad | idénticos antes/después: 17 INFO (RLS sin políticas, cierre intencional al cliente) y 1 WARN preexistente (protección de contraseñas filtradas) |

Se consultaron solo historial y metadatos, sin seleccionar filas familiares. `0016_prueba.sql` se ejecutó únicamente en PostgreSQL aislado. No se ejecutó 0017.

[Resultados de navegador](evidencias-3-6/resolver.json) · [Oscuro, 360 px](evidencias-3-6/resolver-36-oscuro-360.png) · [Claro, 360 px](evidencias-3-6/resolver-36-claro-360.png). Todo es sintético. La CI conserva también su artefacto de navegador.

En 4.1 deberá verificarse de nuevo el estado vigente del objeto al responder a una propuesta; 0016 no implementa ni autoriza aceptarla automáticamente.

### Código integrado en fase-3: todas las comprobaciones en verde

- [Arnés 48666701153](https://github.com/valdivix-coder/norka/actions/runs/48666701153): success.
- [SQL 48666701178](https://github.com/valdivix-coder/norka/actions/runs/48666701178): success.
- [Navegador 48666701111](https://github.com/valdivix-coder/norka/actions/runs/48666701111): success.
- Vercel `dpl_E53ebyp3cvwpTrYbZeMUM4jf6dSM`: READY, SHA `1c82c08f56a9496aaf902cc9b7045a43c9ae09aa`, rama fase-3 y target null (vista previa).

**Resultado:** 3.6 cerrada; 7/11 tareas de fase 3. Se mantienen 31 % ponderado y 8/30 hitos. 3.7 no se acredita, no se integra y no se aplica su borrador 0017. Próximo paso: informar a la propietaria y solicitar permiso para retomar 3.7, conforme a su última instrucción.

### Ajuste final del eje del gesto

Código final `b73d9c035d25428ee993afe62924067b4e713c2f`, posterior a `1c82c08`. Se detectó un contraejemplo: empezar en horizontal y terminar en vertical podía cambiar la acción al soltar; también podía utilizar la velocidad del eje incorrecto. Se fija el eje después de los primeros 10 px y se evalúan distancia y velocidad exclusivamente sobre ese eje. Un gesto sin eje fijado no ejecuta nada. Pruebas: cinco contraejemplos del núcleo y recorrido real con puntero que cambia de dirección, sin abrir Proponer ni resolver la tarea.

- Arnés local final: **746/746**, tsc y ESLint verdes; build correcto.
- Rama ejecutora: [arnés 48667937084](https://github.com/valdivix-coder/norka/actions/runs/48667937084) y [navegador 48667937079](https://github.com/valdivix-coder/norka/actions/runs/48667937079), success.
- En fase-3, comprobación final: [arnés 48668772468](https://github.com/valdivix-coder/norka/actions/runs/48668772468), [navegador 48668772427](https://github.com/valdivix-coder/norka/actions/runs/48668772427). Ambos success, comprobados antes del commit documental.
- Vercel del ajuste integrado: `dpl_DXrYDR3oRMH1VQHFtmhxFdUovgNF`, READY, SHA b73d9c0, rama fase-3 y target null.
- 0016 no cambió: la huella, aplicación y evidencia SQL anteriores siguen vigentes. No hubo otra migración.

El registro documental posterior contiene únicamente documentación, imágenes sintéticas e historial de 0016. El cierre mantiene 31 % y 7/11 tareas, y espera autorización de la propietaria para retomar 3.7.
