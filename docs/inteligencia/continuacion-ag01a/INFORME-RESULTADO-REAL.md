# Resultado real de continuidad · parada en AG01B

29-nov-2026, Chile. La continuidad autorizada se ejecutó realmente en Gemini sobre datos sintéticos. **Resultado: una respuesta nueva, error de omisión confirmado y parada; candidata no apta para promoción.** El objetivo de 35% no se ha alcanzado.

## Ejecución y evidencia

Run [46339472737](https://github.com/valdivix-coder/norka/actions/runs/46339472737), revisión `229f0b455161b7496a4383dcd568aae45d614efa`, job 141587447633. Las 584 comprobaciones offline previas pasaron; sellos de entrega, checkpoint, cuerpos y conteos se verificaron antes del transporte. La conclusión `failure` del run corresponde a la aserción de parada semántica, no a una caída de Gemini ni a un problema de ingreso o cuota.

Artefacto 15341790843, ZIP SHA256 `5866edc710bce07c3988935b9607b038d438592b1c09c11ce8da048f07b17cda`; JSON SHA256 `a2c97d1f55ffb926ca28db6deebddf96117c753ceaa20c99c3b9e93867f066d6`. [ZIP original](evidencias/15341790843.zip) y [resumen trazable](RESULTADO-REAL.json). El ZIP incluye las respuestas brutas y todas las capas de evaluación. Se descargó y verificó por hash; no se reconstruyó la respuesta del proveedor.

AG01A permanece intacto: mismas dos filas, intentos, textos brutos, metadatos y mediciones. No se repitió ninguno de sus brazos. Se procesó la posición 3, AG01B:candidata, y se detuvo antes de AG01B:compacta. Una solicitud nueva HTTP 200/STOP, sin reintentos, 429, 503, timeout ni errores de medición de entrada/salida. **3/50 posiciones válidas (6%), 1/25 pares de brazos completos (4%), 47 posiciones no ejecutadas.** F14 no alcanzado. Cero countTokens nuevos; los 50 conteos archivados siguen conservados.

## Qué respondió el modelo

| Captura | Brazo | Título original | Resultado semántico |
|---|---|---|---|
| AG01A: «El catalejo es de Dariel; comprarle una funda» | Compacta | Comprar una funda para el catalejo de Dariel | Fiel |
| AG01A, misma captura | Estructural | Comprar una funda a Dariel | Omite catalejo |
| AG01B: «El catalejo es del centro cultural; comprarle una funda» | Estructural | Comprar una funda | Omite catalejo y centro cultural |
| AG01B | Compacta | No ejecutada | Sin comparación pareada disponible |

En AG01B, `persona_a_cargo=null`, `persona_base=ninguna`, `confianza=baja` y `ambito=Compras` coinciden con el esperado. El centro cultural no es una persona del catálogo y el modelo no inventa una identidad para resolverlo. Se conserva una acción de compra; no se omitió una acción entera ni se añadieron otras.

El defecto está en el título: una funda genérica no especifica el objeto al que debe ajustarse. La condición de beneficiario no resuelto no obliga a borrar información explícita de la captura. El esperado congelado es «Comprar una funda para el catalejo del centro cultural». No hace falta exigir coincidencia literal para confirmar este error: la respuesta efectivamente elimina el referente material necesario. No se añade la respuesta incompleta a la lista de títulos equivalentes ni se modifica el oráculo.

Esta es revisión semántica del ejecutor, no ciega ni certificada por un juez externo. Las dos respuestas estructurales corresponden a variantes del mismo contraste AG01: no son dos pruebas independientes de generalización. No se justifica afirmar que la compacta resolvería AG01B, puesto que su brazo no fue ejecutado.

## Comparación de métricas

| Medición acumulada en respuestas observadas | Compacta | Estructural |
|---|---|---|
| Respuestas válidas | 1 | 2 |
| Estricta histórica bruta y focal | 1/1 (100%) | 2/2 (100%) |
| Acciones correctas M2, bruta y focal | 1/1 (100%) | 1/2 (50%) |
| Complementaria literal | 1/1 (100%) | 0/2 (0%) |
| Revisión semántica de títulos | 1/1 fiel | 0/2 fieles |
| Identidad positiva respaldada recuperada | 1/1 | 1/1 |
| Caso de beneficiario no resuelto conservado | Sin caso observado | 1/1 |
| Personas inventadas observadas | 0 | 0 |

Solo AG01A permite comparación pareada: compacta fiel y estructural con pérdida. AG01B añade evidencia de la misma clase en la estructural, sin control observado. Los porcentajes describen estos denominadores pequeños, no una tasa de precisión del modelo ni el resultado de los 24 casos nuevos. El intervalo Wilson 95% descriptivo de 1/1 es aproximadamente 20,65–100%; el de 0/2 es 0–65,76%. La relación entre variantes limita además cualquier lectura inferencial.

La discrepancia es visible sin cambiar mediciones históricas: M2 detecta AG01B pero no detectó la pérdida en AG01A; el complemento detecta ambos. El contador de invariantes de autonomía reporta cero diferencias para AG01B pese a que el título pierde el referente: no interpretar ese contador como prueba suficiente de autonomía semántica. Tampoco confundir el indicador M2 «sustituida» con una acción inventada confirmada: aquí hubo omisión de especificidad del objeto.

En AG01B todas las versiones normalizadas conservan «Comprar una funda». Focal lo deja por revisar y no lo preselecciona, lo que reduce el riesgo de confirmación automática en ese caso, pero no restaura la información perdida. En AG01A ambas salidas anteriores estaban preseleccionadas por focal: no tratar confianza/confirmación como garantía de título fiel.

## Consumo y tiempos

| Respuesta | Entrada | Salida | Total declarado | Respuesta | Con evaluación |
|---|---:|---:|---:|---:|---:|
| AG01A compacta, previa | 3.049 | 97 | 3.146 | 778 ms | 812 ms |
| AG01A estructural, previa | 3.007 | 91 | 3.098 | 956 ms | 962 ms |
| AG01B estructural, nueva | 3.007 | 88 | 3.095 | 846 ms | 875 ms |
| Acumulado | 9.063 | 276 | 9.339 | — | — |

Solo la última fila individual consume presupuesto de esta continuación: 3.095 tokens declarados. Razonamiento no desglosado en las tres respuestas: **null / NO MEDIDO**, nunca cero imputado. No hay intentos con consumo de entrada/salida desconocido. Estos tiempos no cumplen por sí solos el contraste de latencia frente a V6 ni predicen el resto de la muestra. La mediana descriptiva de las dos respuestas estructurales es 901 ms; comparar 2 contra 1 sin pares suficientes no permite una conclusión global.

El conteo completo archivado sigue mostrando compacta 76.188 y estructural 75.138 tokens de entrada sobre los 25 cuerpos por brazo: ahorro 1.050 (-1,378%). Reducir entrada no compensa la pérdida semántica observada.

## Cuota acreditada antes de ejecutar

Inspección autenticada a las 23:12 Chile: proyecto norka `gen-lang-client-0233751219`, Nivel gratuito, «Configurar la facturación» y clave existente coincidente mediante sufijo enmascarado. La vista de facturación mostraba cuenta inactiva/no compatible y cero proyectos vinculados; no se activó ni modificó nada.

Flash Lite, último día: máximo 3/15 RPM, 9,2K/250K TPM y 18/500 RPD; 28 días: 15/15, 34,96K/250K y 253/500. Se reservó un margen diario conservador de 200 solicitudes, ritmo 4 RPM y margen TPM 215.000, no un saldo instantáneo certificado. El panel advierte hasta 15 minutos de retraso. Evidencia fechada `2026-11-30T02:12:01.580Z`, transporte nuevo alrededor de `02:14:09Z`: dentro de la guardia de 30 minutos. [Manifiesto de autorización de un solo uso](../../../evals/v784-estructural/autorizacion-continuacion-ag01a.json).

## Decisión y siguiente paso

Se confirma **otra omisión real de referente**, sin invención de persona observada. La excepción autorizada era exclusivamente AG01A; por ello AG01B activó correctamente una nueva parada. No relanzar el workflow ni reanudar desde el checkpoint anterior: se repetiría una posición ya consumida. La nueva evidencia ya no es un problema de acceso, cuota ni transporte.

Recomendación: mantener esta candidata congelada y no promoverla; cerrar este tramo como diagnóstico incompleto con fallo de fidelidad. Antes de otro experimento, preparar una corrección general de conservación de referentes con contrastes diversos de objetos, posesión, elipsis y actividades, sin reglas para la palabra «catalejo» ni ajustes de etiquetas tras ver respuestas. Cualquier nueva candidata necesita su propia congelación y medición; no mezclarla con las 47 posiciones residuales de esta candidata. La parada no autoriza por sí sola una versión nueva ni otra llamada.

No continuar a B completa, examen oficial, activación, producción o cambio de fase. D-56/D-57 pendientes. No se usaron datos familiares reales, otros modelos o proveedores. **Plan formal 4/30 hitos, 15% ponderado; fase 3 0/11; meta 35% pendiente.** El 6% corresponde a cobertura del diagnóstico, no a avance de producto ni a precisión.

## Verificación posterior y reversión

Nuevo replay sin proveedor reproduce la medición AG01B y verifica AG01A intacto, tres intentos acumulados, metadatos y 47 posiciones sin llamadas. 1/1 control nuevo aprobado; arnés 404/404, tipos y linter aprobados nuevamente. Total de comprobaciones offline con replay adicional: **585**, sin sumar repeticiones como pruebas distintas. [Replay](evidencias/replay-ag01b.txt), [arnés](evidencias/arnes-post-resultado.txt).

Se preservan el ZIP completo, manifestaciones de cuota/autorización y salidas previas. Reversión: abandonar rama o revertir las nuevas adiciones documentales y de replay; no hay cambios de aplicación, BD, main, fase-2 ni configuración productiva que revertir. No borrar evidencia ni repetir la generación para obtener otro resultado.
