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

La propietaria autorizó las migraciones necesarias en su encargo del 10-dic-2026; la instrucción posterior limita esta entrega a 3.6. 0017 y toda la preparación de 3.7 permanecen fuera de esta rama y no se aplican. Aplicación de 0016 condicionada a las pruebas y CI verdes; historial y resultados se incorporan al cerrar.

## Verificación

- Arnés local: 745/745, antes del último ajuste visual. Se vuelve a ejecutar antes del commit.
- PostgreSQL 17 aislado: verificaciones anteriores y 0016 aprobadas; sin filas ni credenciales familiares reales.
- Navegador local: puntero bajo umbral, izquierda y arriba, botones, Deshacer sin envío, acciones consecutivas, propuesta sin asignación; 360 px claro/oscuro, axe 0 y errores JS 0. Evidencia: `resolver.json` y capturas en `NORKA_QA_OUT`. La CI conserva el artefacto.
- NO VERIFICADO: sensaciones hápticas y gestos de Safari en un iPhone físico. La emulación no los acredita. No bloquean este recorrido automatizado.
- No se llamó a Gemini, ni se cambiaron corpus, solicitudes, prompts, catálogo, 0010, main o Vercel de producción.

## Avance y continuidad

3.6 suma una tarea de fase 3, no un hito ponderado completo. Al cerrarse: 7/11 tareas de fase 3; avance acreditado 31 % (8/30). El grupo 3.5/3.6/3.7 solo llegará a 35 % después de terminar 3.7 y cumplir sus criterios. La preparación local de 3.7 está conservada en `ejecutor/fase3-3-7-reserva-2026-12-10` @ `99740c6`; es trabajo pendiente, no integrado ni aprobado. Se solicitará autorización para retomarla después de informar el cierre de 3.6.

## Vuelta atrás

Revertir los commits de 3.6 en una rama y probar antes de integrar. Retirar su enlace no elimina tareas, propuestas ni actividad. Dejar 0016 sin llamadas es suficiente; cualquier reversión DDL requiere un encargo específico. Nunca borrar propuestas ni reescribir la historia de fase-3.
