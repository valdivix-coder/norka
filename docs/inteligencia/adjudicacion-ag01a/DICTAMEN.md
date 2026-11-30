# AG01A · segunda revisión semántica y propuesta de continuidad

29-nov-2026, Chile. Tarea única: resolver documentalmente el hallazgo AG01A. Rama `adjudicacion-ag01a-v784`, base `76bdc3e8d93a519b887f75ea85594f931e28de65`. No cambia la candidata, el evaluador, las etiquetas ni la regla de parada.

## Continuidad recuperada

La última instrucción sustantiva autorizó hasta 48 conteos sintéticos nuevos, reutilizar los dos F14 y ejecutar el diagnóstico con cuota gratuita, presupuesto cero, paradas intactas y máximo 100 intentos. Se ejecutó en el run 46328281040, revisión `54c459c8827f2f870c6595b07f7a9fd8f83d49a9`. El cierre posterior registra la parada AG01A. La presente solicitud de retomar permite revisar y preparar el siguiente paso; no elimina esa condición de parada ni autoriza cambiarla tácitamente.

Se descargó el artefacto original 15336114367 y se verificó su SHA256 `8160e8191fa2856a20c60e7a0100b57d9d1f710d365d2d753306fe57dcbd098f`. ZIP preservado en `originales/15336114367.zip`. Se verificó también el JSON generativo: `9015a8d2594e7fb153bfe8b1ccc599084da753ec2e913ebf449fceb5fead2cd4`. [EVIDENCIA.json](EVIDENCIA.json) conserva salidas, hashes y las 48 posiciones residuales en orden.

## Dictamen

Captura: «El catalejo es de Dariel; comprarle una funda».

| Dimensión | Compacta | Estructural |
|---|---|---|
| Título original | Comprar una funda para el catalejo de Dariel | Comprar una funda a Dariel |
| Acción y objeto comprado | Comprar una funda | Comprar una funda |
| Objeto al que debe ajustarse la funda | Catalejo, conservado | Omitido |
| Persona / base | Dariel / referida, respaldados | Dariel / referida, respaldados |
| Ámbito, destinatario, tiempo | Compras, null, sin plazo | Compras, null, sin plazo |
| Métrica estricta histórica | 1/1 | 1/1 |
| Complemento sellado | 1/1 | 0/1 |
| Juicio semántico de esta revisión | Fiel | Error de omisión de referente |

**Se confirma el error de la candidata; no es una paráfrasis equivalente.** El posesivo permite relacionar a Dariel con el objeto de la compra sin inventar una persona. Sin embargo, una funda genérica para Dariel no especifica que debe servir para el catalejo: el título deja de ser autónomo. La preposición «a» añade ambigüedad de relación; por sí sola no demuestra que Dariel haya sido generado como vendedor ni que el campo beneficiario sea incorrecto. No adjudicar una invención de rol sin evidencia.

La regla 3 de la candidata ya exige título autónomo y repetir el objeto elíptico; la comprobación final reitera esa exigencia. El caso no requiere una nueva regla particular para «catalejo», ni corrección de etiqueta. El fallo es de cumplimiento de una regla existente. La métrica histórica no detecta este error; su 1/1 se conserva como resultado histórico, sin usarlo como aprobación semántica. El complemento señala una discrepancia; esta revisión aporta la justificación del error, sin modificar su lista de títulos.

No se observan en este par invención de persona, fecha, monto, acción adicional, pérdida de condición o fallo de privacidad. Esto no demuestra ausencia de esos problemas en las 48 posiciones no ejecutadas. La cobertura de acciones sigue siendo 1/1 por brazo; perder una especificación del objeto no equivale a omitir una acción entera.

## Independencia y límites

Esta es una segunda revisión en una sesión distinta de la ejecución original. La sesión ya conocía el cierre anterior y las identidades de los brazos: **no es ciega**. Juez externo independiente y revisión independiente completa de las 24 etiquetas: **NO VERIFICADO**. No se crean votos ficticios ni se afirma doble adjudicación externa. Para obtenerla, otro evaluador debe recibir captura, contexto y salidas, registrar su juicio y declarar exposición previa; los casos ya vistos no se convierten en reserva ciega. La conclusión aquí se sustenta en los originales y en la regla congelada, no en un supuesto consenso.

## Efecto sobre la puerta

La candidata incumple en AG01A la conservación del referente legítimo frente al control. Aunque acertara las otras 23 capturas nuevas, esa pérdida seguiría existiendo. Completar el diagnóstico no borraría el error ni habilitaría promoción con la puerta vigente. No hay base con un solo par para concluir inferioridad global, mejora de beneficiarios ni generalización.

Se ratifica la detención. No se reejecuta AG01A, no se repite countTokens, no se edita el prompt y no se llama a Gemini en esta tarea. D-56 y D-57 siguen pendientes. B completa, examen oficial, fusión, activación y producción siguen fuera del alcance.

## Propuesta concreta AG01A-CONT-01 · pendiente de decisión

Recomendación: permitir una **continuación diagnóstica para reunir evidencia**, manteniendo AG01A como error y la candidata sin posibilidad de promoción automática. La alternativa es cerrar definitivamente este diagnóstico y diseñar otra candidata con un experimento nuevo. Esta propuesta no se aplica mediante este documento.

1. Aprobar expresamente el dictamen y permitir continuar solo después de resolver la alerta de calidad AG01A. No aprobar títulos equivalentes ni cambiar etiquetas retrospectivamente. No convertir toda alerta de título en una excepción genérica.
2. Preparar y probar offline un ejecutor de reanudación antes de habilitar transporte: debe cargar el checkpoint original, verificar el ZIP y JSON, comprobar las 50 huellas y conservar las dos primeras filas byte a byte. Un cambio de resultados, orden, cuerpos o conteos bloquea la ejecución.
3. Ejecutar exclusivamente las posiciones 3–50 del manifiesto residual de EVIDENCIA.json, empezando por AG01B:candidata. F14 permanece al final y separado del denominador nuevo. No repetir AG01A ni emitir nuevos countTokens. Los 50 conteos existentes siguen siendo reutilizables mientras los cuerpos sean idénticos.
4. Contador acumulativo: 2 intentos consumidos, 98 como techo residual; cada una de las 48 posiciones admite como máximo dos intentos técnicos, por lo que su máximo alcanzable es 96 nuevos y 98 acumulados. El techo residual de 98 no autoriza dos solicitudes adicionales fuera de esas posiciones. Reintentar solo el primer 503 o timeout conforme a la autorización previa; nunca por mala respuesta semántica. Conservar consumo desconocido como null, no cero.
5. Verificar nuevamente Free Tier, facturación inactiva, proyecto, clave/modelo y cuota vigente dentro de 30 minutos. Reservar conservadoramente el techo residual y los márgenes RPM/TPM antes del transporte. La evidencia antigua ya no acredita cuota actual. No cambiar modelo ni activar pagos.
6. Toda alerta nueva vuelve a detener antes de otra llamada. Invención, rol peligroso, privacidad, huella distinta, salida inválida, cobertura incompleta, metadatos de éxito ausentes, 401/403/429 y regresión de validación mantienen parada dura. Una nueva alerta semántica no queda resuelta por el permiso específico AG01A.
7. El informe final conserva resultado original y adjudicado por separado, errores y casos no ejecutados; no presenta un porcentaje de acierto sobre 24 casos si no se completan. El diagnóstico queda marcado como exploratorio y con pérdida ya confirmada, incluso si no aparecen más errores. No implica aprobación de D-56/D-57 ni de fases posteriores.

Para aplicar la propuesta se necesita decisión expresa porque las condiciones originales ordenaron parar ante esta alerta y el cierre registrado prohibió reanudar automáticamente. La autorización de 100 intentos era un máximo bajo esas condiciones, no una obligación de agotarlos.

## Evidencia, alcance y reversión

Las comprobaciones offline y la conservación de los archivos previos quedan registradas en [VERIFICACION.json](VERIFICACION.json). No se usa el código de transporte real para esta revisión. El replay demuestra reproducibilidad del hallazgo, no inferencia nueva ni validez general del evaluador.

Avance: diagnóstico 2/50 posiciones (4%), 1/25 pares (4%); conteo 50/50 (100%); plan transversal 4/30 hitos y 15% ponderado; fase 3 0/11. El dictamen no añade un hito de aceptación.

Reversión: abandonar esta rama o revertir únicamente sus adiciones y anotaciones de estado. No hay cambios de aplicación, migraciones, datos o configuración que retirar.
