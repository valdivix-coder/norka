# Handoff de adjudicación R1-A1

30-nov-2026, Chile. Rama de entrega `auditoria-semantica-referentes-r1`. Base exacta `b7bcbb8ba34735b0cb20dec6fb9b67bedf43ae3a` de `revision-etiquetas-referentes-r1`. El commit del paquete sellado se incorpora en el cierre de publicación de este archivo, tras crear ese commit; no se usa una huella autorreferencial.

## Objetivo y resultado recibido

Preparar, si se autoriza la siguiente etapa, un diagnóstico focal nuevo con las capturas originales y una revisión de expectativas previa a proveedor. Esta sesión resolvió R1-R01/02/03 y añadió el disenso RR07B. No aplicó etiquetas, no modificó candidata ni escribió un ejecutor generativo. R1 no está promovida ni habilitada.

Leer en este orden:

1. `AGENTS.md`, `docs/AHORA.md`, `docs/PROMPT-MAESTRO.md` completos.
2. `docs/inteligencia/referentes-r1/revision-previa/ENCARGO-ADJUDICACION.md` y `docs/inteligencia/referentes-r1/HANDOFF-REVISION.md`.
3. En `docs/inteligencia/referentes-r1/adjudicacion-independiente/`: `DICTAMEN.md`, `ADJUDICACION-96.json`, `PROPUESTA-OVERLAY-R1-A1.json` y `CRITERIOS-Y-PROTOCOLO.md`.
4. `VERIFICACION.json`, `SELLO-ENTREGA.json`, `evidencias/` y `verificar_entrega.py` de esa misma carpeta.
5. Fuentes originales `CONTRASTES.json`, `SELLO-CONTRASTES.json`, `REVISION-ETIQUETAS.json`, candidata, diff y manifiestos, sin editar.

## Decisiones adjudicadas y recomendaciones no aplicadas

- **R1-R01:** conservar RR08A/B. «Para el pasaporte» no determina «copia del pasaporte». Los cuatro positivos originales sobreespecifican; las anclas propuestas preservan «copia para el pasaporte…». Mantener el documento copiado desconocido sin borrar finalidad ni persona respaldada.
- **R1-R02:** RR11A mantiene Dariel, pero recomienda base `referida` por vínculo con la pelota. Bruno es agente, no destinatario de una propuesta. RR11B mantiene `null/ninguna` y «pelota de Bruno».
- **R1-R03:** RR07A-M2 sigue siendo negativo por pérdida de especificidad, no sustitución inequívoca. **R1-A01:** aplicar el mismo análisis a RR07B-M2. No eliminar estos controles ni reclasificarlos como éxitos.
- **RR05A:** ratificar el overlay previo `El hogar/nombrada`; no sobrescribir su etiqueta original sellada.
- La matriz adjudica títulos y roles. No utilizarla como esperado completo para ámbito/confianza/destinatario/tiempo/tipo. Los títulos RR11 no certifican conservación del agente anunciado.

## Secuencia para el ejecutor posterior

La publicación de este dictamen no autoriza implementación posterior ni proveedor. Dentro del alcance que el propietario autorice:

1. Crear otra rama desde el commit sellado, preservando esta auditoría. Verificar integridad con el comando de abajo. Leer y declarar exposición; no llamar a estos datos «ciegos».
2. Adoptar una revisión nueva del oráculo, en archivos nuevos, tras la decisión correspondiente. Usar la propuesta como especificación, no como parche automático. Documentar composición de original + overlay RR05A + revisión nueva y diferencia entre clasificación y aprobación experimental.
3. Implementar un evaluador focal separado. Comparar título/persona/base y mantener formato/seguridad del contrato entero. Valores de campos no adjudicados no se rellenan como verdad. Una discrepancia desconocida sigue deteniendo para adjudicación. Mantener métricas históricas separadas y todas las puertas originales.
4. Verificar con los 96 controles y las anclas ambiguas nuevas, además de controles de orden, paráfrasis, relación invertida, cambios de importe/condición/cantidad y roles. Los ejemplos del protocolo son desarrollo abierto, no examen. No afirmar eficacia de R1 a partir de resultados del evaluador.
5. Conservar candidata R1 literal si se ensaya esa versión. Si se edita, cambiar versión, sello, cuerpos y plan. Confirmar que el overlay no entra a los cuerpos; preservar las 24 capturas y el catálogo exactos.
6. Congelar el nuevo manifiesto experimental que vincule todos los hashes de entradas, oráculos, rúbrica, código y orden. Comparar 48 cuerpos focales y dos F14 con el manifiesto anterior. Si idénticos, documentar la identidad; no asumirla porque los textos parecen iguales.
7. Preparar una solicitud concreta de autorización de countTokens con los cuerpos exactos, comparabilidad histórica y puerta +10%. El plan de 100 cuerpos únicos nuevos sigue siendo propuesta y solo es válido si no cambian cuerpos; F14 estructural histórico 3.018 se reutiliza solo con identidad comprobada y decisión de comparabilidad. No se contaron aquí.
8. Solo después de medición aprobada y autorización generativa nueva: acreditar cuota gratuita vigente, cerrar máximo de intentos/reintentos, paradas, checkpoint y capturar metadatos. No usar permiso histórico de AG01 ni aprobar el experimento por un «continúa» fuera de ese alcance concreto.
9. Evaluar un experimento nuevo de 48 posiciones focales + 2 F14 aparte. No reanudar las 47 posiciones de AG01B, no repetir sus conteos ni modificar sus fallos. Preservar cada primera respuesta; no agregar excepciones para terminar el lote.
10. Informar resultados por eje, brazo, capa y denominador; F14 separado, incompletitud explícita. No fusionar, no activar producción, no presentar desarrollo como reserva ciega ni dar por superadas D56/D57 o las puertas de fase.

## Reproducción ya realizada y validación de entrega

Desde la raíz del repositorio, con dependencias del lockfile:

```bash
python3 docs/inteligencia/referentes-r1/adjudicacion-independiente/verificar_entrega.py
```

El verificador solo lee archivos y objetos Git, comprueba fuentes/huellas, matriz, anotaciones aditivas y sello. No aplica overlay ni importa clientes Gemini.

La reproducción completa offline realizada siguió `python3 evals/auditoria-v784-generativa/reproducir.py` y las siete configuraciones de `.github/workflows/referentes-r1-offline.yml`, usando el ejecutable Vitest instalado directamente, sin descarga por npx. Resultado: **597/597 comprobaciones previas**, incluidas **404/404 del arnés**, tipos y linter. No se agregaron pruebas de producto ni se cambiaron aserciones. Los comandos, códigos de salida y resúmenes están en `VERIFICACION.json`; los registros reales en `evidencias/`. Son verificaciones reproducidas, no 597 pruebas nuevas ni mediciones de inteligencia.

## Estado y restricciones persistentes

- R1: precisión, tokens y latencia generativa **NO VERIFICADO**.
- AG01B sigue detenido; 3/50 posiciones válidas y 1/25 pares completos pertenecen al experimento anterior, no a R1.
- Plan formal 4/30 hitos, 15% ponderado; fase 3 0/11. No sumar esta revisión a hitos de aceptación.
- Cero Gemini/countTokens en esta sesión; sin acceso a secretos, datos familiares, BD, Vercel, contratos, producción o fusión.
- La revisión es informada, de sesión distinta; no acredita juez externo de otro modelo ni acuerdo de dos jueces.
- Reversión: abandonar la rama o revertir solo adiciones de auditoría y anotaciones nuevas de estado. No existe modificación productiva que retirar.

## Commit exacto de la entrega sellada

Paquete de dictamen y evidencia: `ffccb1c86ef76e2313b955c1e8f9ad29e39f1d1a`. Ese commit contiene el sello, la matriz completa, la propuesta no aplicada, el protocolo y los 14 registros offline. Su árbol Git es `eb72cbeb2cecf109f053fbbdd0efa0fb79498e87`, comprobado idéntico al árbol preparado localmente.

El commit posterior solo añade este cierre al handoff; no cambia el dictamen ni las huellas selladas. La rama `auditoria-semantica-referentes-r1` se publica apuntando a ese cierre. Para reproducir el paquete auditado puede usarse el commit exacto anterior, sin depender de una rama móvil. La publicación no abre PR, no fusiona ni activa proveedor.
