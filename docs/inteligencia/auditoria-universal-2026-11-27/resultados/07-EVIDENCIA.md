# Evidencia reproducida el 5 de diciembre de 2026

## Revisiones y límites

- Repositorio valdivix-coder/norka. Base de código histórica bdccc7c092b074e150e23b3646a792126d8e0303. Rama de informes creada desde la entrega 1dda9d23d037b94e074599c2d2d2a83e14c2f6f8. La copia actual de 00/01 aclara ese punto de partida; la copia de 05 añade la advertencia sobre Web Speech.
- fase-2 verificada con git ls-remote en 0761f675a9992d788f4ac3702cc7bf26ad78af77. Laboratorio de diciembre y prompt maestro actualizados en ef051d654a79f95f243cc80fbb1a4f8770b877c1. C01 separado, evidencia desde 6bc4afd2d2732a216edd439f9f9bf65e8d69e3fb. El JSON incluye 11 intentos y 10 evaluaciones. Comparar cada campo base/c01 con esperado reproduce 4 y 9. Cero atribuciones inseguras anotadas para esos diez, cero casos mixtos medidos.
- No se hicieron peticiones a Gemini, consultas a familias, cambios de permisos, migraciones ni despliegues. Chromium usó servicios y reconocimiento simulados. Se recuperaron únicamente artefactos de desarrollo indicados en el manifiesto. No se abrió el conjunto ciego.

## Corridas locales

| Revisión | Comando o fuente | Resultado |
|---|---|---|
| bdccc7c | npm ci y npm run arnes, Node 24.22.3 | Generación de tipos, TypeScript, ESLint y 301/301 en 33 archivos |
| bdccc7c | vitest run --config evals/vitest.replay-v7-6.mts | 173 respuestas internas, 142 estrictas brutas, 155 con V7.4, 156 con V7.6. De las primeras 61: 50/55/55. Una mejora en run 46039721333, caso 10, brazo 7.5; cero empeoramientos del indicador estricto |
| bdccc7c | vitest run --config evals/vitest.revision-universal.mts | 105 capturas, 254 respuestas, 367 reconocidas, 274 listas, 93 por completar, 202 lotes, 274 confirmadas, 274 deshechas, cero pérdidas del original |
| bdccc7c | node scripts/auditar-aplicabilidad.mjs sobre el HTML recuperado | 13/367 acciones con cambios en la proyección; ocho cambios de tipo, cinco horas, dos recurrencias, tres beneficiarios, dos ámbitos y dos títulos. Los campos se solapan |
| bdccc7c | vitest run --config evals/vitest.congelacion-v7-3.mts | Huellas 7.3 verificadas. El test análogo V7.5 termina ENOENT por falta de CONGELACION-V7.5.json en esta revisión; no crear un manifiesto retrospectivo |
| bdccc7c | Sondas del informe técnico | 5/5 reproducen la distinción sí/si, ámbito de negación, verbos, sábado y falso positivo estricto |
| diciembre | Sondas de proyección | 3/3 reproducen importe tomado de otra cláusula, cita clasificada como pago y pérdida de hora sin fecha |
| ef051d6 | npm run arnes y npm run build | 356/356 en 43 archivos, tipos y linter correctos, compilación estándar Next 16.4.6 con Turbopack completa |
| ef051d6 | REMO_QA_CHROMIUM=/usr/bin/chromium bash tests/navegador/cierre-remo.sh | Chromium emulado 360 × 640. Paso 3 de 4, permiso simulado denegado y concedido al reintentar, cierre de la prueba de micrófono, selección de familia ficticia, mantener/soltar, anexar texto, cancelar sin perder el borrador, revisar y enviar evaluación simulada |
| bdccc7c | tests/navegador/laboratorio.py sobre el HTML real | Seis fuentes, selección parcial, edición, descarte, confirmación y undo, claro/oscuro y anchos 360/390/1280. Sin solicitudes externas ni errores JS. Chromium administrado bloquea file://; la prueba sirvió los mismos bytes en memoria bajo un origen de loopback mediante Playwright. La apertura directa desde Archivos en iPhone queda pendiente |

El primer intento con caché npm predeterminada carecía de permiso de escritura. El modo legacy-peer-deps omitió Vite. Se reinstaló con npm ci normal, caché en /tmp y versiones del lockfile. El primer arnés bajo sandbox obtuvo cinco fallos en anexos que lanzan Node; se reprodujo EPERM en un subproceso y la repetición con permiso de red para procesos locales completó ambas suites sin modificar expectativas. Un intento adicional con --webpack falló por selectores CSS globales preexistentes; el comando ordinario npm run build pasó.

## Reproducción sin proveedor

1. Obtener cinco ZIP de GitHub Actions: desarrollo 7.3 run 45994191002, artefacto 15194768714; desarrollo 7.4 run 46034647175, artefacto 15215444062; desarrollo 7.5 run 46037265864, artefacto 15217727699; resistencia run 46039721333, artefacto 15218619188; HTML run 46070603304, artefacto 15232343591. Extraer los JSON respectivamente en /tmp/replay-v73, /tmp/replay-v74, /tmp/replay-v75 y /tmp/replay-resistencia; extraer laboratorio-norka.html en /tmp/revision-replay. En esta repetición se utilizó la exportación final del HTML; el workflow original del motor utilizaba la exportación anterior.
2. En checkout temporal bdccc7c, ejecutar npm ci y npm run arnes. Para repetir cada configuración de Vitest de la tabla, usar ./node_modules/.bin/vitest y añadir --reporter=verbose --silent=false para imprimir los totales.
3. Copiar sondas.test.ts.txt a evals/sondas.test.ts en ese checkout desechable y ejecutar ./node_modules/.bin/vitest run evals/sondas.test.ts. Para diciembre usar sondas-laboratorio.test.ts.txt con nombre evals/sondas-laboratorio.test.ts. Las aserciones documentan defectos observados, no son expectativas de aceptación de una corrección futura.
4. Para recuento de V7.5 agrupar detalle de los JSON por version y sumar metricas.bruta/normalizada.estricta, audit.omitidas y audit.extras por captura válida. Desarrollo: V6 6/10 con 4 extras, V7.4 7/10 con 1 extra, V7.5 10/10 sin déficit/exceso. Resistencia: respectivamente 10/12 con un extra, 12/12 y 11/12 sin déficit/exceso. Bruta y normalizada coinciden en ambas muestras para estos indicadores. Inspección por texto y títulos de las 22 respuestas del brazo 7.5. El 503 recuperado de desarrollo carece de medición completa; los tokens y latencias archivados no son medidas del nuevo flujo de voz.
5. El corpus oficial tiene SHA-256 2f5872d1d911bf63ce81ff14e7103becac760b7790c13139310a296661736f16 y blob Git 8a1add2d3bda79cd82db2bfc9166a501aaec5ca6, igual al del manifiesto congelado 7.3. Se conserva la referencia histórica V6 agrupada 48/50. V7.6 individual oficial en el paquete: 0/50 ejecutadas. La diferencia hasta la puerta de 45 no se estima con los casos de desarrollo.

## Huellas SHA-256 de descargas

```text
34fa416cb303c1925c4b3ceabb0e954c917da51fbfef88f9993b8c5385df3cdd  15194768714.zip
9c62c975eafb197a06b4faa7bdf5630fbe7a393d3b6215a27705cf6e7407a3ad  15215444062.zip
a29242d8a79d4796a9177604143d09e2b808d1c1461b9ac6e0349eed496a81f1  15217727699.zip
61a1a7154d09981a5c797acceadc813e84dc0317ee9d70d5d4f4426836b052dc  15218619188.zip
9b5e93ea24e190074bee3428555af895aebdeaf2d853659ee98faaea305d3050  15232343591.zip
36e32e907138a09cfd8a92fd473810a56d12845e57e2093761a41dcaaf509a36  laboratorio-norka.html
```

**NO VERIFICADO:** voz acústica real, permisos persistentes Safari/iOS, 4G, lector físico, §12 en teléfono, ejecución oficial actual, nivel humano por evaluador, experimento ciego, latencia de una nueva candidata, autorización/privacidad para datos reales o efectos de fase 3. La identidad visual del cambio reutiliza el componente de producción y los tokens existentes. El PDF Remo 4.0 original no apareció en los archivos del repositorio ni en la búsqueda por nombre en Drive; queda pendiente su cotejo byte a byte.
