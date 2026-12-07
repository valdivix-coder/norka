# Corte técnico L5/L6 · segundo ciclo · 7-dic-2026

Base PR #10 02ff48ecec1eca3fbd9121d2cdfef5ee4fbb222c, mergeable=true, arnés 47853121410 y navegador 47853121596 aprobados. Sin fusión, Gemini, examen oficial, datos familiares, migraciones ni cambio de producción.

## L5
Se conserva la primera latencia de recibo observada en el JSON final existente, leyendo la fila ya persistida y limitando por ID, cuenta y familia. PATCH condicional si guardadoMs es nulo, sin sobrescribir medición previa; errores no invalidan guardado. Ventana auxiliar de dos segundos compartida. Agregación histórica por versión/modelo, denominador explícito; históricos sin dato permanecen desconocidos. Commits a06c4ac30639a9745b9a9709abae45da93efa353, c68fac91155f592eceb6b0205ac7bc90fcc36de4, f89bcafb65b760dfeff97afcc539c5f3da3a6e62, f55b12b784e70472d9ddd216fd43487547715775, f57277fa0e8979a9ef16e64a60963b3fd95d6201. Pruebas simuladas: primera medición, ausencia de metadata, agregación y denominador. NO VERIFICADO: ejecución en PostgREST real, latencia E2E, persistencia en entorno aislado, visualización en panel, concurrencia real, abandonos y confirmación en un toque. La instrumentación añade una operación auxiliar acotada, no debe confundirse con cumplimiento de meta de rendimiento. No se modificó interfaz ni guía gráfica.

## L6
Comparación parcial por referencia/campo aun cuando ambos brazos son no fieles, cobertura de acciones, delta de extras. No compensa mejora de responsable con pérdida de monto; igualdad de extras no prueba su identidad. Cuatro nuevos controles. Commits 86b52d17883ac3babed7f8be1f6ab80be6f85873 y 4ec9c20372fef4f8820abb6934262e463973da46. Referencias y emparejamientos siguen siendo manuales; política de criticidad provisional.

## C01 congelada
18 casos sintéticos nuevos de proyecciones construidas, etiquetas previas al recuento (4792c7e01888704ee4b2ddda499522a6a0b454b5), prueba c7f9a5aff715235e5808e62dc81f3c923e66a3b0. Base 9/18, C01 13/18, +22,2 pp, cuatro mejoras, cero regresiones observadas, cero atribuciones inseguras observadas, cinco errores persistentes (5,6,12,13,18). No son nuevas salidas generativas ni evaluación ciega, no combinar con el diagnóstico generativo anterior de diez casos. Regla C01 blob 991069ec49eeaf322d32389956168d2fccabd531 sin modificar. No adopción. Siguiente contraste independiente sobre salidas reales congeladas y casos mixtos. No reanudar proveedor sin puerta.

## Hitos
MATRIZ-30-HITOS.md: 4/30, 15% ponderado histórico. Hito 2.4 requiere E2E voz/texto, offline, recarga y accesibilidad móvil, no basta navegador aislado. Fase 3 sigue 0/11. Siguiente: verificar CI final, comprobar persistencia con base aislada, presentar latencia en panel, medir intentos de envío/abandono y confirmar criterio de un toque; no elevar nivel 4/5 sin evidencia. Reversión: revertir commits de este ciclo; los datos auxiliares guardados, si existen en una futura prueba autorizada, son opcionales.
