# remo · qué entiende, qué protege y qué falta demostrar

Corte del 21 de diciembre de 2026 UTC · [código publicado](https://github.com/valdivix-coder/norka/tree/c47efa0d1c91b5c44eb7311cf4ef2cc136658323) · [informe gráfico y lectura lineal](INFORME.html) · [plan de ejecución](../../PLAN-MEJORA-INTEGRAL.md) · [consulta](../../inteligencia/CONSULTAS-AUDITOR.md)

## Para escuchar en un minuto

La familia ya puede capturar por voz, corregir lo entendido, organizar tareas y registrar pagos. La inteligencia familiar suma 43 de 100 puntos. El trabajo técnico de la versión ocho lleva ocho entregas de doce. El producto está en la fase cuatro, Reparto. Quedan sus siete tareas principales. La primera decisión es proteger las frases del examen y garantizar que la medición cuente los errores que importan. El siguiente riesgo cotidiano es que dos instrucciones guardadas sin conexión lleguen en orden inverso, o que “mañana” cambie cuando vuelva la señal. Después conviene probar con lector de pantalla el recorrido entero, desde hablar hasta deshacer. No hace falta repetir las comprobaciones ya aprobadas de la tarjeta.

## Qué significan los porcentajes

| Medida y fuente | Resultado | Interpretación |
|---|---:|---|
| [Matriz de inteligencia](../../inteligencia/MATRIZ-30-HITOS.md) | 43/100 ponderado · 11/30, 36,7 % simple | 3 + 20 + 20 puntos. Seis hitos parciales y trece pendientes. Sin acreditaciones nuevas. |
| Líneas de esa matriz, en orden | 1/5, 5/5, 5/5, 0/5, 0/5, 0/5 | Evidencia del motor 20 %, revisión 100 %, centro de control 100 %, ampliaciones 0 %, interfaz universal 0 % acreditado con 2 parciales, confianza y piloto 0 % acreditado con 4 parciales. Los parciales no se suman. |
| [Acta V8](../../inteligencia/ACTA-V8.md) | 8/12, 66,7 % | V8-0 a V8-7 cerradas, A4 incluida. V8-8 y V8-11 parciales. V8-9 y V8-10 bloqueadas. |
| [Producto, §13](../../PROMPT-MAESTRO.md) | 3/10, 30 % de fases numeradas 1–10 aprobadas | Fase 0 de preparación excluida. Fases de tamaño desigual. No hay una ponderación oficial de toda la aplicación. |
| [Reparto](../../fases/FASE-4.md) | 0/7 tareas 4.1–4.7 cerradas | 4.0 de movimiento cerrada aparte. Existen propuestas y avisos parciales que se deben extender. |
| Navegación principal | 2/4, 50 % con flujo funcional | Hoy y Familia tienen operaciones. Equilibrio y Actividad devuelven estado vacío. Capturar es una acción central. Avisos ya muestra peticiones de teléfono. Ver `src/lib/rutas-recorrido.ts` y `src/components/familia/PantallaReal.tsx`, líneas 121–146. |
| Tarjeta y examen | 8/8, 100 % de combinaciones ensayadas | Dos recorridos por dos anchos por dos temas, axe sin infracciones en los pasos cubiertos y sin errores JS. Pendientes VoiceOver, dictado real y texto al 200 % en la versión de examen. |

## Diagnóstico reproducido del motor 8.1

Comparé por posición con las etiquetas históricas de desarrollo. Mismo contexto de la guarda oficial de desarrollo, sin pistas aprendidas. En las notas se espera persona y ámbito vacíos como en esa guarda. Una frase cuenta solo si coinciden todas sus acciones. Esta comparación describe la salida previa a la barrera. La barrera retuvo seis frases en una comprobación separada. No se simuló persistencia.

| Campo | Coincidencias incluyendo ausencias | Cuando la referencia pide un valor |
|---|---:|---:|
| Ámbito | 213/236 · 90,3 % | 206/226 · 91,2 % |
| Persona beneficiaria | 223/236 · 94,5 % | 178/188 · 94,7 % |
| Fecha | 224/236 · 94,9 % | 54/66 · 81,8 % |
| Hora | 230/236 · 97,5 % | 27/33 · 81,8 % |
| Tipo | 213/236 · 90,3 % | 213/236 · 90,3 % |

- Conteo correcto en 189/189. Coinciden los cuatro primeros campos en 152/189 frases (80,4 %). Sumando tipo, 142/189 (75,1 %), entre las múltiples 41/46 (89,1 %). Las otras 47 requieren análisis. Son medidas descriptivas sobre material conocido. Faltan título, monto, recurrencia, destinatario, intención y efecto final para hablar de comprensión completa. No extrapolar al uso real ni aplicar aquí la puerta oficial del 90 %.
- En 14 acciones etiquetadas como responsabilidad el motor preparó tarea. Doce conservan repetición pendiente y dos piden revisar. En nueve notas preparó tarea. La barrera detuvo cuatro, tres quedaron por revisar y dos pasaron sin esa marca (`desarrollo-v7-1-catalogo.json` n.º 8 y `desarrollo-v7-1.json` n.º 13, destinatarios fuera del catálogo, sin asignarles nada). Revisar intención frente a contrato actual antes de cambiar reglas o calificar regresión.
- En la guarda, cero discrepancias con valor emitido para persona, fecha u hora según sus contadores. Los huecos sí cuestan trabajo a la familia. La hora da 97,5 % incluyendo 203 ausencias correctas, pero faltaron seis de las 33 horas pedidas. Priorizar fecha y hora explícitas junto con las dudas de destinatario.
- La serie sintética conocida de 50 acertó conteo y cuatro campos en 53 acciones. Se ajustó el motor mirando esa serie. El 94 % de V6 (47/50, revisión de fase 2) y estas cifras de desarrollo pertenecen a conjuntos distintos. El resultado humano de V8 sigue sin medirse.

## Riesgos por orden de intervención

Prioridad 0 bloquea el uso de respuestas humanas fuera de su custodia. Prioridad 1 protege la fidelidad de la acción. Prioridad 2 mejora experiencia y operación. La evidencia corresponde al árbol publicado. Esta revisión funcional y defensiva no acredita ausencia de vulnerabilidades ni constata una filtración.

| ID y prioridad | Evidencia verificable | Consecuencia y control exigido |
|---|---|---|
| R1 · 0 · privacidad | `evals/planilla-corpus-v8.mjs` líneas 90–107 y 185–206. Una casa y un alias ficticios llegaron intactos con cero avisos. El CLI de `examen-a-corpus.mjs` escribe antes de la revisión y puede imprimir fragmentos en avisos. La guía pide revisión manual. | El nombre de una casa, el de un tercero o la combinación de fechas y parentescos puede identificar. Tratar el resultado como privado. Impedir salida automática, ocultar términos en logs y revisar antes de publicar o sellar. S-16 preventivo. |
| R2 · 0 · integridad | El conversor aceptó los 50 marcadores de prueba con reparto 20/15/15 de un único autor. Invertir el catálogo cambió el seudónimo del autor. `v8/exportar-examen.sql` ordena frases pero agrega el catálogo vigente sin orden global ni recorte histórico. | Cupos llenos no acreditan dos autores ni dictado. Un cambio de alias o integrante puede cambiar el contexto. Exigir dos participantes, constancia de modalidad, instantánea mínima y conversión determinista validada dos veces en simulación. |
| R3 · 0 · medición | `evals/medir-local-v8.eval.ts` evalúa cinco campos. Cambiar solo tarea por responsabilidad o crear por consultar dejó idéntico el resultado. Si faltaba una acción, el contador de coincidencia de cantidad bajó y se compararon cero acciones. No calcula los dos recuentos A4.8. | Una propuesta y una asignación pueden compartir persona. Separar rol, tipo e intención. Reportar omisiones, adicionales y no comparables, con denominador íntegro. Conservar la serie histórica. |
| R4 · 0 · decisiones incompatibles | `ENCARGO-IA-V8.md` V8-8 fija familia ficticia y día común. La decisión del 14-dic, el examen y formato 2 usan familia y fecha de cada autor. En la guía manual aparecen tres apodos, el conversor admite cinco. V8-10 exige vista previa y `DECISION-PUBLICACION.md` §7 excluye su uso para probar. | Consolidar en una adenda antes del sellado. La instrucción antigua no borra la decisión posterior. Dejar piloto apagado hasta resolver el entorno y consentimiento. |
| R5 · 1 · cola | `src/data/cola-capturas-web.ts` líneas 3–25 usa identificador aleatorio en la clave. Chromium aislado escribió 9, 2 y leyó 2, 9. La otra familia solo leyó 4. `tests/navegador/entendi.py` 279–314 fija identificadores crecientes. | La última tarjeta puede no ser la última captura. Mantener la prueba existente y agregar orden inverso, recarga y dos pestañas. Mantener separación por cuenta y familia. |
| R6 · 1 · reanudación | `CapturaPendiente` viaja sin día civil. `src/data/comprension-supabase.ts` línea 54 usa la fecha al interpretar. La misma frase con mañana produjo 16 y 17 de marzo al mover el día de referencia. `capturas.ts` línea 14 quita la entrada tras guardar, antes de interpretar el lote en `MarcoReal.tsx`. | Riesgo al cruzar medianoche o al cerrar entre guardado y comprensión. Demostrado el cambio de base temporal. Interrupción completa aún no reproducida. Conservar captura, reanudar por ID y mostrar revisión si falta referencia. No recuperar ajustes descartados por D3. |
| R7 · 1 · intención y voz | `barrera-captura.ts` reconoce una pregunta con signos. La misma consulta iniciada con “quién” sin signos pasó a tarea por revisar. Una petición cortés con signos quedó retenida como consulta. La guía del examen admite petición en forma de pregunta. | Distinguir consulta, petición y destinatario dudoso antes de producir efectos. No retirar la barrera en bloque. Las sondas adicionales muestran que una negación o rectificación interior puede no activar el motivo global. |
| R8 · 1 · acción financiera | `planSeguro` conservó 12.000 en la primera de dos acciones y descartó el importe con “y media”. `comprension-supabase.ts` 72–73 no manda ese monto al RPC, según D5. | El monto de la ficha es informativo. Mantener pago manual explícito. Vincular evidencia numérica a cada segmento antes de ampliar. Nunca confundir hablar de un pago con pagarlo. |
| R9 · 1 · accesibilidad | El examen tiene guía, avance, corrección por eliminación propia, controles por acción y hasta tres acciones. La validación obliga a una incluso para consultar. `src/data/voz-web.ts` usa reconocimiento del navegador. | Definir cómo representar cero efectos. Comprobar foco, recuperación tras error y lectura por voz sin forzar reescritura. Que la interpretación sea local no demuestra dónde se reconoce el audio. |
| R10 · 2 · contactos y voz | `ResolverFamilia.tsx` línea 216 entrega el título como nombre al teléfono de tarea y el plazo sin formatear. Observación B5 en el [dictamen S-8](../../fases/DICTAMEN-S8-PUERTA-FASE-3.md). | Usar fecha local, saludo genérico para teléfonos de tarea y borrador siempre revisable. Verificar enlace sin enviarlo. |
| R11 · 2 · continuidad | Las cabeceras de seguimiento reflejaban fechas diferentes. La ruta histórica aún anunciaba S-10 previo a A4. Las métricas solo cuentan ciertos eventos. | Registrar una sola fuente de decisiones, fecha y SHA por informe. Contar fallos por categoría sin nombres, texto ni ID. No atribuir satisfacción a la ausencia de ajustes. |

## Examen y laboratorio cumplen funciones diferentes

- **Examen.** 43/43 pruebas locales en tres archivos. Cuatro de cuatro combinaciones de interfaz en CI. Permite etiquetar desde cero sin predicción, medir dictado tal como llega y distinguir quién actúa de a quién beneficia. El medidor compara directamente 5 de 6 campos por acción (83,3 % de cobertura de campos), omite el acierto de tipo y no contrasta intención. La participación actual es desconocida. No inferir cero del acta anterior. Conservar lo escrito. Posponer exportación, sellado y medición hasta resolver R1–R4.
- **Laboratorio.** 86/86 pruebas en doce archivos. Sirve para comparar, observar correcciones, tiempos y custodia con material de desarrollo. Mostrar la predicción influye en la respuesta. No usar correcciones como verdad ciega ni transferir frases entre ambos conjuntos. `AHORA` documenta que sigue apagado en producción. Su uso actual y su beneficio real no se midieron. No habilitarlo para completar el examen.
- **Cómo medir utilidad después.** Examen = capturas con etiqueta humana coherente, revisada y protegida / 50, más desglose por grupo. Laboratorio = errores distintos reproducidos y resueltos sin regresión / errores distintos investigados, además de ajustes por captura y mediana de tiempo. Si no hay observaciones, decir “sin medición”. La proporción de pruebas aprobadas no mide utilidad percibida.

## Garantías y límites

La aplicación comprueba sesión, cuenta esperada y contexto en las acciones. La migración 0024 restringe privilegios, activa RLS, serializa el cupo por familia y limita lectura y borrado al autor. El agregado es familiar. Las métricas de comprensión usan categorías y conteos. En el arnés, 39/39 comprobaciones de sesión, aislamiento y métricas pasaron. Esto no cubre todos los permisos efectivos en producción. La reversión del examen debe preservar respuestas incluso si se retira el acceso. Una eliminación de tabla no sirve de reversión ordinaria.

NO VERIFICADO en esta auditoría — contenido o avance real del examen, estado efectivo de permisos, variables o retención, entregas externas, VoiceOver físico, comportamiento del proveedor de dictado, trabajo diario programado, tiempos en red móvil, restauración y rendimiento con carga real. El [plan](../../PLAN-MEJORA-INTEGRAL.md) asigna comprobaciones sin consultar filas familiares. No se utilizó proveedor de IA de la aplicación ni se hizo ninguna operación de base.

## Qué debería experimentar una persona que usa voz

Una captura explícita debe poder revisarse sin navegar módulo por módulo. Si hay tres acciones y una duda, anunciar “Tres acciones. Falta confirmar una hora”, permitir cambiar solo ese dato y volver a la misma ficha. Una propuesta debe anunciarse como propuesta. Un importe mencionado debe seguir siendo informativo. Ante negación o destinatario incierto, guardar sin producir el efecto discutido. Son objetivos propuestos, sujetos a texto aprobado y al contrato de cada operación.

La experiencia ya tiene dictado, vista previa, correcciones y deshacer. El siguiente salto medible es completar el recorrido sin mirar. En una familia ficticia probar hablar, detener, escuchar recuento, resolver una duda, interrumpir, volver y deshacer. Registrar segundos de habla, tiempo de la aplicación, número de gestos, cambios de foco inesperados y acciones omitidas. Repetir con teclado y VoiceOver. No puntuar la velocidad de escritura de la persona como latencia del sistema.

## Evidencia y reproducción

El [informe gráfico](INFORME.pdf) tiene tres páginas y etiquetas de accesibilidad. La versión HTML es autónoma y conserva el texto de cada dato fuera de la barra decorativa. Revisión local del informe en Chromium con axe, 360 y 390 px, ambos temas y texto raíz al 100 y al 200 %. Ocho combinaciones sin infracciones detectadas ni desplazamiento horizontal. Esta prueba del informe es distinta del recorrido de la aplicación. El uso físico de VoiceOver sigue pendiente.

- `main` y `fase-4` coincidían en `c47efa0d1c91b5c44eb7311cf4ef2cc136658323`. Vercel informó READY, producción, `gru1`, `norka-kappa.vercel.app` y `dpl_ByQ5aDfzV9Tg3Qt9sDvuaLHvMkKE` para ese mismo SHA.
- GitHub en ese SHA, intento uno y éxito en [arnés de fase](https://github.com/valdivix-coder/norka/actions/runs/49548539756), [navegador de fase](https://github.com/valdivix-coder/norka/actions/runs/49548539944) y [arnés de main](https://github.com/valdivix-coder/norka/actions/runs/49550713382). Registro del trabajo 152556225187 con `ENTENDI_APROBADO`, `EXAMEN_APROBADO`, `SEMANA_UI_APROBADA` y fin del arnés completo. 22 guiones de recorrido. SQL aislado [0023](https://github.com/valdivix-coder/norka/actions/runs/49347915285) y [0024](https://github.com/valdivix-coder/norka/actions/runs/49387678066) en verde. Sin cambios posteriores en `supabase/` hasta la base. Se leyó esa evidencia, no se volvió a ejecutar la suite remota.
- Local con Node 24.22.3, dependencias instaladas del mismo archivo de bloqueo. `npm run arnes` aprobado, 98 archivos, 1.135 pruebas. Los subconjuntos anteriores se solapan con el total. Repetir por separado desde la raíz de la rama de auditoría, con Chromium y Playwright locales. La sonda de Node carga solo la función pura de medición antes del registro del examen. El control de cupos usa marcadores numerados en memoria. El navegador intercepta todas las peticiones de la página. Ninguna sonda abre datos humanos.
```sh
npm run arnes
node node_modules/vitest/vitest.mjs run tests/arnes/entender-cl-corpus.test.ts --silent=false
node node_modules/vitest/vitest.mjs run --config evals/vitest.sintetico-v8.mts --silent=false
node node_modules/vitest/vitest.mjs run tests/arnes/examen tests/arnes/planilla-corpus-v8
node node_modules/vitest/vitest.mjs run tests/arnes/laboratorio-
node node_modules/vitest/vitest.mjs run tests/arnes/aislamiento.test.ts tests/arnes/almacen-sesion.test.ts tests/arnes/metricas-comprension.test.ts
d=docs/auditoria/2026-12-21
node < "$d/sondas.cjs.txt" > /tmp/remo-reproduccion.jsonl
python3 < "$d/cola.py.txt" >> /tmp/remo-reproduccion.jsonl
diff -u "$d/resultados.jsonl" /tmp/remo-reproduccion.jsonl
```
[Salida de referencia](resultados.jsonl), en orden por línea — desarrollo, ocho contrastes y cambio de día, sensibilidad del evaluador, conversión y orden de la cola. Cada plan de contraste muestra tipo, fecha, monto y marca de revisión. Si hay un motivo global se muestra la salida para diagnóstico, pero la acción de servidor se detendría antes de aplicarla. El primer intento de Chromium quedó bloqueado por el entorno. La ejecución aislada autorizada sí produjo la quinta línea.
