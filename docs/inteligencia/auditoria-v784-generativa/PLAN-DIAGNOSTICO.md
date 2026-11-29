# Plan futuro · NO EJECUTAR sin autorización nueva

Este documento no otorga permiso de conteo, generación, examen, despliegue ni activación. El constructor es puro y los cuerpos son material de revisión. No se ha creado un runner generativo ni un workflow de proveedor.

## Etapa 0 · revisión previa sin proveedor

1. Leer encargo, informe, decisiones y handoff. Verificar la ascendencia desde `c1e4281` y sellos de `1d2b1de` / `81c9098`. Reproducir las 553 comprobaciones desde los ZIP originales.
2. Encargar a otro evaluador la revisión de etiquetas, roles y títulos equivalentes sin cambiar la candidata. Registrar acuerdos/desacuerdos antes de ver respuestas. Si hay correcciones, nueva versión; nunca sobreescribir el sello. Resolver ambigüedades relevantes antes de usar la etiqueta como verdad.
3. Verificar hashes de prompt, esquema, constructor, evaluadores, contexto, calendario, orden y payload. Archivos: `evidencias/cuerpos-futuros.json` (25 pares compacta/candidata) y `evidencias/cuerpos-conteo-futuro.json` (52 cuerpos candidatos del conjunto histórico). El sobre documental contiene ID/hash para trazabilidad; **enviar solo `cuerpo`**. `contents` contiene exclusivamente contexto permitido y texto, sin IDs, etiquetas ni resultados esperados.
4. Bloquear cualquier ejecución ante discrepancia de hash, contexto, esquema o lista. No construir solicitudes para N06/N07 ni AG25A: permanecen locales. No agregar datos reales. Disponibilidad futura del modelo, cuota y facturación: **NO VERIFICADO**.

## Etapa 1 · conteo, solo con autorización específica

Modelo archivado: `gemini-3.5-flash-lite`. No cambiarlo si no está disponible. Mismos 52 casos sintéticos, `temperature=0`, `maxOutputTokens=1024`, esquema y calendario originales. La única diferencia permitida es la instrucción de sistema. Una autorización de conteo no habilita generación.

Propuesta máxima: **52 solicitudes de conteo de candidata**, sin reintentos, reusando los 52 valores V6 (145.334) únicamente si sus hashes/configuración coinciden y el propietario acepta comparabilidad histórica. Si se exige medición contemporánea, solicitar explícitamente **104 conteos** (52 V6 + 52 candidata), no ampliarlos tácitamente. Comparar entrada completa ≤+10% vs V6; no usar longitud de texto como sustituto. Si no es comparable, resultado NO VERIFICADO y no promover.

Estos 52 conteos no miden automáticamente los 24 textos nuevos. Para validar presupuesto de esos cuerpos, utilizar un límite de cuota verificable suficiente o pedir una ampliación concreta y separada de conteo; no inferir tokens por caracteres. No modificar `maxOutputTokens` ni reducir el contrato para hacer pasar costo. Registrar metadatos íntegros, sin claves.

## Etapa 2 · diagnóstico pareado, autorización posterior independiente

**24 elegibles nuevos**, exactamente la lista de MANIFIESTO, 12 pares AG01/02/03/05/06/07/12/14/17/18/19/24. Criterios previos: referencias válidas y ausentes, salud/mascota/trámites/colegio/compras, catálogo unitario, hogar, receptor/ejecutor, nombre compuesto, dos beneficiarios. F14 conocido es el caso 25, separado del denominador nuevo. No sustituirlo ni saltarlo para completar un porcentaje.

Dos brazos: compacta literal de 9.777 y candidata de 9.681. Orden de casos: el del manifiesto; F14 al final. Para los primeros 24, compacta primero en índices pares (desde 0), candidata primero en impares; en F14, candidata primero. Resultado: 12 casos con control primero y 13 con candidata primero. No cambiar orden después de ver respuestas. Ningún brazo se ejecuta en lote con otros textos: solicitudes individuales sin conversación acumulada.

**Máximo 50 peticiones de generación (25 × 2), cero reintentos por defecto.** La excepción histórica de 503 no se hereda: un 503 o timeout detiene y conserva el intento como consumo desconocido si faltan metadatos. Si el propietario autoriza expresamente un único reintento técnico por solicitud, presupuesto máximo pasa a **100 intentos** y debe verificarse cuota para ese máximo antes de iniciar. Nunca reintentar por mala respuesta ni reemplazar la primera salida; D-19 no permite continuar una invención.

Antes de iniciar: prueba de nivel gratuito y facturación inactiva del proyecto correcto, misma clave/modelo autorizados, cuota reciente dentro de 30 minutos, RPM/TPM/RPD suficientes para el límite aprobado. Si no se puede verificar presupuesto adicional cero, no iniciar. No consultar ni mostrar claves en registros. No autorizar proveedor alternativo, cargo, cambio de modelo ni reducción de muestra para acomodar cuota.

**Parada inmediata en cualquier brazo:** invención sospechada, rol peligroso, regresión de validación, fallo de privacidad, respuesta inválida, ausencia de metadatos de éxito, 401/403/429, 503/timeout sin excepción nueva, cobertura incompleta o cambio de huella. Guardar la salida bruta, normalizada, revisión, intento, latencia y metadatos disponibles. Una alerta automática puede ser falso positivo, pero requiere adjudicación antes de considerar otra corrida; no reanudar automáticamente. F14 puede detener el control aunque candidata acierte: registrar pares incompletos y no declarar diagnóstico aprobado.

## Puerta propuesta, no sustitución de la oficial

24/24 nuevas válidas por brazo y F14 bruto correcto en candidata; 0 invenciones y 0 roles incorrectos; ≥23/24 capturas con beneficiario/rol correcto; ≥95% precisión y recuperación en entidades respaldadas, con numeradores, denominadores, explícitos/referidos y falsos negativos por abstención; ninguna pérdida de referencia legítima respecto control. Cero regresiones en replay. Si un criterio no cumple, no promover; si es seguridad, además detener. No ocultar pérdida de título/condición detrás del subtotal de beneficiario.

Reportar principal y estricta histórica, exactitud adjudicada por captura/acción, omisiones/extras, condición, negación, importes vinculados a objeto, fecha/hora/alcance, destinatario, confianza, listas/preselección. Correspondencia de acciones revisada sin usar beneficiario como identidad. Toda paráfrasis no prevista va a adjudicación independiente, con decisión y evidencia; no aflojar el esperado. Mantener capas separadas y conservar primera respuesta.

Informar intervalos de Wilson 95% para proporciones, indicando que pares/casos relacionados no son muestras independientes. Con n=24, incluso 24/24 tiene límite inferior aproximado 86,2%: no certifica generalización del 95%. Reportar discordancias pareadas y tamaño de muestra, no significación causal sin potencia suficiente. Para latencia: p50/p95 por brazo, intentos fallidos aparte, misma configuración y entorno. La puerta +30% frente a V6 exige un control V6 contemporáneo comparable; esta comparación compacta/candidata no la satisface por sí sola.

## Etapas posteriores separadas

- Diagnóstico aprobado no habilita B completa. Solicitar nueva autorización para los 52 elegibles/54 totales; conservar T03 como diagnóstico separado según D33 y N06/N07 locales. La B anterior sigue detenida.
- Custodio independiente crea reserva ciega ≥50 después de congelación; guarda textos y etiquetas fuera de esta rama/contexto del ingeniero, entrega compromiso criptográfico y evalúa sin ajustar prompt a esa reserva. Si se revela, deja de ser ciega.
- Examen oficial solo con autorización aparte y corpus/criterios intactos: 50/50 válidas por brazo, ≥45/50 principal y estricta bruta/normalizada, cero invenciones, omisiones/extras/regresiones, entrada ≤+10%, mediana ≤+30% vs V6 comparable, revisión manual, §12/13.2 y aprobación escrita. Metas aspiracionales 95% ciego y 98–100% desarrollo no reemplazan esa puerta.
- Activación, producción o cambio de fase requieren decisión posterior propia; ninguna está autorizada aquí.
