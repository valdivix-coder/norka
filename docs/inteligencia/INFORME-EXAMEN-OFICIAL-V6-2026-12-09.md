# Examen oficial V6 · 9-dic-2026

Estado: terminado con failure y cobertura incompleta; A2 NO acreditado; consulta S-1 obligatoria.

## Autorización y alcance

La propietaria autoriza en el chat: «autorizo el examen oficial V6.» (9-dic-2026). Se registra en la solicitud con la cadena normalizada requerida por el flujo: «Autorizo el examen oficial V6». Una ejecución, sin repetir.

- Run: https://github.com/valdivix-coder/norka/actions/runs/48411639223
- Commit de solicitud: 4985dea, integrado en fase-2 por avance rápido después de arnés CI success 48411426334.
- Modelo: gemini-3.5-flash-lite; brazo único 6.0; tamaño individual 1; semilla prescrita 20261208. Sin modelos de respaldo.
- Corpus oficial: blob 8a1add2d3bda79cd82db2bfc9166a501aaec5ca6.
- Prompt V6: blob 865b9191dbeff277e47a6730d5d48c6a3accc086.
- Arnés local previo: 57 archivos, 470/470 pruebas; tipos y linter aprobados. Código de interfaz idéntico al piloto previamente verificado; solo se integraron registro documental y solicitud.
- No se modifican las frases oficiales, el prompt, los validadores, la semilla ni las pruebas. No se accede a familias reales.

## Criterios

La puerta exige 50 respuestas válidas, >=45 principales normalizadas y cero campos inventados, además de revisión humana. El job aplica criterios estrictos adicionales; una CI roja no se traduce automáticamente en incumplimiento de todos los criterios de §12. El auditor debe resolverlo (S-1) con cualquier resultado.

## Conservación

La solicitud no se borra, restaura ni modifica después del disparo: hacerlo podría lanzar otra ejecución. No se relanza el run. El artefacto conserva las salidas sintéticas para auditoría; aquí no se copian frases oficiales ni ejemplos para ajustar código. Esta entrega no cambia la versión activa de la aplicación, no acredita hitos ni cierra fase 2.

## Resultado comprobado

| Indicador | Observado | Requisito |
|---|---:|---:|
| Respuestas válidas | 47/50 | 50/50 |
| Principal normalizada | 44/50 | >=45/50 con cobertura completa |
| Principal bruta | 43/50 | Informativa para revisión |
| Estricta normalizada / bruta | 44 / 43 | Criterios estrictos del evaluador |
| Campos inventados según comparador | 1 | 0, con revisión humana |
| Casos intentados / fallidos / no ejecutados | 48 / 1 / 2 | Sin huecos |
| Solicitudes HTTP registradas | 49 | Una corrida autorizada, con reintento técnico previsto |

Parada: `cobertura_incompleta:timeout`, V6, caso 48. El registro cuenta un HTTP 503 y un timeout; no se clasifica como agotamiento de cuota 429. No se relanzó. Respuestas principales normalizadas discrepantes: ids 1 (persona a cargo), 11 y 14 (ámbito), según métricas del artefacto. No se copian sus frases ni se modifica el modelo a partir de ellas. El valor automático camposInventados=1 no sustituye la revisión semántica del auditor. Omisiones/extras normalizadas y brutas: cero según el comparador.

La tasa 44/47 sobre respuestas recibidas no permite aprobar: el denominador previsto sigue siendo 50. El fallo de cobertura no elimina la alerta de interpretación; son dos asuntos diferentes. No se atribuye este timeout a la región del servidor de la app: el examen se ejecutó en GitHub Actions.

Arnés de la solicitud en CI: 48411426334 success. Arnés en fase-2: 48411639120 success; arnés interno del examen 470/470. El job oficial 48411639223 terminó failure por la parada, en intento 1. El piloto respondió compilación 4985dea78b95e3f938d25e6942ae0ff46a603ee5, región gru1. No se cambia la versión visible 1.13 ni se adopta otra inteligencia.

## Evidencia y custodia

- Artefacto: [examen-oficial-v6](https://github.com/valdivix-coder/norka/actions/runs/48411639223/artifacts/16339046186), 5382 bytes, id 16339046186. Retención configurada: 30 días.
- ZIP descargado y verificado: SHA-256 c53e94699ea03f4a020c7f7757c0a177cd0faecb2cb3345729c3a90999390550, igual al registro del job.
- Copia local fuera del repositorio: /workspace/remo-v6-oficial-evidencia/salida-eval.json y examen-oficial-v6.zip.
- La descarga directa por gh falló por acceso al almacenamiento; se recuperaron registros y ZIP con el conector GitHub. No se ejecutó nuevamente Gemini.

Resumen de puerta, reproducido del registro del job:

```text
PUERTA_FASE2_IA {"parada":{"motivo":"cobertura_incompleta:timeout","version":"6.0","ids":[48]},"validas":47,"principalNormalizada":44,"principalBruta":43,"camposInventados":1,"fallidas":1,"meta":"principalNormalizada>=45 y camposInventados=0 con 50 válidas; requiere revisión del auditor"}
```

## Recomendación al auditor

Revisar primero offline la alerta y las discrepancias en el artefacto, y decidir después si procede un protocolo de continuidad para los casos no cubiertos conservando los 47 resultados, otra evaluación o la vía de una candidata. No se presupone autorizada ninguna alternativa ni nuevas consultas. No pedir más pruebas de texto a la propietaria, que ya aceptó 5,2 s y confirmó el teclado. La medición de voz espera su cambio de grabadora. No solicitar todavía «apruebo la fase 2». Avance acreditado: 19 % sin cambio.

## Vuelta atrás

El informe puede corregirse por adenda documental. Nunca borrar o modificar la solicitud para revertir este examen, porque podría producir otro disparo. Conservar íntegro el run fallido y su evidencia; no tocar criterios ni pruebas para ponerlo verde.
