# Continuación autorizada AG01A-CONT-01

Fecha: 29-nov-2026, Chile. Rama `continuacion-ag01a-v784`; base `adf298b463a71b7e6345e0b759c66f09fca780eb`.

## Autorización y alcance

El propietario respondió: «Sí, autorizo y continúa como corresponda para avanzar hacia la prueba real y tener datos, finalmente datos reales y tratar de alcanzar el 35% de avance».

Se aplica la propuesta AG01A-CONT-01 aprobada: continuar el diagnóstico real de Gemini sobre las 48 posiciones sintéticas pendientes, sin repetir AG01A o countTokens, conservando el error y todas las paradas nuevas. «Datos reales» se concreta como respuestas y mediciones del proveedor sobre capturas ficticias; no se autoriza enviar información familiar real ni activar IA de producción. El 35% es un objetivo de avance, sin alterar la definición de hitos.

## Preparación implementada

- Nuevo ejecutor aislado `evals/v784-estructural/continuacion-ag01a.ts`. Lee el ZIP original preservado, comprueba sus bytes, verifica por SHA256 el checkpoint generativo y el conteo archivado, valida las 50 posiciones y comienza por AG01B:candidata (posición 3).
- Las dos filas originales de AG01A se conservan exactamente, incluida la respuesta errónea estructural, sus mediciones y alertas. El expediente de continuación conserva la causa de parada original separada de su propia nueva parada. No se modifica ninguna etiqueta, prompt, métrica histórica o salida anterior.
- 2 intentos previos + hasta 96 nuevos (48 posiciones, máximo dos intentos técnicos por posición) = máximo alcanzable 98 acumulados, bajo el techo autorizado de 100. Nunca usar las dos solicitudes sobrantes fuera del manifiesto.
- Reintento único solo para 503 o timeout, conservando consumo desconocido como null. Salida inválida, falta de medición, 401/403/429, otra alerta semántica, beneficiario sin respaldo y demás paradas congeladas detienen antes de otra posición. No se amplía la excepción AG01A a otros casos.
- Cuota reciente se exige al inicio y antes de cada intento. Si caduca durante una pausa, no se realiza otra llamada. El transporte excluye ambas solicitudes AG01A y cualquier cuerpo fuera de las 48 pendientes.
- Guardado atómico previo a cada intento y después de cada respuesta. Las copias entregadas al callback no permiten alterar el estado ni borrar intentos. El razonamiento no desglosado se reporta como null en el expediente nuevo, separado del sumador histórico.
- Workflow offline sin secretos y workflow de generación de uso único en rama experimental. La generación solo se dispara al incorporar un manifiesto de autorización con cuota vigente, padre exacto y blobs congelados; sin ese manifiesto, no hay activación. Un run fallido por parada no se relanza. Examen, B completa y producción permanecen fuera del alcance.

## Verificación local

584/584 comprobaciones offline aprobadas: 404 arnés, 149 históricas de auditoría/congelación/preflight/replay, 19 preparación/diagnóstico/transporte, 1 replay de adjudicación y 11 controles nuevos de continuidad. TypeScript y linter aprobados. Las simulaciones completas terminan las 48 posiciones sin repetir AG01A; la simulación de fallos técnicos alcanza exactamente 96 nuevos/98 acumulados. No son mediciones de precisión generativa.

Evidencias: [arnes.txt](evidencias/arnes.txt), [pruebas.txt](evidencias/pruebas.txt), [simulación identificada](evidencias/simulacion.json), [congelación](CONGELACION.json). Reproducción: `python3 evals/auditoria-v784-generativa/reproducir.py` y configuraciones Vitest de preparación, diagnóstico, transporte, adjudicación y continuidad.

## Cuota y ejecución real

**Estado al preparar:** cuota efectiva actual NO VERIFICADA. La sesión de Google AI Studio requiere verificación de acceso; la evidencia histórica no se renueva modificando su fecha. Se comprobó en la documentación oficial que los límites activos se consultan por proyecto y modelo en AI Studio y que RPM, TPM y RPD se controlan por separado: https://aistudio.google.com/docs/rate-limits . Estado de facturación por proyecto: https://aistudio.google.com/docs/billing#verify-billing . Estas fuentes públicas no certifican el saldo del proyecto norka.

No se crea el manifiesto de activación ni se consume una solicitud generativa hasta acreditar proyecto norka, misma clave/modelo, Free Tier, facturación inactiva, margen diario conservador suficiente y RPM/TPM dentro de los 30 minutos vigentes. Las llamadas previas siguen siendo 2/50; quedan 48. CountTokens completo 50/50 y cero conteos nuevos autorizados. Presupuesto adicional cero. Autorización de continuidad vigente; no pedir otra aprobación para ejecutar si se acredita cuota y todas las verificaciones pasan.

## Ruta demostrable hacia 35%

El plan `PLAN-INTELIGENCIA-FAMILIAR-POR-VOZ.md` define seis niveles con cinco hitos cada uno. Preparar un runner o acumular pruebas no cumple por sí solo un hito de aceptación.

| Nivel | Hitos demostrados | Aporte actual | Aporte al completar L1/L2 |
|---|---|---|---|
| L1 · Intérprete, peso 15% | 1/5 | 3 puntos | 15 puntos |
| L2 · Revisión universal, peso 20% | 3/5 | 12 puntos | 20 puntos |
| L3–L6 | 0/20 | 0 puntos | 0 puntos |
| Total | 4/30 | 15% | 35% con 10/30 hitos |

Seis hitos separan el estado demostrado de esa ruta al 35%: L1.2 resistencia sin regresiones; L1.3 congelación y A/B oficial; L1.4 reserva ciega independiente de 50; L1.5 comparativa y decisión de versión; L2.4 E2E voz/texto, offline, recarga y accesibilidad móvil; L2.5 piloto protegido y puerta de fase 2. Examen oficial, reserva, piloto y puertas conservan sus autorizaciones propias. La continuación actual no las reemplaza.

La pérdida de referente ya observada impide promover esta candidata con la puerta vigente. Completar el diagnóstico sirve para decidir mejoras generales con evidencia; no puede borrar AG01A ni garantizar el 35%. Fase 3 permanece en 0/11; no se cambian los pesos ni se cuenta preparación como aceptación.

## Reversión

Abandonar la rama experimental o revertir solo sus nuevas herramientas, workflows y notas de estado. Código de producto, contratos, corpus, versiones previas, main, fase-2, Supabase y Vercel no se modifican. No hay datos familiares que revertir.
